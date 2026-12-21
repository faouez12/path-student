import { eq, inArray } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { cleanupStaleOpportunities } from "@/server/collectors/auto-sync";
import { getDb } from "@/server/db";
import {
  companyProfiles,
  fields,
  internships,
  opportunitySources,
  savedOpportunities,
  users,
} from "@/server/db/schema";

describe("3-tier opportunity lifecycle cleanup", () => {
  const createdInternshipIds: string[] = [];
  const tempUserId = `test-lifecycle-${Date.now()}`;
  const tempSourceKey = `test-lifecycle-src-${Date.now()}`;
  let tempSourceId = "";

  afterAll(async () => {
    const db = getDb();
    if (createdInternshipIds.length > 0) {
      await db
        .delete(internships)
        .where(inArray(internships.id, createdInternshipIds));
    }
    await db.delete(users).where(eq(users.id, tempUserId));
    if (tempSourceId) {
      await db
        .delete(opportunitySources)
        .where(eq(opportunitySources.id, tempSourceId));
    }
  });

  it("keeps 0-30d active, archives 30-90d, deletes unreferenced 90+d, and protects saved 90+d", async () => {
    const db = getDb();
    const [[field], [company]] = await Promise.all([
      db.select({ id: fields.id }).from(fields).limit(1),
      db.select({ id: companyProfiles.id }).from(companyProfiles).limit(1),
    ]);

    const [src] = await db
      .insert(opportunitySources)
      .values({
        key: tempSourceKey,
        name: "Test Lifecycle Source",
        baseUrl: "https://example.test",
        sourceType: "api",
        status: "active",
        isEnabled: false,
      })
      .returning({ id: opportunitySources.id });
    tempSourceId = src.id;

    await db.insert(users).values({
      id: tempUserId,
      name: "Lifecycle Tester",
      email: `${tempUserId}@example.test`,
      role: "student",
    });

    const now = new Date();
    const daysAgo = (d: number) => new Date(now.getTime() - d * 86_400_000);

    const [fresh, mid, oldUnref, oldSaved] = await db
      .insert(internships)
      .values([
        {
          companyId: company.id,
          fieldId: field.id,
          sourceId: tempSourceId,
          externalId: "fresh-1",
          title: "Fresh Test Job",
          description: "Test",
          city: "Tunis",
          publishedAt: daysAgo(5),
          isActive: true,
        },
        {
          companyId: company.id,
          fieldId: field.id,
          sourceId: tempSourceId,
          externalId: "mid-1",
          title: "45d Test Job",
          description: "Test",
          city: "Tunis",
          publishedAt: daysAgo(45),
          isActive: true,
        },
        {
          companyId: company.id,
          fieldId: field.id,
          sourceId: tempSourceId,
          externalId: "old-unref-1",
          title: "120d Unsaved Job",
          description: "Test",
          city: "Tunis",
          publishedAt: daysAgo(120),
          isActive: false,
        },
        {
          companyId: company.id,
          fieldId: field.id,
          sourceId: tempSourceId,
          externalId: "old-saved-1",
          title: "120d Saved Job",
          description: "Test",
          city: "Tunis",
          publishedAt: daysAgo(120),
          isActive: false,
        },
      ])
      .returning({ id: internships.id });

    createdInternshipIds.push(fresh.id, mid.id, oldUnref.id, oldSaved.id);

    await db.insert(savedOpportunities).values({
      userId: tempUserId,
      internshipId: oldSaved.id,
    });

    await cleanupStaleOpportunities(now);

    const remaining = await db
      .select({ id: internships.id, isActive: internships.isActive })
      .from(internships)
      .where(inArray(internships.id, createdInternshipIds));

    const byId = new Map(remaining.map((r) => [r.id, r]));
    expect(byId.get(fresh.id)?.isActive).toBe(true);
    expect(byId.get(mid.id)?.isActive).toBe(false);
    expect(byId.has(oldUnref.id)).toBe(false);
    expect(byId.has(oldSaved.id)).toBe(true);
  });
});
