import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { courses, roadmapItems, studentProfiles } from "@/server/db/schema";
import { getEnv } from "@/server/env";
import { handleApiError } from "@/server/http/errors";
import { parseLocale } from "@/server/i18n/locale";
import { buildStudentCvPdf } from "@/server/services/pdf-cv";
import { computeStudentReadiness } from "@/server/services/readiness";
import { ensureBucketExists, getStorageClient } from "@/server/storage";

/**
 * Exports a verified student CV PDF to MinIO S3 storage and returns a signed download URL.
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const locale = parseLocale(
      new URL(request.url).searchParams.get("locale") ?? user.preferredLocale
    );
    const db = getDb();

    const [profileRows, readiness, doneCourses] = await Promise.all([
      db
        .select()
        .from(studentProfiles)
        .where(eq(studentProfiles.userId, user.id))
        .limit(1),
      computeStudentReadiness(user.id, locale),
      db
        .select({ title: courses.title })
        .from(roadmapItems)
        .innerJoin(courses, eq(roadmapItems.courseId, courses.id))
        .where(
          and(eq(roadmapItems.userId, user.id), eq(roadmapItems.status, "done"))
        ),
    ]);

    const profile = profileRows[0];
    const pdfBuffer = buildStudentCvPdf({
      fullName: user.name,
      email: user.email,
      country: profile?.country ?? "TN",
      city: profile?.city ?? null,
      academicLevel: profile?.academicLevel ?? "l2",
      dreamJobTitle: readiness.dreamJob?.title ?? "Career Explorer",
      readinessPct: readiness.readinessPct,
      xp: profile?.xp ?? 0,
      skills: readiness.radar.map((s) => ({
        name: s.name,
        achievedLevel: s.achievedLevel,
        requiredLevel: s.requiredLevel,
        verificationStatus: s.verificationStatus,
      })),
      completedCourses: doneCourses.map((c) => c.title),
    });

    await ensureBucketExists();
    const { S3_BUCKET } = getEnv();
    const objectKey = `cvs/${user.id}/cv-${Date.now()}.pdf`;
    const s3 = getStorageClient();

    await s3.send(
      new PutObjectCommand({
        Bucket: S3_BUCKET,
        Key: objectKey,
        Body: pdfBuffer,
        ContentType: "application/pdf",
      })
    );

    const downloadUrl = await getSignedUrl(
      s3,
      new GetObjectCommand({ Bucket: S3_BUCKET, Key: objectKey }),
      { expiresIn: 3600 }
    );

    return NextResponse.json({
      objectKey,
      downloadUrl,
      sizeBytes: pdfBuffer.byteLength,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
