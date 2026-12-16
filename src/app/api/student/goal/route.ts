import { and, asc, eq } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { jobBackups, jobs, studentProfiles } from "@/server/db/schema";
import {
  AppError,
  handleApiError,
  PaymentRequiredError,
} from "@/server/http/errors";
import { parseLocale, pickLocalized, type SupportedLocale } from "@/server/i18n/locale";
import { getStudentEntitlements } from "@/server/services/entitlements";

const setGoalSchema = z.object({
  jobSlug: z.string().trim().min(1),
});

async function fetchBackupJobs(jobId: string, locale: SupportedLocale) {
  const db = getDb();
  const backupJobAlias = alias(jobs, "backup_job");
  const rows = await db
    .select({
      slug: backupJobAlias.slug,
      titleFr: backupJobAlias.titleFr,
      titleEn: backupJobAlias.titleEn,
      titleAr: backupJobAlias.titleAr,
      demandScore: backupJobAlias.demandScore,
      reasonFr: jobBackups.reasonFr,
      reasonEn: jobBackups.reasonEn,
      reasonAr: jobBackups.reasonAr,
    })
    .from(jobBackups)
    .innerJoin(backupJobAlias, eq(jobBackups.backupJobId, backupJobAlias.id))
    .where(eq(jobBackups.jobId, jobId))
    .orderBy(asc(jobBackups.sortOrder));

  return rows.map((row) => ({
    slug: row.slug,
    title: pickLocalized(row, "title", locale),
    demandScore: row.demandScore,
    reason: pickLocalized(row, "reason", locale),
  }));
}

/**
 * Returns the student's current Dream Job goal, backup jobs, and plan entitlements.
 */
export async function GET(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const locale = parseLocale(
      new URL(request.url).searchParams.get("locale") ?? user.preferredLocale
    );
    const db = getDb();

    const [entitlements, profileRows] = await Promise.all([
      getStudentEntitlements(user.id),
      db
        .select()
        .from(studentProfiles)
        .where(eq(studentProfiles.userId, user.id))
        .limit(1),
    ]);

    const profile = profileRows[0];
    if (!profile?.dreamJobId) {
      return NextResponse.json({
        dreamJob: null,
        backupJobs: [],
        entitlements,
      });
    }

    const [jobRow] = await db
      .select()
      .from(jobs)
      .where(eq(jobs.id, profile.dreamJobId))
      .limit(1);

    if (!jobRow) {
      return NextResponse.json({
        dreamJob: null,
        backupJobs: [],
        entitlements,
      });
    }

    const backupJobs = await fetchBackupJobs(jobRow.id, locale);
    return NextResponse.json({
      dreamJob: {
        id: jobRow.id,
        slug: jobRow.slug,
        title: pickLocalized(jobRow, "title", locale),
        salaryMinTnd: jobRow.salaryMinTnd,
        salaryMaxTnd: jobRow.salaryMaxTnd,
        demandScore: jobRow.demandScore,
      },
      backupJobs,
      entitlements,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Sets the student's Dream Job goal, enforcing Free plan's 1-dream-job limit.
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const body = setGoalSchema.parse(await request.json());
    const locale = parseLocale(
      new URL(request.url).searchParams.get("locale") ?? user.preferredLocale
    );
    const db = getDb();

    const [targetJob] = await db
      .select()
      .from(jobs)
      .where(and(eq(jobs.slug, body.jobSlug), eq(jobs.isActive, true)))
      .limit(1);

    if (!targetJob) {
      throw new AppError(
        404,
        "JOB_NOT_FOUND",
        `Job '${body.jobSlug}' was not found`
      );
    }

    const [entitlements, existingProfileRows] = await Promise.all([
      getStudentEntitlements(user.id),
      db
        .select()
        .from(studentProfiles)
        .where(eq(studentProfiles.userId, user.id))
        .limit(1),
    ]);

    const existingProfile = existingProfileRows[0];
    if (
      entitlements.maxDreamJobs === 1 &&
      existingProfile?.dreamJobId &&
      existingProfile.dreamJobId !== targetJob.id
    ) {
      throw new PaymentRequiredError(
        "Free plan includes 1 Dream Job. Upgrade to Annual or Multi-year to switch or track unlimited jobs.",
        {
          requiredFeature: "unlimitedDreamJobs",
          currentPlan: entitlements.planTier,
        }
      );
    }

    await db
      .insert(studentProfiles)
      .values({
        userId: user.id,
        fieldId: targetJob.fieldId,
        dreamJobId: targetJob.id,
        onboardingCompleted: true,
      })
      .onConflictDoUpdate({
        target: studentProfiles.userId,
        set: {
          fieldId: targetJob.fieldId,
          dreamJobId: targetJob.id,
          onboardingCompleted: true,
          lastActivityAt: new Date(),
          updatedAt: new Date(),
        },
      });

    const backupJobs = await fetchBackupJobs(targetJob.id, locale);

    return NextResponse.json({
      dreamJob: {
        id: targetJob.id,
        slug: targetJob.slug,
        title: pickLocalized(targetJob, "title", locale),
        salaryMinTnd: targetJob.salaryMinTnd,
        salaryMaxTnd: targetJob.salaryMaxTnd,
        demandScore: targetJob.demandScore,
      },
      backupJobs,
      entitlements,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
