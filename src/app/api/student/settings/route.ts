import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { studentProfiles, users } from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";

const patchSettingsSchema = z.object({
  discoverableByCompanies: z.boolean().optional(),
  isPublicProfile: z.boolean().optional(),
  jobAlertFrequency: z.enum(["instant", "daily", "weekly", "off"]).optional(),
  jobAlertMinScore: z.number().int().min(50).max(95).optional(),
});

const deleteSchema = z.object({
  confirmText: z.literal("DELETE"),
});

/**
 * Returns privacy consent and job-alert notification settings for the signed-in student.
 */
export async function GET(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const db = getDb();

    const [profile] = await db
      .select({
        discoverableByCompanies: studentProfiles.discoverableByCompanies,
        isPublicProfile: studentProfiles.isPublicProfile,
        jobAlertFrequency: studentProfiles.jobAlertFrequency,
        jobAlertMinScore: studentProfiles.jobAlertMinScore,
      })
      .from(studentProfiles)
      .where(eq(studentProfiles.userId, user.id))
      .limit(1);

    return NextResponse.json({
      settings: {
        discoverableByCompanies: profile?.discoverableByCompanies ?? false,
        isPublicProfile: profile?.isPublicProfile ?? true,
        jobAlertFrequency: profile?.jobAlertFrequency ?? "weekly",
        jobAlertMinScore: profile?.jobAlertMinScore ?? 70,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Updates student recruiter-discovery consent and job-alert preferences.
 */
export async function PATCH(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const body = patchSettingsSchema.parse(await request.json());
    const db = getDb();

    const updateSet: Partial<typeof studentProfiles.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (body.discoverableByCompanies !== undefined) {
      updateSet.discoverableByCompanies = body.discoverableByCompanies;
    }
    if (body.isPublicProfile !== undefined) {
      updateSet.isPublicProfile = body.isPublicProfile;
    }
    if (body.jobAlertFrequency !== undefined) {
      updateSet.jobAlertFrequency = body.jobAlertFrequency;
    }
    if (body.jobAlertMinScore !== undefined) {
      updateSet.jobAlertMinScore = body.jobAlertMinScore;
    }

    const [saved] = await db
      .insert(studentProfiles)
      .values({ userId: user.id, ...updateSet })
      .onConflictDoUpdate({
        target: studentProfiles.userId,
        set: updateSet,
      })
      .returning({
        discoverableByCompanies: studentProfiles.discoverableByCompanies,
        isPublicProfile: studentProfiles.isPublicProfile,
        jobAlertFrequency: studentProfiles.jobAlertFrequency,
        jobAlertMinScore: studentProfiles.jobAlertMinScore,
      });

    return NextResponse.json({ ok: true, settings: saved });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Permanently deletes the signed-in student's account after explicit confirmation.
 */
export async function DELETE(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const raw = await request.json().catch(() => null);
    const parsed = deleteSchema.safeParse(raw);
    if (!parsed.success) {
      throw new AppError(400, "CONFIRM_REQUIRED", "Type DELETE to confirm account deletion.");
    }

    const db = getDb();
    await db.delete(users).where(eq(users.id, user.id));
    return NextResponse.json({ ok: true, deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
