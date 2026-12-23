import { and, desc, eq, inArray, isNotNull, lt, notInArray, sql } from "drizzle-orm";
import { getDb } from "@/server/db";
import {
  applications,
  internships,
  opportunitySources,
  savedOpportunities,
} from "@/server/db/schema";
import { runAllActiveCollectors } from "./engine";

export const AUTO_SYNC_INTERVAL_HOURS = 6;
export const ARCHIVE_AFTER_DAYS = 30;
export const DELETE_AFTER_DAYS = 90;
export const MAX_ACTIVE_JOBS = 500;

const CHECK_DEBOUNCE_MS = 2 * 60 * 1000;

let syncInFlight = false;
let lastCheckedAtMs = 0;

/**
 * 3-tier lifecycle cleanup for externally collected opportunities (`sourceId IS NOT NULL`):
 * - 0–30 days: remains active (`isActive = true`) in the Jobs feed.
 * - 30–90 days: archived (`isActive = false`) so feed stays fresh while Saved/Applied history survives.
 * - 90+ days: hard-deleted ONLY if no student has saved or applied to it.
 * Seeded partner opportunities (`sourceId IS NULL`) are never modified.
 */
export async function cleanupStaleOpportunities(now = new Date()): Promise<{
  archivedCount: number;
  deletedCount: number;
}> {
  const db = getDb();
  const archiveCutoff = new Date(
    now.getTime() - ARCHIVE_AFTER_DAYS * 24 * 60 * 60 * 1000
  );
  const deleteCutoff = new Date(
    now.getTime() - DELETE_AFTER_DAYS * 24 * 60 * 60 * 1000
  );

  // 1) Archive collected jobs older than 30 days
  const archivedRows = await db
    .update(internships)
    .set({ isActive: false, updatedAt: now })
    .where(
      and(
        isNotNull(internships.sourceId),
        eq(internships.isActive, true),
        lt(
          sql`COALESCE(${internships.publishedAt}, ${internships.collectedAt}, ${internships.createdAt})`,
          archiveCutoff.toISOString()
        )
      )
    )
    .returning({ id: internships.id });

  // 2) Protect any job referenced by student saves or applications
  const [savedRefs, appRefs] = await Promise.all([
    db.select({ id: savedOpportunities.internshipId }).from(savedOpportunities),
    db.select({ id: applications.internshipId }).from(applications),
  ]);
  const protectedIds = Array.from(
    new Set([...savedRefs.map((r) => r.id), ...appRefs.map((r) => r.id)])
  );

  // 3) Hard-delete unreferenced collected jobs older than 90 days
  const deleteConditions = [
    isNotNull(internships.sourceId),
    lt(
      sql`COALESCE(${internships.publishedAt}, ${internships.collectedAt}, ${internships.createdAt})`,
      deleteCutoff.toISOString()
    ),
  ];
  if (protectedIds.length > 0) {
    deleteConditions.push(notInArray(internships.id, protectedIds));
  }

  const deletedRows = await db
    .delete(internships)
    .where(and(...deleteConditions))
    .returning({ id: internships.id });

  // 4) Keep at most MAX_ACTIVE_JOBS (500) newest active collected opportunities
  const activeCollected = await db
    .select({ id: internships.id })
    .from(internships)
    .where(and(isNotNull(internships.sourceId), eq(internships.isActive, true)))
    .orderBy(
      desc(sql`COALESCE(${internships.publishedAt}, ${internships.collectedAt}, ${internships.createdAt})`)
    );

  let overflowDeleted = 0;
  if (activeCollected.length > MAX_ACTIVE_JOBS) {
    const protectedSet = new Set(protectedIds);
    const excessIds = activeCollected
      .slice(MAX_ACTIVE_JOBS)
      .map((r) => r.id)
      .filter((id) => !protectedSet.has(id));
    if (excessIds.length > 0) {
      const removed = await db
        .delete(internships)
        .where(inArray(internships.id, excessIds))
        .returning({ id: internships.id });
      overflowDeleted = removed.length;
    }
  }

  return {
    archivedCount: archivedRows.length,
    deletedCount: deletedRows.length + overflowDeleted,
  };
}

/**
 * Non-blocking smart auto-sync triggered when visitors open `/api/internships`.
 * Checks MAX(last_synced_at) across enabled sources; if older than 6 hours (and not already
 * running), kicks off `runAllActiveCollectors()` + `cleanupStaleOpportunities()` in background.
 * RapidAPI JSearch continues enforcing its built-in 24h cooldown / monthly cap automatically.
 */
/**
 * Runs the 6-hour smart auto-sync + 3-tier expiration cleanup if enabled sources are stale.
 * Safe to pass directly into Next.js 16 `after(() => runAutoSyncIfStale())` so Vercel
 * keeps the serverless function alive until the collector finishes writing to Neon.
 */
export async function runAutoSyncIfStale(): Promise<void> {
  if (process.env.NODE_ENV === "test") return;
  if (syncInFlight) return;

  const nowMs = Date.now();
  if (nowMs - lastCheckedAtMs < CHECK_DEBOUNCE_MS) return;
  lastCheckedAtMs = nowMs;

  try {
    const db = getDb();
    const [row] = await db
      .select({
        latestSync: sql<string | null>`MAX(${opportunitySources.lastSyncedAt})`,
      })
      .from(opportunitySources)
      .where(eq(opportunitySources.isEnabled, true));

    const latestSyncMs = row?.latestSync ? new Date(row.latestSync).getTime() : 0;
    const staleAfterMs = AUTO_SYNC_INTERVAL_HOURS * 60 * 60 * 1000;
    if (latestSyncMs && Date.now() - latestSyncMs < staleAfterMs) {
      return;
    }

    if (syncInFlight) return;
    syncInFlight = true;

    await runAllActiveCollectors();
    await cleanupStaleOpportunities();
  } catch (err) {
    console.warn("[auto-sync] Background sync failed:", err);
  } finally {
    syncInFlight = false;
  }
}

export function maybeTriggerAutoSync(): void {
  void runAutoSyncIfStale();
}
