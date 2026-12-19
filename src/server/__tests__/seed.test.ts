import "dotenv/config";
import { count, isNull } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { closeDb, getDb } from "@/server/db";
import {
  courses,
  fields,
  internships,
  jobSkills,
  jobs,
  questTasks,
  quests,
  skills,
} from "@/server/db/schema";
import { runSeed } from "@/server/db/seed";

describe("BE-106 idempotent database seed", () => {
  afterAll(async () => {
    await closeDb();
  });

  it("populates taxonomy, quests, courses, and internships idempotently", async () => {
    await runSeed();
    const secondRun = await runSeed();

    expect(secondRun).toEqual({
      fields: 4,
      skills: 24,
      jobs: 36,
      courses: 24,
      quests: 3,
      internships: 4,
    });

    const db = getDb();
    const [fieldCount] = await db.select({ value: count() }).from(fields);
    const [skillCount] = await db.select({ value: count() }).from(skills);
    const [jobCount] = await db.select({ value: count() }).from(jobs);
    const [jobSkillCount] = await db.select({ value: count() }).from(jobSkills);
    const [courseCount] = await db.select({ value: count() }).from(courses);
    const [questCount] = await db.select({ value: count() }).from(quests);
    const [taskCount] = await db.select({ value: count() }).from(questTasks);
    const [internshipCount] = await db
      .select({ value: count() })
      .from(internships)
      .where(isNull(internships.sourceId));

    expect(fieldCount.value).toBe(4);
    expect(skillCount.value).toBe(24);
    expect(jobCount.value).toBe(36);
    expect(jobSkillCount.value).toBeGreaterThanOrEqual(240);
    expect(courseCount.value).toBe(24);
    expect(questCount.value).toBe(3);
    expect(taskCount.value).toBe(15);
    expect(internshipCount.value).toBe(4);
  });
});
