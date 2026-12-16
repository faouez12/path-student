import { asc, count, eq } from "drizzle-orm";
import { cacheLife } from "next/cache";
import { getDb } from "@/server/db";
import { SEED_FIELDS, SEED_JOBS, SEED_SKILLS } from "@/server/db/seed-data";
import { fields, jobs, skills } from "@/server/db/schema";
import { pickLocalized, type SupportedLocale } from "@/server/i18n/locale";
import type { LandingFieldItem } from "./types";

export type ItJobCardItem = {
  slug: string;
  title: string;
  summary: string;
  salaryMinTnd: number;
  salaryMaxTnd: number;
  demandScore: number;
  workMode: "onsite" | "hybrid" | "remote";
  difficulty: "beginner" | "intermediate" | "advanced";
  backups: Array<{ slug: string }>;
};

export type ItSkillChipItem = {
  slug: string;
  name: string;
  category: string;
};

const IT_SKILL_SLUGS = new Set([
  "html-css-js",
  "react-ts",
  "nextjs-backend",
  "sql-data",
  "python-data",
  "qa-testing",
  "git-workflow",
  "ai-assisted-dev",
  "power-bi",
  "problem-solving",
]);

/**
 * Loads localized fields and active job counts for the platform taxonomy.
 */
export async function getLandingFields(
  locale: SupportedLocale
): Promise<LandingFieldItem[]> {
  "use cache";
  cacheLife("minutes");

  try {
    const db = getDb();
    const rows = await db
      .select({
        id: fields.id,
        slug: fields.slug,
        nameFr: fields.nameFr,
        nameEn: fields.nameEn,
        nameAr: fields.nameAr,
        descriptionFr: fields.descriptionFr,
        descriptionEn: fields.descriptionEn,
        descriptionAr: fields.descriptionAr,
        isActive: fields.isActive,
        sortOrder: fields.sortOrder,
        jobCount: count(jobs.id),
      })
      .from(fields)
      .leftJoin(jobs, eq(jobs.fieldId, fields.id))
      .groupBy(fields.id)
      .orderBy(asc(fields.sortOrder));

    if (rows.length > 0) {
      return rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        name: pickLocalized(row, "name", locale),
        description: pickLocalized(row, "description", locale),
        isActive: row.isActive,
        jobCount: Number(row.jobCount),
      }));
    }
  } catch {
    // Graceful fallback if DB is unreachable during offline build environments
  }

  return SEED_FIELDS.map((field) => ({
    id: field.slug,
    slug: field.slug,
    name: pickLocalized(field as unknown as Record<string, unknown>, "name", locale),
    description: pickLocalized(
      field as unknown as Record<string, unknown>,
      "description",
      locale
    ),
    isActive: field.isActive,
    jobCount: field.isActive ? 5 : 0,
  }));
}

/**
 * Loads IT career roles and core IT skills for the roadmap.sh-inspired homepage workspace.
 */
export async function getItHomeCatalog(locale: SupportedLocale): Promise<{
  itJobs: ItJobCardItem[];
  itSkills: ItSkillChipItem[];
}> {
  "use cache";
  cacheLife("minutes");

  try {
    const db = getDb();
    const [itField] = await db
      .select({ id: fields.id })
      .from(fields)
      .where(eq(fields.slug, "it"))
      .limit(1);

    if (itField) {
      const jobRows = await db
        .select({
          slug: jobs.slug,
          titleFr: jobs.titleFr,
          titleEn: jobs.titleEn,
          titleAr: jobs.titleAr,
          summaryFr: jobs.summaryFr,
          summaryEn: jobs.summaryEn,
          summaryAr: jobs.summaryAr,
          salaryMinTnd: jobs.salaryMinTnd,
          salaryMaxTnd: jobs.salaryMaxTnd,
          demandScore: jobs.demandScore,
          workMode: jobs.workMode,
          difficulty: jobs.difficulty,
        })
        .from(jobs)
        .where(eq(jobs.fieldId, itField.id));

      const skillRows = await db
        .select({
          slug: skills.slug,
          nameFr: skills.nameFr,
          nameEn: skills.nameEn,
          nameAr: skills.nameAr,
          category: skills.category,
        })
        .from(skills);

      if (jobRows.length > 0) {
        return {
          itJobs: jobRows.map((row) => {
            const seedMatch = SEED_JOBS.find((j) => j.slug === row.slug);
            return {
              slug: row.slug,
              title: pickLocalized(row, "title", locale),
              summary: pickLocalized(row, "summary", locale),
              salaryMinTnd: row.salaryMinTnd,
              salaryMaxTnd: row.salaryMaxTnd,
              demandScore: row.demandScore,
              workMode: row.workMode,
              difficulty: row.difficulty,
              backups:
                seedMatch?.backups.map((b) => ({ slug: b.slug })) ?? [],
            };
          }),
          itSkills: skillRows
            .filter((s) => IT_SKILL_SLUGS.has(s.slug))
            .map((s) => ({
              slug: s.slug,
              name: pickLocalized(s, "name", locale),
              category: s.category,
            })),
        };
      }
    }
  } catch {
    // Fallback cleanly to seeded IT taxonomy if DB is offline during prebuild
  }

  return {
    itJobs: SEED_JOBS.filter((j) => j.fieldSlug === "it").map((j) => ({
      slug: j.slug,
      title: pickLocalized(j as unknown as Record<string, unknown>, "title", locale),
      summary: pickLocalized(
        j as unknown as Record<string, unknown>,
        "summary",
        locale
      ),
      salaryMinTnd: j.salaryMinTnd,
      salaryMaxTnd: j.salaryMaxTnd,
      demandScore: j.demandScore,
      workMode: j.workMode,
      difficulty: j.difficulty,
      backups: j.backups.map((b) => ({ slug: b.slug })),
    })),
    itSkills: SEED_SKILLS.filter((s) => IT_SKILL_SLUGS.has(s.slug)).map((s) => ({
      slug: s.slug,
      name: pickLocalized(s as unknown as Record<string, unknown>, "name", locale),
      category: s.category,
    })),
  };
}
