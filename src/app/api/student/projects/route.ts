import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { mentorReviews, skills } from "@/server/db/schema";
import { getEnv } from "@/server/env";
import { AppError, handleApiError } from "@/server/http/errors";
import { parseLocale, pickLocalized } from "@/server/i18n/locale";
import { getStorageClient } from "@/server/storage";

const submitProjectSchema = z
  .object({
    skillSlug: z.string().trim().min(1),
    projectTitle: z.string().trim().min(3).max(160),
    projectUrl: z.string().url().optional(),
    artifactKey: z.string().trim().min(1).optional(),
    studentNotes: z.string().trim().max(2000).optional(),
  })
  .refine((val) => Boolean(val.projectUrl || val.artifactKey), {
    message: "Provide either projectUrl or artifactKey",
  });

/**
 * Lists the student's project submissions and mentor validation statuses.
 */
export async function GET(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const locale = parseLocale(
      new URL(request.url).searchParams.get("locale") ?? user.preferredLocale
    );
    const db = getDb();
    const { S3_BUCKET } = getEnv();
    const s3 = getStorageClient();

    const rows = await db
      .select({
        id: mentorReviews.id,
        projectTitle: mentorReviews.projectTitle,
        projectUrl: mentorReviews.projectUrl,
        artifactKey: mentorReviews.artifactKey,
        studentNotes: mentorReviews.studentNotes,
        status: mentorReviews.status,
        awardedLevel: mentorReviews.awardedLevel,
        mentorFeedback: mentorReviews.mentorFeedback,
        reviewedAt: mentorReviews.reviewedAt,
        createdAt: mentorReviews.createdAt,
        skillSlug: skills.slug,
        skillNameFr: skills.nameFr,
        skillNameEn: skills.nameEn,
        skillNameAr: skills.nameAr,
      })
      .from(mentorReviews)
      .innerJoin(skills, eq(mentorReviews.skillId, skills.id))
      .where(eq(mentorReviews.studentUserId, user.id))
      .orderBy(desc(mentorReviews.createdAt));

    const projects = await Promise.all(
      rows.map(async (row) => ({
        id: row.id,
        projectTitle: row.projectTitle,
        projectUrl: row.projectUrl,
        artifactDownloadUrl: row.artifactKey
          ? await getSignedUrl(
              s3,
              new GetObjectCommand({ Bucket: S3_BUCKET, Key: row.artifactKey }),
              { expiresIn: 3600 }
            )
          : null,
        studentNotes: row.studentNotes,
        status: row.status,
        awardedLevel: row.awardedLevel,
        mentorFeedback: row.mentorFeedback,
        reviewedAt: row.reviewedAt,
        createdAt: row.createdAt,
        skill: {
          slug: row.skillSlug,
          name: pickLocalized(
            {
              nameFr: row.skillNameFr,
              nameEn: row.skillNameEn,
              nameAr: row.skillNameAr,
            },
            "name",
            locale
          ),
        },
      }))
    );

    return NextResponse.json({ locale, projects });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Submits a project or case study for Mentor human skill validation.
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const body = submitProjectSchema.parse(await request.json());

    if (body.artifactKey && !body.artifactKey.startsWith(`projects/${user.id}/`)) {
      throw new AppError(
        403,
        "INVALID_ARTIFACT_KEY",
        "Artifact key does not belong to your account"
      );
    }

    const db = getDb();
    const [skillRow] = await db
      .select({ id: skills.id })
      .from(skills)
      .where(eq(skills.slug, body.skillSlug))
      .limit(1);

    if (!skillRow) {
      throw new AppError(
        404,
        "SKILL_NOT_FOUND",
        `Skill '${body.skillSlug}' was not found`
      );
    }

    const [created] = await db
      .insert(mentorReviews)
      .values({
        studentUserId: user.id,
        skillId: skillRow.id,
        projectTitle: body.projectTitle,
        projectUrl: body.projectUrl ?? null,
        artifactKey: body.artifactKey ?? null,
        studentNotes: body.studentNotes ?? null,
        status: "pending",
      })
      .returning();

    return NextResponse.json({ project: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
