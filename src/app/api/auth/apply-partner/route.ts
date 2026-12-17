import { randomUUID } from "node:crypto";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuth } from "@/server/auth";
import { getDb } from "@/server/db";
import {
  companyProfiles,
  mentorProfiles,
  sessions,
  users,
} from "@/server/db/schema";
import { getEnv } from "@/server/env";
import { AppError, handleApiError } from "@/server/http/errors";
import { sendPlatformEmail } from "@/server/services/mailer";
import { ensureBucketExists, getStorageClient } from "@/server/storage";

const MAX_DIPLOMA_BYTES = 10 * 1024 * 1024;
const MAX_DIPLOMA_FILES = 5;

const baseApplicationSchema = z.object({
  applicationType: z.enum(["mentor", "company"]),
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(180),
  password: z.string().min(8).max(128),
  preferredLocale: z.enum(["fr", "ar", "en"]).default("fr"),
  // Mentor fields
  headline: z.string().trim().max(160).optional(),
  yearsExperience: z.coerce.number().int().min(0).max(60).optional(),
  specialties: z.string().trim().max(400).optional(),
  portfolioUrl: z.string().trim().max(300).optional(),
  experienceNote: z.string().trim().max(1500).optional(),
  // Company fields
  companyName: z.string().trim().max(140).optional(),
  city: z.string().trim().max(80).optional(),
  industry: z.string().trim().max(100).optional(),
  applicationMessage: z.string().trim().max(1500).optional(),
});

function slugifyCompany(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
  return `${base || "partner"}-${randomUUID().slice(0, 6)}`;
}

/**
 * Registers a pending Mentor (with diploma/experience files in MinIO) or Company applicant.
 * Account stays inactive (isActive=false) until Owner/Admin approval, and emails OWNER_EMAIL.
 */
export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") ?? "";
    let rawFields: Record<string, unknown> = {};
    const diplomaFiles: File[] = [];

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      for (const [key, value] of formData.entries()) {
        if (key === "diplomaFiles" && value instanceof File && value.size > 0) {
          diplomaFiles.push(value);
        } else if (typeof value === "string") {
          rawFields[key] = value;
        }
      }
    } else {
      rawFields = (await request.json()) as Record<string, unknown>;
    }

    const parsed = baseApplicationSchema.parse(rawFields);
    const db = getDb();

    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, parsed.email.toLowerCase()))
      .limit(1);

    if (existing) {
      throw new AppError(
        409,
        "EMAIL_EXISTS",
        "An account or application with this email already exists."
      );
    }

    if (parsed.applicationType === "mentor") {
      if (!parsed.headline || parsed.headline.length < 3) {
        throw new AppError(
          400,
          "MENTOR_HEADLINE_REQUIRED",
          "Please provide your professional headline or current role."
        );
      }
      if (diplomaFiles.length === 0) {
        throw new AppError(
          400,
          "DIPLOMA_PROOF_REQUIRED",
          "Upload at least 1 diploma image or PDF certificate."
        );
      }
      if (diplomaFiles.length > MAX_DIPLOMA_FILES) {
        throw new AppError(
          400,
          "TOO_MANY_FILES",
          `Upload at most ${MAX_DIPLOMA_FILES} files.`
        );
      }
      for (const file of diplomaFiles) {
        if (file.size > MAX_DIPLOMA_BYTES) {
          throw new AppError(
            400,
            "FILE_TOO_LARGE",
            `File '${file.name}' exceeds the 10MB limit.`
          );
        }
      }
    } else {
      if (!parsed.companyName || parsed.companyName.length < 2) {
        throw new AppError(
          400,
          "COMPANY_NAME_REQUIRED",
          "Please provide your company name."
        );
      }
    }

    // Create auth credentials via Better Auth without keeping an active session
    const signUpResult = await getAuth().api.signUpEmail({
      body: {
        name: parsed.name,
        email: parsed.email.toLowerCase(),
        password: parsed.password,
        preferredLocale: parsed.preferredLocale,
      },
    });

    const userId = signUpResult.user.id;
    const uploadedKeys: string[] = [];

    if (parsed.applicationType === "mentor" && diplomaFiles.length > 0) {
      await ensureBucketExists();
      const { S3_BUCKET } = getEnv();
      const s3 = getStorageClient();

      for (const file of diplomaFiles) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 60);
        const key = `mentor-applications/${userId}/${Date.now()}-${safeName}`;
        const buffer = Buffer.from(await file.arrayBuffer());
        await s3.send(
          new PutObjectCommand({
            Bucket: S3_BUCKET,
            Key: key,
            Body: buffer,
            ContentType: file.type || "application/octet-stream",
          })
        );
        uploadedKeys.push(key);
      }
    }

    // Downgrade to pending approval (isActive = false) and assign requested role
    await db.transaction(async (tx) => {
      await tx
        .update(users)
        .set({
          role: parsed.applicationType,
          isActive: false,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));

      await tx.delete(sessions).where(eq(sessions.userId, userId));

      if (parsed.applicationType === "mentor") {
        const specialtiesList = (parsed.specialties ?? "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

        await tx.insert(mentorProfiles).values({
          userId,
          headline: parsed.headline!,
          yearsExperience: parsed.yearsExperience ?? 2,
          specialties: specialtiesList.length > 0 ? specialtiesList : ["IT"],
          languages: [parsed.preferredLocale],
          portfolioUrl: parsed.portfolioUrl || null,
          experienceNote: parsed.experienceNote || null,
          diplomaKeys: uploadedKeys,
          isVerified: false,
        });
      } else {
        await tx.insert(companyProfiles).values({
          userId,
          companyName: parsed.companyName!,
          slug: slugifyCompany(parsed.companyName!),
          industry: parsed.industry || "Technology",
          city: parsed.city || "Tunis",
          applicationMessage: parsed.applicationMessage || null,
          isVerifiedPartner: false,
        });
      }
    });

    const env = getEnv();
    const subject =
      parsed.applicationType === "mentor"
        ? `[PathStudent] New Mentor Application: ${parsed.name}`
        : `[PathStudent] New Company Partner Request: ${parsed.companyName}`;

    const bodyLines =
      parsed.applicationType === "mentor"
        ? [
            `New Mentor application submitted (pending your approval):`,
            `- Name: ${parsed.name}`,
            `- Email: ${parsed.email}`,
            `- Headline: ${parsed.headline}`,
            `- Experience: ${parsed.yearsExperience ?? 2} years`,
            `- Specialties: ${parsed.specialties || "N/A"}`,
            `- Portfolio: ${parsed.portfolioUrl || "N/A"}`,
            `- Notes: ${parsed.experienceNote || "None"}`,
            `- Uploaded MinIO diploma proofs (${uploadedKeys.length}): ${uploadedKeys.join(", ")}`,
            `Approve at: ${env.BETTER_AUTH_URL}/fr/admin/users`,
          ]
        : [
            `New Company Partner request submitted (pending your approval):`,
            `- Company: ${parsed.companyName}`,
            `- Contact: ${parsed.name} (${parsed.email})`,
            `- Industry / City: ${parsed.industry || "Tech"} / ${parsed.city || "Tunis"}`,
            `- Optional Message: ${parsed.applicationMessage || "None"}`,
            `Approve at: ${env.BETTER_AUTH_URL}/fr/admin/users`,
          ];

    const emailResult = await sendPlatformEmail({
      to: env.OWNER_EMAIL,
      subject,
      text: bodyLines.join("\n"),
    });

    return NextResponse.json(
      {
        status: "pending_approval",
        role: parsed.applicationType,
        uploadedProofsCount: uploadedKeys.length,
        ownerNotified: emailResult.delivered,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
