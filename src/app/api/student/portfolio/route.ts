import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import {
  mentorReviews,
  questAttempts,
  roadmapItems,
  skills,
  studentProfiles,
  userSkillScores,
} from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";
import { parseLocale, pickLocalized } from "@/server/i18n/locale";
import { computeStudentReadiness } from "@/server/services/readiness";
import { computeStudentProfileCompletion } from "@/server/services/profile-completion";
import { recomputeMatchesForStudent } from "@/server/services/matching-engine";

const languageItemSchema = z.object({
  code: z.enum(["ar", "fr", "en", "de", "es", "it"]),
  level: z.enum(["beginner", "intermediate", "advanced", "fluent", "native"]),
});

const formationItemSchema = z.object({
  title: z.string().trim().min(2).max(160),
  provider: z.string().trim().min(2).max(120),
  year: z.string().trim().max(10).optional(),
  proofUrl: z.string().trim().url().optional().or(z.literal("")),
});

const experienceItemSchema = z.object({
  role: z.string().trim().min(2).max(140),
  company: z.string().trim().min(2).max(120),
  duration: z.string().trim().min(1).max(60),
  description: z.string().trim().max(500).optional(),
});

const patchPortfolioSchema = z.object({
  governorate: z.string().trim().max(80).nullable().optional(),
  delegation: z.string().trim().max(120).nullable().optional(),
  city: z.string().trim().max(120).nullable().optional(),
  academicLevel: z
    .enum(["bac", "l1", "l2", "l3", "eng_1", "eng_2", "eng_3", "master_1", "master_2", "graduate"])
    .optional(),
  university: z.string().trim().max(160).nullable().optional(),
  diplomaTitle: z.string().trim().max(160).nullable().optional(),
  specialty: z.string().trim().max(160).nullable().optional(),
  graduationYear: z.number().int().min(1980).max(2035).nullable().optional(),
  languages: z.array(languageItemSchema).max(10).optional(),
  formations: z.array(formationItemSchema).max(20).optional(),
  experiences: z.array(experienceItemSchema).max(20).optional(),
  preferredContractTypes: z
    .array(z.enum(["pfe", "internship", "sivp", "cdi", "cdd", "freelance"]))
    .max(6)
    .optional(),
  sivpEligible: z.boolean().optional(),
  workModePreference: z.enum(["onsite", "hybrid", "remote", "any"]).optional(),
  githubUrl: z.string().trim().url().nullable().optional().or(z.literal("")),
  linkedinUrl: z.string().trim().url().nullable().optional().or(z.literal("")),
});

/**
 * Returns the student's portfolio: XP, streak, badges, verified/assessed skills, and projects.
 */
export async function GET(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const locale = parseLocale(
      new URL(request.url).searchParams.get("locale") ?? user.preferredLocale
    );
    const db = getDb();

    const [profileRows, skillRows, submittedAttempts, approvedProjects, completedRoadmap, readiness] =
      await Promise.all([
        db
          .select()
          .from(studentProfiles)
          .where(eq(studentProfiles.userId, user.id))
          .limit(1),
        db
          .select({
            skillId: skills.id,
            slug: skills.slug,
            nameFr: skills.nameFr,
            nameEn: skills.nameEn,
            nameAr: skills.nameAr,
            achievedLevel: userSkillScores.achievedLevel,
            scorePct: userSkillScores.scorePct,
            verificationStatus: userSkillScores.verificationStatus,
            lastAssessedAt: userSkillScores.lastAssessedAt,
          })
          .from(userSkillScores)
          .innerJoin(skills, eq(userSkillScores.skillId, skills.id))
          .where(eq(userSkillScores.userId, user.id))
          .orderBy(desc(userSkillScores.achievedLevel)),
        db
          .select({ id: questAttempts.id })
          .from(questAttempts)
          .where(
            and(
              eq(questAttempts.userId, user.id),
              eq(questAttempts.status, "submitted")
            )
          ),
        db
          .select()
          .from(mentorReviews)
          .where(
            and(
              eq(mentorReviews.studentUserId, user.id),
              eq(mentorReviews.status, "approved")
            )
          ),
        db
          .select({ id: roadmapItems.id })
          .from(roadmapItems)
          .where(
            and(
              eq(roadmapItems.userId, user.id),
              eq(roadmapItems.status, "done")
            )
          ),
        computeStudentReadiness(user.id, locale),
      ]);

    const profile = profileRows[0];
    const badges: Array<{ code: string; label: string }> = [];
    if (submittedAttempts.length >= 1) {
      badges.push({ code: "first_quest", label: "First Practical Quest" });
    }
    if ((profile?.streakDays ?? 0) >= 3) {
      badges.push({ code: "streak_3", label: "3-Day Learning Streak" });
    }
    if (readiness.readinessPct >= 70) {
      badges.push({ code: "internship_ready", label: "70%+ Internship Ready" });
    }
    if (skillRows.some((s) => s.verificationStatus === "mentor_verified")) {
      badges.push({ code: "mentor_verified", label: "Mentor Verified Skill" });
    }

    const completion = computeStudentProfileCompletion({
      governorate: profile?.governorate,
      university: profile?.university,
      diplomaTitle: profile?.diplomaTitle,
      specialty: profile?.specialty,
      fieldId: profile?.fieldId,
      dreamJobId: profile?.dreamJobId,
      preferredContractTypes: profile?.preferredContractTypes,
      workModePreference: profile?.workModePreference,
      languages: profile?.languages,
      formations: profile?.formations,
      experiences: profile?.experiences,
      githubUrl: profile?.githubUrl,
      linkedinUrl: profile?.linkedinUrl,
      publicSlug: profile?.publicSlug,
      skillsCount: skillRows.length,
      verifiedProjectsCount: approvedProjects.length,
    });

    return NextResponse.json({
      student: {
        id: user.id,
        name: user.name,
        email: user.email,
        country: profile?.country ?? "TN",
        city: profile?.city ?? null,
        governorate: profile?.governorate ?? null,
        delegation: profile?.delegation ?? null,
        academicLevel: profile?.academicLevel ?? "l2",
        university: profile?.university ?? null,
        diplomaTitle: profile?.diplomaTitle ?? null,
        specialty: profile?.specialty ?? null,
        graduationYear: profile?.graduationYear ?? null,
        languages: profile?.languages ?? [],
        formations: profile?.formations ?? [],
        experiences: profile?.experiences ?? [],
        preferredContractTypes: profile?.preferredContractTypes ?? [],
        sivpEligible: profile?.sivpEligible ?? false,
        workModePreference: profile?.workModePreference ?? "any",
        githubUrl: profile?.githubUrl ?? null,
        linkedinUrl: profile?.linkedinUrl ?? null,
        publicSlug: profile?.publicSlug ?? null,
        isPublicProfile: profile?.isPublicProfile ?? true,
        discoverableByCompanies: profile?.discoverableByCompanies ?? false,
        cvObjectKey: profile?.cvObjectKey ?? null,
        xp: profile?.xp ?? 0,
        streakDays: profile?.streakDays ?? 0,
      },
      completion,
      readinessPct: readiness.readinessPct,
      dreamJob: readiness.dreamJob,
      badges,
      skills: skillRows.map((s) => ({
        skillId: s.skillId,
        slug: s.slug,
        name: pickLocalized(s, "name", locale),
        achievedLevel: s.achievedLevel,
        scorePct: s.scorePct,
        verificationStatus: s.verificationStatus,
        lastAssessedAt: s.lastAssessedAt,
      })),
      verifiedProjectsCount: approvedProjects.length,
      completedCoursesCount: completedRoadmap.length,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Saves optional ANETI-aligned Tunisian student profile details (skippable after signup).
 * Never collects CIN, street address, or protected personal characteristics.
 */
export async function PATCH(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const body = patchPortfolioSchema.parse(await request.json());
    const db = getDb();

    const updateSet: Partial<typeof studentProfiles.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (body.governorate !== undefined) updateSet.governorate = body.governorate || null;
    if (body.delegation !== undefined) updateSet.delegation = body.delegation || null;
    if (body.city !== undefined) {
      updateSet.city = body.city || null;
    } else if (body.governorate !== undefined && body.governorate) {
      updateSet.city = body.governorate;
    }
    if (body.academicLevel !== undefined) updateSet.academicLevel = body.academicLevel;
    if (body.university !== undefined) updateSet.university = body.university || null;
    if (body.diplomaTitle !== undefined) updateSet.diplomaTitle = body.diplomaTitle || null;
    if (body.specialty !== undefined) updateSet.specialty = body.specialty || null;
    if (body.graduationYear !== undefined) updateSet.graduationYear = body.graduationYear;
    if (body.languages !== undefined) updateSet.languages = body.languages;
    if (body.formations !== undefined) updateSet.formations = body.formations;
    if (body.experiences !== undefined) updateSet.experiences = body.experiences;
    if (body.preferredContractTypes !== undefined) {
      updateSet.preferredContractTypes = body.preferredContractTypes;
    }
    if (body.sivpEligible !== undefined) updateSet.sivpEligible = body.sivpEligible;
    if (body.workModePreference !== undefined) {
      updateSet.workModePreference = body.workModePreference;
    }
    if (body.githubUrl !== undefined) updateSet.githubUrl = body.githubUrl || null;
    if (body.linkedinUrl !== undefined) updateSet.linkedinUrl = body.linkedinUrl || null;

    await db
      .insert(studentProfiles)
      .values({ userId: user.id, ...updateSet })
      .onConflictDoUpdate({
        target: studentProfiles.userId,
        set: updateSet,
      });

    // Immediately refresh AI job matches using the updated Portfolio
    const matchRefresh = await recomputeMatchesForStudent(user.id).catch(() => ({
      matchedCount: 0,
      topScore: 0,
    }));

    return NextResponse.json({ ok: true, matchRefresh });
  } catch (error) {
    return handleApiError(error);
  }
}
