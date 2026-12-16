import { desc, eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { fields, jobSkills, jobs, skills } from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";
import { invalidateCachePrefix } from "@/server/redis/cache";

const upsertJobSchema = z.object({
  fieldSlug: z.string().trim().min(1),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  titleFr: z.string().trim().min(2),
  titleEn: z.string().trim().min(2),
  titleAr: z.string().trim().min(2),
  summaryFr: z.string().trim().min(5),
  summaryEn: z.string().trim().min(5),
  summaryAr: z.string().trim().min(5),
  dailyTasks: z.object({
    fr: z.array(z.string().min(1)).min(1),
    en: z.array(z.string().min(1)).min(1),
    ar: z.array(z.string().min(1)).min(1),
  }),
  salaryMinTnd: z.number().int().min(0),
  salaryMaxTnd: z.number().int().min(0),
  demandScore: z.number().int().min(1).max(100).default(75),
  workMode: z.enum(["onsite", "hybrid", "remote"]).default("hybrid"),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]).default("beginner"),
  skills: z
    .array(
      z.object({
        slug: z.string().trim().min(1),
        requiredLevel: z.number().int().min(1).max(5),
        weight: z.number().int().min(1).max(10).default(5),
        isCore: z.boolean().default(true),
      })
    )
    .optional(),
});

/**
 * Lists all jobs for Admin CMS.
 */
export async function GET(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const db = getDb();
    const rows = await db.select().from(jobs).orderBy(desc(jobs.demandScore));
    return NextResponse.json({ jobs: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Creates or updates a job + its required skills, invalidating job caches.
 */
export async function POST(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const body = upsertJobSchema.parse(await request.json());
    const db = getDb();

    const [fieldRow] = await db
      .select({ id: fields.id })
      .from(fields)
      .where(eq(fields.slug, body.fieldSlug))
      .limit(1);

    if (!fieldRow) {
      throw new AppError(404, "FIELD_NOT_FOUND", `Field '${body.fieldSlug}' not found`);
    }

    const jobRow = await db.transaction(async (tx) => {
      const [savedJob] = await tx
        .insert(jobs)
        .values({
          fieldId: fieldRow.id,
          slug: body.slug,
          titleFr: body.titleFr,
          titleEn: body.titleEn,
          titleAr: body.titleAr,
          summaryFr: body.summaryFr,
          summaryEn: body.summaryEn,
          summaryAr: body.summaryAr,
          dailyTasks: body.dailyTasks,
          salaryMinTnd: body.salaryMinTnd,
          salaryMaxTnd: body.salaryMaxTnd,
          demandScore: body.demandScore,
          workMode: body.workMode,
          difficulty: body.difficulty,
        })
        .onConflictDoUpdate({
          target: jobs.slug,
          set: {
            fieldId: fieldRow.id,
            titleFr: body.titleFr,
            titleEn: body.titleEn,
            titleAr: body.titleAr,
            summaryFr: body.summaryFr,
            summaryEn: body.summaryEn,
            summaryAr: body.summaryAr,
            dailyTasks: body.dailyTasks,
            salaryMinTnd: body.salaryMinTnd,
            salaryMaxTnd: body.salaryMaxTnd,
            demandScore: body.demandScore,
            workMode: body.workMode,
            difficulty: body.difficulty,
            updatedAt: new Date(),
          },
        })
        .returning();

      if (body.skills && body.skills.length > 0) {
        const catalog = await tx
          .select({ id: skills.id, slug: skills.slug })
          .from(skills)
          .where(
            inArray(
              skills.slug,
              body.skills.map((s) => s.slug)
            )
          );
        const skillIdBySlug = new Map(catalog.map((c) => [c.slug, c.id]));

        await tx.delete(jobSkills).where(eq(jobSkills.jobId, savedJob.id));
        await tx.insert(jobSkills).values(
          body.skills
            .filter((s) => skillIdBySlug.has(s.slug))
            .map((s) => ({
              jobId: savedJob.id,
              skillId: skillIdBySlug.get(s.slug)!,
              requiredLevel: s.requiredLevel,
              weight: s.weight,
              isCore: s.isCore,
            }))
        );
      }

      return savedJob;
    });

    await Promise.all([
      invalidateCachePrefix("jobs:"),
      invalidateCachePrefix(`job:${body.slug}:`),
      invalidateCachePrefix("fields:"),
    ]);

    return NextResponse.json({ job: jobRow }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
