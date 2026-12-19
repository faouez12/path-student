import "dotenv/config";
import { eq, inArray } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import {
  computeContentHash,
  inferCategory,
  inferFieldSlug,
  stripHtml,
} from "@/server/collectors/adapters/utils";
import { getJSearchQuotaStatus, runAdapterSync } from "@/server/collectors/engine";
import { LIVE_ADAPTERS } from "@/server/collectors/registry";
import type { SourceAdapter } from "@/server/collectors/types";
import { closeDb, getDb } from "@/server/db";
import {
  internships,
  internshipSkills,
  opportunitySources,
  sourceSyncLogs,
} from "@/server/db/schema";

describe("Real Opportunity Collector", () => {
  const createdInternshipIds: string[] = [];

  afterAll(async () => {
    const db = getDb();
    if (createdInternshipIds.length > 0) {
      await db
        .delete(internshipSkills)
        .where(inArray(internshipSkills.internshipId, createdInternshipIds));
      await db
        .delete(internships)
        .where(inArray(internships.id, createdInternshipIds));
    }
    await db
      .delete(opportunitySources)
      .where(eq(opportunitySources.key, "test-adapter"));
    await closeDb();
  });

  it("normalizes HTML, categories, fields, and hashes deterministically", () => {
    expect(stripHtml("<p>Hello&nbsp;<b>World</b></p>")).toBe("Hello World");
    expect(inferCategory("Stage PFE Développeur React")).toBe("pfe");
    expect(inferCategory("Software Engineer Intern")).toBe("internship");
    expect(inferCategory("Senior Backend Engineer")).toBe("employment");
    expect(inferFieldSlug("Financial Analysis & FP&A")).toBe("economics");
    expect(inferFieldSlug("Digital Marketing & SEO")).toBe("management");
    expect(
      computeContentHash({
        title: "Frontend Dev",
        companyName: "Acme",
        city: "Remote",
      })
    ).toBe(
      computeContentHash({
        title: "  frontend dev ",
        companyName: "ACME",
        city: "remote",
      })
    );
  });

  it("registers live adapters honestly and handles idempotent sync + skill mapping + expiry", async () => {
    const keys = LIVE_ADAPTERS.map((a) => a.key);
    expect(keys).toContain("remotive");
    expect(keys).toContain("arbeitnow");
    expect(keys).toContain("jsearch");

    const db = getDb();
    await db
      .insert(opportunitySources)
      .values({
        key: "test-adapter",
        name: "Test Deterministic Adapter",
        baseUrl: "https://example.com/jobs",
        sourceType: "api",
        status: "active",
        isEnabled: true,
        requiresKey: false,
      })
      .onConflictDoNothing({ target: opportunitySources.key });

    const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const futureDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    const fakeAdapter: SourceAdapter = {
      key: "remotive",
      name: "Remotive Test",
      baseUrl: "https://remotive.com/api/remote-jobs",
      sourceType: "api",
      requiresKey: false,
      defaultStatus: "active",
      complianceNote: "Test run",
      isConfigured: () => true,
      async fetchListings() {
        return [
          {
            sourceKey: "remotive",
            externalId: "vitest-active-001",
            externalUrl: "https://remotive.com/remote-jobs/test-001",
            title: "React & TypeScript Frontend Intern (Vitest)",
            companyName: "TestLabs Remote",
            description:
              "Build React, TypeScript, HTML, CSS, and SQL dashboards with Git.",
            city: "Remote / Worldwide",
            workMode: "remote",
            category: "internship",
            fieldSlug: "it",
            isPaid: true,
            stipendTnd: null,
            tags: ["react", "typescript"],
            publishedAt: new Date(),
            expiresAt: futureDate,
          },
          {
            sourceKey: "remotive",
            externalId: "vitest-expired-002",
            externalUrl: "https://remotive.com/remote-jobs/test-002",
            title: "Junior Financial Analyst (Vitest Expired)",
            companyName: "TestFinance Co",
            description: "Excel modeling, financial analysis, and KPI reporting.",
            city: "Tunis",
            workMode: "hybrid",
            category: "graduate",
            fieldSlug: "economics",
            isPaid: true,
            stipendTnd: 1500,
            tags: ["excel", "finance"],
            publishedAt: pastDate,
            expiresAt: pastDate,
          },
        ];
      },
    };

    // Run 1: inserts both, maps skills, logs success
    const run1 = await runAdapterSync(fakeAdapter);
    expect(run1.status).toBe("success");
    expect(run1.fetchedCount).toBe(2);
    expect(run1.insertedCount).toBe(2);

    const insertedRows = await db
      .select({ id: internships.id, externalId: internships.externalId, isActive: internships.isActive })
      .from(internships)
      .where(
        inArray(internships.externalId, ["vitest-active-001", "vitest-expired-002"])
      );
    for (const r of insertedRows) createdInternshipIds.push(r.id);

    const activeItem = insertedRows.find((r) => r.externalId === "vitest-active-001");
    const expiredItem = insertedRows.find((r) => r.externalId === "vitest-expired-002");
    expect(activeItem?.isActive).toBe(true);
    expect(expiredItem?.isActive).toBe(false);

    // Skills should be extracted & linked on insert
    const linkedSkills = await db
      .select()
      .from(internshipSkills)
      .where(eq(internshipSkills.internshipId, activeItem!.id));
    expect(linkedSkills.length).toBeGreaterThanOrEqual(2);

    // Run 2: idempotent — 0 duplicates inserted, 2 updated
    const run2 = await runAdapterSync(fakeAdapter);
    expect(run2.status).toBe("success");
    expect(run2.insertedCount).toBe(0);
    expect(run2.updatedCount).toBe(2);

    // Verify sync logs recorded
    const [remotiveSource] = await db
      .select()
      .from(opportunitySources)
      .where(eq(opportunitySources.key, "remotive"))
      .limit(1);
    const logs = await db
      .select()
      .from(sourceSyncLogs)
      .where(eq(sourceSyncLogs.sourceId, remotiveSource!.id));
    expect(logs.length).toBeGreaterThanOrEqual(2);
  });

  it("skips JSearch cleanly when RapidAPI cooldown is active without calling fetchListings", async () => {
    const db = getDb();
    const [jsearchSource] = await db
      .select()
      .from(opportunitySources)
      .where(eq(opportunitySources.key, "jsearch"))
      .limit(1);
    expect(jsearchSource).toBeDefined();

    const quota = await getJSearchQuotaStatus(jsearchSource!.id);
    expect(quota.monthlyLimit).toBeGreaterThanOrEqual(1);
    expect(quota.minHoursBetweenRuns).toBeGreaterThanOrEqual(0);

    // Only assert live cooldown skip if there was already a recent run in Postgres
    if (quota.nextAllowedAt) {
      let called = false;
      const guardedAdapter: SourceAdapter = {
        key: "jsearch",
        name: "JSearch Test Guard",
        baseUrl: "https://jsearch.p.rapidapi.com/search-v2",
        sourceType: "api",
        requiresKey: true,
        defaultStatus: "needs_key",
        complianceNote: "Test",
        isConfigured: () => true,
        async fetchListings() {
          called = true;
          return [];
        },
      };

      const summary = await runAdapterSync(guardedAdapter);
      expect(summary.status).toBe("skipped");
      expect(summary.skipReason).toBeTruthy();
      expect(called).toBe(false);
    }
  });
});
