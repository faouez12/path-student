import { and, count, desc, eq, gte, inArray, lt, sql } from "drizzle-orm";
import { getDb } from "@/server/db";
import { getEnv } from "@/server/env";
import {
  companyProfiles,
  fields,
  internships,
  internshipSkills,
  opportunitySources,
  skills,
  sourceSyncLogs,
  users,
} from "@/server/db/schema";
import { matchAndNotifyForOpportunity } from "@/server/services/matching-engine";
import { analyzeOpportunityWithAi } from "./ai-analyzer";
import { computeContentHash } from "./adapters/utils";
import { getAllSourceDefinitions, LIVE_ADAPTERS } from "./registry";
import type { FetchListingsOptions, SourceAdapter, SourceSyncSummary } from "./types";

const COLLECTOR_USER_ID = "system-opportunity-collector";
const COLLECTOR_COMPANY_SLUG = "external-aggregator";

/**
 * Ensures the internal non-login system company exists as FK owner for externally aggregated listings.
 * The real employer name is always displayed from `internships.externalCompanyName`.
 */
async function ensureAggregatorCompanyId(): Promise<string> {
  const db = getDb();

  await db
    .insert(users)
    .values({
      id: COLLECTOR_USER_ID,
      name: "External Opportunity Feed",
      email: "collector@system.pathstudent.local",
      role: "company",
      preferredLocale: "en",
      isActive: false,
    })
    .onConflictDoNothing({ target: users.id });

  const existing = await db
    .select({ id: companyProfiles.id })
    .from(companyProfiles)
    .where(eq(companyProfiles.slug, COLLECTOR_COMPANY_SLUG))
    .limit(1);

  if (existing[0]) {
    return existing[0].id;
  }

  const [created] = await db
    .insert(companyProfiles)
    .values({
      userId: COLLECTOR_USER_ID,
      companyName: "External Verified Source",
      slug: COLLECTOR_COMPANY_SLUG,
      industry: "Multi-Sector Aggregator",
      city: "Remote / Tunisia",
      isVerifiedPartner: false,
    })
    .onConflictDoNothing({ target: companyProfiles.slug })
    .returning({ id: companyProfiles.id });

  if (created) return created.id;

  const [refetched] = await db
    .select({ id: companyProfiles.id })
    .from(companyProfiles)
    .where(eq(companyProfiles.slug, COLLECTOR_COMPANY_SLUG))
    .limit(1);

  return refetched!.id;
}

/**
 * Upserts all known live and tracked Tunisian source metadata rows into `opportunity_sources`.
 */
export async function ensureSourcesRegistered(): Promise<Map<string, typeof opportunitySources.$inferSelect>> {
  const db = getDb();
  const defs = getAllSourceDefinitions();

  for (const def of defs) {
    await db
      .insert(opportunitySources)
      .values({
        key: def.key,
        name: def.name,
        baseUrl: def.baseUrl,
        sourceType: def.sourceType,
        status: def.status,
        isEnabled: def.status === "active",
        requiresKey: def.requiresKey,
        complianceNote: def.complianceNote,
      })
      .onConflictDoUpdate({
        target: opportunitySources.key,
        set: {
          name: def.name,
          baseUrl: def.baseUrl,
          sourceType: def.sourceType,
          requiresKey: def.requiresKey,
          complianceNote: def.complianceNote,
          status: def.status,
          updatedAt: new Date(),
        },
      });
  }

  const rows = await db.select().from(opportunitySources);
  return new Map(rows.map((r) => [r.key, r]));
}

export type SourceQuotaStatus = {
  usedThisMonth: number;
  monthlyLimit: number;
  minHoursBetweenRuns: number;
  nextAllowedAt: string | null;
};

/**
 * Checks current UTC month usage and cooldown window for RapidAPI-backed JSearch using `source_sync_logs`.
 * Free adapters (`remotive`, `arbeitnow`) are never gated by this quota.
 */
export async function getJSearchQuotaStatus(
  sourceId: string,
  now = new Date()
): Promise<SourceQuotaStatus> {
  const db = getDb();
  const env = getEnv();
  const monthlyLimit = env.JSEARCH_MAX_RUNS_PER_MONTH;
  const minHoursBetweenRuns = env.JSEARCH_MIN_HOURS_BETWEEN_RUNS;
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

  const [[monthRow], [latestRow]] = await Promise.all([
    db
      .select({ value: count() })
      .from(sourceSyncLogs)
      .where(
        and(
          eq(sourceSyncLogs.sourceId, sourceId),
          gte(sourceSyncLogs.startedAt, monthStart)
        )
      ),
    db
      .select({ startedAt: sourceSyncLogs.startedAt })
      .from(sourceSyncLogs)
      .where(eq(sourceSyncLogs.sourceId, sourceId))
      .orderBy(desc(sourceSyncLogs.startedAt))
      .limit(1),
  ]);

  const usedThisMonth = monthRow?.value ?? 0;
  let nextAllowedAt: string | null = null;

  if (usedThisMonth >= monthlyLimit) {
    const nextMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
    nextAllowedAt = nextMonth.toISOString();
  } else if (latestRow?.startedAt && minHoursBetweenRuns > 0) {
    const cooldownEnd = new Date(
      latestRow.startedAt.getTime() + minHoursBetweenRuns * 60 * 60 * 1000
    );
    if (cooldownEnd > now) {
      nextAllowedAt = cooldownEnd.toISOString();
    }
  }

  return {
    usedThisMonth,
    monthlyLimit,
    minHoursBetweenRuns,
    nextAllowedAt,
  };
}

/**
 * Runs a single permitted adapter end-to-end: fetch -> normalize -> dedupe -> upsert -> one-time skill mapping -> audit log.
 */
export async function runAdapterSync(
  adapter: SourceAdapter,
  options: FetchListingsOptions = {}
): Promise<SourceSyncSummary> {
  const startedAt = Date.now();
  const db = getDb();
  const sourcesByKey = await ensureSourcesRegistered();
  const sourceRow = sourcesByKey.get(adapter.key);

  if (!sourceRow) {
    return {
      sourceKey: adapter.key,
      status: "failed",
      fetchedCount: 0,
      insertedCount: 0,
      updatedCount: 0,
      expiredCount: 0,
      durationMs: Date.now() - startedAt,
      errorMessage: "Source metadata row missing",
    };
  }

  if (!adapter.isConfigured()) {
    return {
      sourceKey: adapter.key,
      status: "skipped",
      fetchedCount: 0,
      insertedCount: 0,
      updatedCount: 0,
      expiredCount: 0,
      durationMs: Date.now() - startedAt,
      skipReason: "API key not configured",
    };
  }

  // RapidAPI-only quota & cooldown protection (free adapters bypass this completely)
  if (adapter.key === "jsearch") {
    const quota = await getJSearchQuotaStatus(sourceRow.id);
    if (quota.usedThisMonth >= quota.monthlyLimit) {
      return {
        sourceKey: adapter.key,
        status: "skipped",
        fetchedCount: 0,
        insertedCount: 0,
        updatedCount: 0,
        expiredCount: 0,
        durationMs: Date.now() - startedAt,
        skipReason: `Monthly RapidAPI cap reached (${quota.usedThisMonth}/${quota.monthlyLimit}). Resets ${quota.nextAllowedAt}.`,
      };
    }
    if (quota.nextAllowedAt) {
      return {
        sourceKey: adapter.key,
        status: "skipped",
        fetchedCount: 0,
        insertedCount: 0,
        updatedCount: 0,
        expiredCount: 0,
        durationMs: Date.now() - startedAt,
        skipReason: `RapidAPI cooldown active (${quota.minHoursBetweenRuns}h min interval). Next allowed at ${quota.nextAllowedAt}.`,
      };
    }
  }

  let fetchedCount = 0;
  let insertedCount = 0;
  let updatedCount = 0;
  let expiredCount = 0;

  try {
    const [aggregatorCompanyId, fieldRows, skillRows, listings] = await Promise.all([
      ensureAggregatorCompanyId(),
      db.select({ id: fields.id, slug: fields.slug }).from(fields),
      db
        .select({
          id: skills.id,
          slug: skills.slug,
          nameEn: skills.nameEn,
          category: skills.category,
        })
        .from(skills),
      adapter.fetchListings(options),
    ]);

    const allowedSkillsForAi = skillRows.map((s) => ({
      slug: s.slug,
      nameEn: s.nameEn,
      category: s.category,
    }));
    let aiAnalysesDone = 0;
    const MAX_AI_ANALYSES_PER_RUN = 25;

    fetchedCount = listings.length;
    const fieldIdBySlug = new Map(fieldRows.map((f) => [f.slug, f.id]));
    const fallbackFieldId = fieldIdBySlug.get("it") ?? fieldRows[0]?.id;
    const skillIdBySlug = new Map(skillRows.map((s) => [s.slug, s.id]));

    if (!fallbackFieldId) {
      throw new Error("Fields table is empty; run db:seed first.");
    }

    const now = new Date();
    const maxAgeCutoffMs = now.getTime() - 7 * 24 * 60 * 60 * 1000;

    for (const item of listings) {
      // Skip offers with missing/invalid apply URLs (prevents dead Apply buttons!)
      if (!item.externalUrl || !/^https?:\/\//i.test(item.externalUrl.trim())) {
        continue;
      }

      // Enforce strict max 7-day freshness on collected offers
      if (item.publishedAt && item.publishedAt.getTime() < maxAgeCutoffMs) {
        continue;
      }

      const contentHash = computeContentHash({
        title: item.title,
        companyName: item.companyName,
        city: item.city,
      });

      const fieldId = fieldIdBySlug.get(item.fieldSlug) ?? fallbackFieldId;

      // Deduplicate by (sourceId, externalId) first, then by contentHash across sources
      const existingByExternal = await db
        .select({ id: internships.id })
        .from(internships)
        .where(
          and(
            eq(internships.sourceId, sourceRow.id),
            eq(internships.externalId, item.externalId)
          )
        )
        .limit(1);

      const existingRow =
        existingByExternal[0] ??
        (
          await db
            .select({ id: internships.id })
            .from(internships)
            .where(eq(internships.contentHash, contentHash))
            .limit(1)
        )[0];

      if (existingRow) {
        await db
          .update(internships)
          .set({
            title: item.title,
            description: item.description,
            city: item.city,
            workMode: item.workMode,
            category: item.category,
            externalUrl: item.externalUrl,
            externalCompanyName: item.companyName,
            publishedAt: item.publishedAt,
            expiresAt: item.expiresAt,
            collectedAt: now,
            isActive: item.expiresAt ? item.expiresAt > now : true,
            updatedAt: now,
          })
          .where(eq(internships.id, existingRow.id));
        updatedCount += 1;
        continue;
      }

      const [inserted] = await db
        .insert(internships)
        .values({
          companyId: aggregatorCompanyId,
          fieldId,
          category: item.category,
          sourceId: sourceRow.id,
          externalId: item.externalId,
          externalUrl: item.externalUrl,
          externalCompanyName: item.companyName,
          contentHash,
          publishedAt: item.publishedAt,
          collectedAt: now,
          title: item.title,
          description: item.description,
          city: item.city,
          workMode: item.workMode,
          durationMonths: item.category === "pfe" || item.category === "internship" ? 4 : 12,
          isPaid: item.isPaid,
          stipendTnd: item.stipendTnd,
          isSponsored: false,
          minReadinessPct: item.category === "internship" || item.category === "pfe" ? 50 : 70,
          isActive: item.expiresAt ? item.expiresAt > now : true,
          expiresAt: item.expiresAt,
        })
        .returning({ id: internships.id });

      insertedCount += 1;

      // One-time AI/keyword skill extraction on ingestion (capped at 25 AI calls per sync)
      const canUseAi = aiAnalysesDone < MAX_AI_ANALYSES_PER_RUN;
      const analyzed = canUseAi
        ? await analyzeOpportunityWithAi({
            title: item.title,
            description: item.description,
            tags: item.tags,
            fallbackFieldSlug: item.fieldSlug,
            fallbackCategory: item.category,
            allowedSkills: allowedSkillsForAi,
          })
        : {
            poweredBy: "keyword_fallback" as const,
            fieldSlug: item.fieldSlug,
            category: item.category,
            skills: [],
          };
      if (analyzed.poweredBy === "gemini") {
        aiAnalysesDone += 1;
      }

      if (analyzed.skills.length > 0) {
        const values = analyzed.skills
          .map((s) => {
            const skillId = skillIdBySlug.get(s.slug);
            if (!skillId) return null;
            return {
              internshipId: inserted.id,
              skillId,
              requiredLevel: s.requiredLevel,
              weight: s.weight,
            };
          })
          .filter((v): v is NonNullable<typeof v> => v !== null);

        if (values.length > 0) {
          await db
            .insert(internshipSkills)
            .values(values)
            .onConflictDoNothing();
        }
      }

      // Automatically compute 6-factor matches & notify opted-in strong matches (>= 60%)
      await matchAndNotifyForOpportunity(inserted.id).catch(() => {});
    }

    // Expire stale listings owned by this source whose expiresAt has passed
    const expired = await db
      .update(internships)
      .set({ isActive: false, updatedAt: now })
      .where(
        and(
          eq(internships.sourceId, sourceRow.id),
          eq(internships.isActive, true),
          lt(internships.expiresAt, now)
        )
      )
      .returning({ id: internships.id });
    expiredCount = expired.length;

    const durationMs = Date.now() - startedAt;

    await Promise.all([
      db
        .update(opportunitySources)
        .set({ lastSyncedAt: now, status: "active", updatedAt: now })
        .where(eq(opportunitySources.id, sourceRow.id)),
      db.insert(sourceSyncLogs).values({
        sourceId: sourceRow.id,
        status: "success",
        fetchedCount,
        insertedCount,
        updatedCount,
        expiredCount,
        durationMs,
        startedAt: new Date(startedAt),
        finishedAt: now,
      }),
    ]);

    return {
      sourceKey: adapter.key,
      status: "success",
      fetchedCount,
      insertedCount,
      updatedCount,
      expiredCount,
      durationMs,
    };
  } catch (error) {
    const durationMs = Date.now() - startedAt;
    const message = error instanceof Error ? error.message : String(error);

    await db.insert(sourceSyncLogs).values({
      sourceId: sourceRow.id,
      status: "failed",
      fetchedCount,
      insertedCount,
      updatedCount,
      expiredCount,
      durationMs,
      errorMessage: message.slice(0, 500),
      startedAt: new Date(startedAt),
      finishedAt: new Date(),
    });

    return {
      sourceKey: adapter.key,
      status: "failed",
      fetchedCount,
      insertedCount,
      updatedCount,
      expiredCount,
      durationMs,
      errorMessage: message,
    };
  }
}

/**
 * Runs all configured and enabled live opportunity collectors with fault isolation.
 */
export async function runAllActiveCollectors(options: FetchListingsOptions = {}): Promise<{
  summaries: SourceSyncSummary[];
  totalFetched: number;
  totalInserted: number;
  totalUpdated: number;
  totalExpired: number;
}> {
  const sourcesByKey = await ensureSourcesRegistered();
  const enabledAdapters = LIVE_ADAPTERS.filter((adapter) => {
    const row = sourcesByKey.get(adapter.key);
    return adapter.isConfigured() && (row?.isEnabled ?? true);
  });

  const summaries: SourceSyncSummary[] = [];
  for (const adapter of enabledAdapters) {
    summaries.push(await runAdapterSync(adapter, options));
  }

  return {
    summaries,
    totalFetched: summaries.reduce((acc, s) => acc + s.fetchedCount, 0),
    totalInserted: summaries.reduce((acc, s) => acc + s.insertedCount, 0),
    totalUpdated: summaries.reduce((acc, s) => acc + s.updatedCount, 0),
    totalExpired: summaries.reduce((acc, s) => acc + s.expiredCount, 0),
  };
}

/**
 * Lists all registered opportunity sources and their most recent sync log.
 */
export async function getSourcesWithRecentLogs() {
  const db = getDb();
  await ensureSourcesRegistered();

  const sources = await db
    .select()
    .from(opportunitySources)
    .orderBy(opportunitySources.name);

  if (sources.length === 0) return [];

  const sourceIds = sources.map((s) => s.id);
  const recentLogs = await db
    .select()
    .from(sourceSyncLogs)
    .where(inArray(sourceSyncLogs.sourceId, sourceIds))
    .orderBy(sql`${sourceSyncLogs.startedAt} DESC`)
    .limit(50);

  const logsBySourceId = new Map<string, typeof recentLogs>();
  for (const log of recentLogs) {
    const list = logsBySourceId.get(log.sourceId) ?? [];
    if (list.length < 5) list.push(log);
    logsBySourceId.set(log.sourceId, list);
  }

  const results = [];
  for (const s of sources) {
    const quota = s.key === "jsearch" ? await getJSearchQuotaStatus(s.id) : null;
    results.push({
      ...s,
      recentLogs: logsBySourceId.get(s.id) ?? [],
      ...(quota ? { quota } : {}),
    });
  }
  return results;
}
