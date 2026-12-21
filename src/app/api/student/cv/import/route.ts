import { PutObjectCommand } from "@aws-sdk/client-s3";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import {
  fields,
  studentProfiles,
  userSkillScores,
} from "@/server/db/schema";
import { getEnv } from "@/server/env";
import { AppError, handleApiError } from "@/server/http/errors";
import { parseLocale } from "@/server/i18n/locale";
import {
  extractTextFromPdfBuffer,
  parseCvTextToSkills,
} from "@/server/services/cv-parser";
import { computeStudentReadiness } from "@/server/services/readiness";
import { recomputeMatchesForStudent } from "@/server/services/matching-engine";
import { ensureBucketExists, getStorageClient } from "@/server/storage";

const MAX_CV_BYTES = 10 * 1024 * 1024;

/**
 * Imports an existing student PDF CV (or CV text), stores PDF in MinIO, and seeds initial skills.
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const locale = parseLocale(
      new URL(request.url).searchParams.get("locale") ?? user.preferredLocale
    );

    const contentType = request.headers.get("content-type") ?? "";
    let extractedText = "";
    let uploadedObjectKey: string | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      if (!(file instanceof File)) {
        throw new AppError(400, "MISSING_CV_FILE", "Upload a PDF file in field 'file'");
      }
      if (file.size === 0 || file.size > MAX_CV_BYTES) {
        throw new AppError(400, "INVALID_FILE_SIZE", "CV file must be between 1B and 10MB");
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      extractedText = extractTextFromPdfBuffer(buffer);

      try {
        await ensureBucketExists();
        const { S3_BUCKET } = getEnv();
        const candidateKey = `cvs/${user.id}/imported-${Date.now()}.pdf`;
        await getStorageClient().send(
          new PutObjectCommand({
            Bucket: S3_BUCKET,
            Key: candidateKey,
            Body: buffer,
            ContentType: file.type || "application/pdf",
          })
        );
        uploadedObjectKey = candidateKey;
      } catch {
        // Storage may be offline locally; continue with text extraction & skill parsing
        uploadedObjectKey = null;
      }
    } else {
      const body = (await request.json()) as { text?: unknown };
      if (typeof body.text !== "string" || body.text.trim().length < 20) {
        throw new AppError(
          400,
          "INVALID_CV_TEXT",
          "Provide a PDF file or at least 20 characters of CV text"
        );
      }
      extractedText = body.text;
    }

    const parsed = await parseCvTextToSkills(extractedText);
    const db = getDb();

    const [existingScores, existingProfileRows, suggestedFieldRows] =
      await Promise.all([
        db
          .select()
          .from(userSkillScores)
          .where(eq(userSkillScores.userId, user.id)),
        db
          .select()
          .from(studentProfiles)
          .where(eq(studentProfiles.userId, user.id))
          .limit(1),
        db
          .select({ id: fields.id })
          .from(fields)
          .where(eq(fields.slug, parsed.suggestedFieldSlug))
          .limit(1),
      ]);

    const existingScoreBySkillId = new Map(
      existingScores.map((s) => [s.skillId, s])
    );

    let seededCount = 0;
    const now = new Date();
    for (const skill of parsed.mappedSkills) {
      const prev = existingScoreBySkillId.get(skill.skillId);
      // Never overwrite higher quest or mentor-verified scores
      if (prev && prev.achievedLevel >= 2) {
        continue;
      }

      await db
        .insert(userSkillScores)
        .values({
          userId: user.id,
          skillId: skill.skillId,
          achievedLevel: 2,
          scorePct: 45,
          verificationStatus: "ai_assessed",
          lastAssessedAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [userSkillScores.userId, userSkillScores.skillId],
          set: {
            achievedLevel: 2,
            scorePct: 45,
            lastAssessedAt: now,
            updatedAt: now,
          },
        });
      seededCount++;
    }

    const existingProfile = existingProfileRows[0];
    const profileUpdate: Partial<typeof studentProfiles.$inferInsert> = {
      lastActivityAt: now,
      updatedAt: now,
    };
    if (!existingProfile?.fieldId && suggestedFieldRows[0]) {
      profileUpdate.fieldId = suggestedFieldRows[0].id;
    }
    if (uploadedObjectKey) {
      profileUpdate.cvObjectKey = uploadedObjectKey;
    }

    if (profileUpdate.fieldId || profileUpdate.cvObjectKey) {
      await db
        .insert(studentProfiles)
        .values({
          userId: user.id,
          ...profileUpdate,
        })
        .onConflictDoUpdate({
          target: studentProfiles.userId,
          set: profileUpdate,
        });
    }

    const [readiness, matchRefresh] = await Promise.all([
      computeStudentReadiness(user.id, locale),
      recomputeMatchesForStudent(user.id).catch(() => ({
        matchedCount: 0,
        topScore: 0,
      })),
    ]);

    return NextResponse.json({
      detectedFieldSlug: parsed.suggestedFieldSlug,
      uploadedObjectKey,
      extractedSkills: parsed.mappedSkills.map((s) => ({
        slug: s.slug,
        nameFr: s.nameFr,
        nameEn: s.nameEn,
      })),
      seededCount,
      readiness,
      matchRefresh,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
