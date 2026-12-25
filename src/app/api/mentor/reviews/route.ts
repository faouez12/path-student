import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { and, asc, eq, type SQL } from "drizzle-orm";
import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import {
  mentorReviews,
  skills,
  studentProfiles,
  users,
} from "@/server/db/schema";
import { getEnv } from "@/server/env";
import { handleApiError } from "@/server/http/errors";
import { parseLocale, pickLocalized } from "@/server/i18n/locale";
import { getStorageClient } from "@/server/storage";

/**
 * Lists student project submissions in the mentor review queue.
 */
export async function GET(request: Request) {
  try {
    const { user } = await requireRole(["mentor", "admin"], request.headers);
    const { searchParams } = new URL(request.url);
    const locale = parseLocale(
      searchParams.get("locale") ?? user.preferredLocale
    );
    const statusParam = searchParams.get("status")?.trim() || "pending";
    const skillSlug = searchParams.get("skill")?.trim() || "";

    const db = getDb();
    const conditions: SQL[] = [];
    if (
      statusParam === "pending" ||
      statusParam === "approved" ||
      statusParam === "changes_requested"
    ) {
      conditions.push(eq(mentorReviews.status, statusParam));
    }
    if (skillSlug) {
      conditions.push(eq(skills.slug, skillSlug));
    }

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
        createdAt: mentorReviews.createdAt,
        studentName: users.name,
        studentAcademicLevel: studentProfiles.academicLevel,
        skillSlug: skills.slug,
        skillNameFr: skills.nameFr,
        skillNameEn: skills.nameEn,
        skillNameAr: skills.nameAr,
      })
      .from(mentorReviews)
      .innerJoin(users, eq(mentorReviews.studentUserId, users.id))
      .leftJoin(studentProfiles, eq(studentProfiles.userId, users.id))
      .innerJoin(skills, eq(mentorReviews.skillId, skills.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(asc(mentorReviews.createdAt));

    const env = getEnv();
    const s3Configured = Boolean(
      env.S3_ENDPOINT && env.S3_ACCESS_KEY && env.S3_SECRET_KEY
    );
    const s3 = s3Configured ? getStorageClient() : null;

    const reviews = await Promise.all(
      rows.map(async (row) => ({
        id: row.id,
        projectTitle: row.projectTitle,
        projectUrl: row.projectUrl,
        artifactDownloadUrl:
          row.artifactKey && s3
            ? await getSignedUrl(
                s3,
                new GetObjectCommand({ Bucket: env.S3_BUCKET, Key: row.artifactKey }),
                { expiresIn: 3600 }
              )
            : null,
        studentNotes: row.studentNotes,
        status: row.status,
        awardedLevel: row.awardedLevel,
        mentorFeedback: row.mentorFeedback,
        createdAt: row.createdAt,
        student: {
          name: row.studentName,
          academicLevel: row.studentAcademicLevel ?? "l2",
        },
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

    return NextResponse.json({ locale, reviews });
  } catch (error) {
    return handleApiError(error);
  }
}
