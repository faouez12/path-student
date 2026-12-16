import { asc, count, desc, eq } from "drizzle-orm";
import { cacheLife } from "next/cache";
import { getDb } from "@/server/db";
import { SEED_FIELDS, SEED_JOBS } from "@/server/db/seed-data";
import { companyProfiles, fields, internships, jobs } from "@/server/db/schema";
import { pickLocalized, type SupportedLocale } from "@/server/i18n/locale";

export type PublicFieldSummary = {
  slug: string;
  name: string;
  description: string;
  isActive: boolean;
  jobCount: number;
};

export type PublicJobSummary = {
  slug: string;
  fieldSlug: string;
  fieldName: string;
  title: string;
  summary: string;
  salaryMinTnd: number;
  salaryMaxTnd: number;
  demandScore: number;
  workMode: "onsite" | "hybrid" | "remote";
  difficulty: "beginner" | "intermediate" | "advanced";
  countryFocus: string;
};

export type PublicPartnerCompany = {
  id: string;
  companyName: string;
  slug: string;
  industry: string;
  city: string;
  isVerifiedPartner: boolean;
  activeOffers: number;
};

/**
 * Loads all specialties and localized job cards from PostgreSQL with seed fallback.
 */
export async function getPublicFieldsAndJobs(locale: SupportedLocale): Promise<{
  fields: PublicFieldSummary[];
  jobs: PublicJobSummary[];
}> {
  "use cache";
  cacheLife("minutes");

  try {
    const db = getDb();
    const fieldRows = await db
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
        countryFocus: jobs.countryFocus,
        fieldSlug: fields.slug,
        fieldNameFr: fields.nameFr,
        fieldNameEn: fields.nameEn,
        fieldNameAr: fields.nameAr,
      })
      .from(jobs)
      .innerJoin(fields, eq(jobs.fieldId, fields.id))
      .orderBy(desc(jobs.demandScore));

    if (fieldRows.length > 0) {
      return {
        fields: fieldRows.map((row) => ({
          slug: row.slug,
          name: pickLocalized(row, "name", locale),
          description: pickLocalized(row, "description", locale),
          isActive: row.isActive,
          jobCount: Number(row.jobCount),
        })),
        jobs: jobRows.map((row) => ({
          slug: row.slug,
          fieldSlug: row.fieldSlug,
          fieldName: pickLocalized(
            {
              nameFr: row.fieldNameFr,
              nameEn: row.fieldNameEn,
              nameAr: row.fieldNameAr,
            },
            "name",
            locale
          ),
          title: pickLocalized(row, "title", locale),
          summary: pickLocalized(row, "summary", locale),
          salaryMinTnd: row.salaryMinTnd,
          salaryMaxTnd: row.salaryMaxTnd,
          demandScore: row.demandScore,
          workMode: row.workMode,
          difficulty: row.difficulty,
          countryFocus: row.countryFocus,
        })),
      };
    }
  } catch {
    // Graceful seed fallback when DB is unavailable during static prerendering
  }

  const fieldNameMap = new Map(
    SEED_FIELDS.map((f) => [
      f.slug,
      pickLocalized(f as unknown as Record<string, unknown>, "name", locale),
    ])
  );

  return {
    fields: SEED_FIELDS.map((field) => ({
      slug: field.slug,
      name: fieldNameMap.get(field.slug) ?? field.slug,
      description: pickLocalized(
        field as unknown as Record<string, unknown>,
        "description",
        locale
      ),
      isActive: field.isActive,
      jobCount: SEED_JOBS.filter((j) => j.fieldSlug === field.slug).length,
    })),
    jobs: SEED_JOBS.map((job) => ({
      slug: job.slug,
      fieldSlug: job.fieldSlug,
      fieldName: fieldNameMap.get(job.fieldSlug) ?? job.fieldSlug,
      title: pickLocalized(job as unknown as Record<string, unknown>, "title", locale),
      summary: pickLocalized(
        job as unknown as Record<string, unknown>,
        "summary",
        locale
      ),
      salaryMinTnd: job.salaryMinTnd,
      salaryMaxTnd: job.salaryMaxTnd,
      demandScore: job.demandScore,
      workMode: job.workMode,
      difficulty: job.difficulty,
      countryFocus: "TN",
    })),
  };
}

/**
 * Loads partner company summaries and active internship offer counts.
 */
export async function getPublicPartnerCompanies(): Promise<PublicPartnerCompany[]> {
  "use cache";
  cacheLife("minutes");

  try {
    const db = getDb();
    const rows = await db
      .select({
        id: companyProfiles.id,
        companyName: companyProfiles.companyName,
        slug: companyProfiles.slug,
        industry: companyProfiles.industry,
        city: companyProfiles.city,
        isVerifiedPartner: companyProfiles.isVerifiedPartner,
        activeOffers: count(internships.id),
      })
      .from(companyProfiles)
      .leftJoin(internships, eq(internships.companyId, companyProfiles.id))
      .groupBy(companyProfiles.id)
      .orderBy(desc(companyProfiles.isVerifiedPartner), asc(companyProfiles.companyName));

    return rows.map((row) => ({
      id: row.id,
      companyName: row.companyName,
      slug: row.slug,
      industry: row.industry,
      city: row.city,
      isVerifiedPartner: row.isVerifiedPartner,
      activeOffers: Number(row.activeOffers),
    }));
  } catch {
    return [];
  }
}
