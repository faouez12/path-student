import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { generateStructuredJson } from "@/server/ai/provider";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import {
  jobSkills,
  jobs,
  skillScoreHistory,
  skills,
  studentProfiles,
  userSkillScores,
} from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";
import { parseLocale, pickLocalized, type SupportedLocale } from "@/server/i18n/locale";
import { computeStudentReadiness } from "@/server/services/readiness";
import { generateStudentRoadmap, getStudentRoadmap } from "@/server/services/roadmap";

export type DiagnosticOption = {
  id: string;
  label: string;
  level: number;
};

export type DiagnosticQuestion = {
  id: string;
  skillSlug: string;
  skillName: string;
  prompt: string;
  options: DiagnosticOption[];
};

const geminiCalibrationSchema = z.object({
  questions: z
    .array(
      z.object({
        skillSlug: z.string().min(1),
        prompt: z.string().min(10).max(280),
        beginnerLabel: z.string().min(4).max(140),
        intermediateLabel: z.string().min(4).max(140),
        advancedLabel: z.string().min(4).max(140),
      })
    )
    .min(1)
    .max(8),
});

const submitDiagnosticSchema = z.object({
  jobSlug: z.string().trim().min(1).optional(),
  academicLevel: z
    .enum([
      "bac",
      "l1",
      "l2",
      "l3",
      "master_1",
      "master_2",
      "eng_1",
      "eng_2",
      "eng_3",
      "graduate",
    ])
    .optional(),
  answers: z
    .array(
      z.object({
        skillSlug: z.string().trim().min(1),
        selectedLevel: z.number().int().min(0).max(5),
      })
    )
    .min(1)
    .max(15),
});

const IDK_LABELS: Record<SupportedLocale, string> = {
  fr: "Je ne sais pas / Je n'ai pas encore pratiqué",
  ar: "لا أعرف / لم أجرّب هذا بعد",
  en: "I don't know / Never tried this yet",
};

function buildFallbackOptions(
  skillName: string,
  locale: SupportedLocale
): DiagnosticOption[] {
  if (locale === "fr") {
    return [
      { id: "idk", label: IDK_LABELS.fr, level: 0 },
      { id: "lvl1", label: `Notions de base en ${skillName} (cours ou tutoriels)`, level: 1 },
      { id: "lvl3", label: `Pratique concrète sur 1 à 2 mini-projets en ${skillName}`, level: 3 },
      { id: "lvl4", label: `Autonome en ${skillName} : débogage et livraison complète`, level: 4 },
    ];
  }
  if (locale === "ar") {
    return [
      { id: "idk", label: IDK_LABELS.ar, level: 0 },
      { id: "lvl1", label: `مبادئ أولية فقط في ${skillName} (دروس أو أمثلة بسيطة)`, level: 1 },
      { id: "lvl3", label: `تطبيق عملي في مشروع أو تمرين كامل باستخدام ${skillName}`, level: 3 },
      { id: "lvl4", label: `إتقان عملي وحل مشكلات حقيقية في ${skillName}`, level: 4 },
    ];
  }
  return [
    { id: "idk", label: IDK_LABELS.en, level: 0 },
    { id: "lvl1", label: `Basic exposure in ${skillName} (tutorials or lectures only)`, level: 1 },
    { id: "lvl3", label: `Built 1–2 real projects or exercises with ${skillName}`, level: 3 },
    { id: "lvl4", label: `Confident troubleshooting and shipping with ${skillName}`, level: 4 },
  ];
}

function buildFallbackPrompt(
  skillName: string,
  jobTitle: string,
  locale: SupportedLocale
): string {
  if (locale === "fr") {
    return `Pour le poste ${jobTitle}, quel est votre niveau pratique actuel en « ${skillName} » ?`;
  }
  if (locale === "ar") {
    return `بالنسبة لدور ${jobTitle}، ما مستواك العملي الحالي في «${skillName}»؟`;
  }
  return `For ${jobTitle}, what best describes your current hands-on experience with "${skillName}"?`;
}

function currentAcademicYear(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const start = now.getUTCMonth() >= 8 ? y : y - 1;
  return `${start}-${start + 1}`;
}

/**
 * Generates dynamic, Gemini-powered level-calibration questions (with explicit "I don't know" options)
 * tailored to the student's chosen Dream Job.
 */
export async function GET(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const { searchParams } = new URL(request.url);
    const locale = parseLocale(searchParams.get("locale") ?? user.preferredLocale);
    const requestedJobSlug = searchParams.get("jobSlug")?.trim() || "";

    const db = getDb();
    let jobRow:
      | {
          id: string;
          slug: string;
          titleFr: string;
          titleEn: string;
          titleAr: string;
        }
      | undefined;

    if (requestedJobSlug) {
      [jobRow] = await db
        .select({
          id: jobs.id,
          slug: jobs.slug,
          titleFr: jobs.titleFr,
          titleEn: jobs.titleEn,
          titleAr: jobs.titleAr,
        })
        .from(jobs)
        .where(and(eq(jobs.slug, requestedJobSlug), eq(jobs.isActive, true)))
        .limit(1);
    } else {
      const [profile] = await db
        .select({ dreamJobId: studentProfiles.dreamJobId })
        .from(studentProfiles)
        .where(eq(studentProfiles.userId, user.id))
        .limit(1);

      if (profile?.dreamJobId) {
        [jobRow] = await db
          .select({
            id: jobs.id,
            slug: jobs.slug,
            titleFr: jobs.titleFr,
            titleEn: jobs.titleEn,
            titleAr: jobs.titleAr,
          })
          .from(jobs)
          .where(eq(jobs.id, profile.dreamJobId))
          .limit(1);
      }
    }

    if (!jobRow) {
      throw new AppError(
        400,
        "DREAM_JOB_REQUIRED",
        "Pick a target job before starting the diagnostic quiz."
      );
    }

    const reqSkills = await db
      .select({
        slug: skills.slug,
        nameFr: skills.nameFr,
        nameEn: skills.nameEn,
        nameAr: skills.nameAr,
        requiredLevel: jobSkills.requiredLevel,
        weight: jobSkills.weight,
      })
      .from(jobSkills)
      .innerJoin(skills, eq(jobSkills.skillId, skills.id))
      .where(eq(jobSkills.jobId, jobRow.id))
      .orderBy(desc(jobSkills.weight))
      .limit(6);

    const jobTitle = pickLocalized(jobRow, "title", locale);
    const localizedSkills = reqSkills.map((s) => ({
      slug: s.slug,
      name: pickLocalized(s, "name", locale),
      requiredLevel: s.requiredLevel,
    }));

    const aiGenerated = await generateStructuredJson({
      system: [
        "You are an encouraging career advisor designing a fast onboarding self-diagnostic quiz for a university student.",
        "Do NOT ask trick exam trivia or advanced textbook questions.",
        "Ask realistic background/experience calibration questions ('Who are you & what have you built/used so far?') for each skill in the requested language.",
        "Return strict JSON matching the schema. One entry per skillSlug.",
      ].join(" "),
      prompt: JSON.stringify({
        locale,
        jobTitle,
        skills: localizedSkills,
      }),
      schema: geminiCalibrationSchema,
    });

    const aiBySlug = new Map(
      (aiGenerated?.questions ?? []).map((q) => [q.skillSlug, q])
    );

    const questions: DiagnosticQuestion[] = localizedSkills.map((skill, idx) => {
      const aiItem = aiBySlug.get(skill.slug);
      const options: DiagnosticOption[] = aiItem
        ? [
            { id: "idk", label: IDK_LABELS[locale], level: 0 },
            { id: "lvl1", label: aiItem.beginnerLabel, level: 1 },
            { id: "lvl3", label: aiItem.intermediateLabel, level: 3 },
            { id: "lvl4", label: aiItem.advancedLabel, level: 4 },
          ]
        : buildFallbackOptions(skill.name, locale);

      return {
        id: `diag-${idx + 1}-${skill.slug}`,
        skillSlug: skill.slug,
        skillName: skill.name,
        prompt: aiItem?.prompt ?? buildFallbackPrompt(skill.name, jobTitle, locale),
        options,
      };
    });

    return NextResponse.json({
      locale,
      job: { slug: jobRow.slug, title: jobTitle },
      poweredBy: aiGenerated ? "gemini" : "structured_fallback",
      questions,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Records self-diagnostic calibration levels (0 when "I don't know"), generates the student's roadmap,
 * and returns readiness %, ranked gaps, and recommended formations (freeCodeCamp + curated links).
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const { searchParams } = new URL(request.url);
    const locale = parseLocale(searchParams.get("locale") ?? user.preferredLocale);
    const body = submitDiagnosticSchema.parse(await request.json());

    const db = getDb();
    const allSkills = await db
      .select({ id: skills.id, slug: skills.slug })
      .from(skills);
    const skillIdBySlug = new Map(allSkills.map((s) => [s.slug, s.id]));

    let targetJobId: string | undefined;
    let targetFieldId: string | undefined;
    if (body.jobSlug) {
      const [job] = await db
        .select({ id: jobs.id, fieldId: jobs.fieldId })
        .from(jobs)
        .where(eq(jobs.slug, body.jobSlug))
        .limit(1);
      targetJobId = job?.id;
      targetFieldId = job?.fieldId;
    }

    const now = new Date();
    const academicYear = currentAcademicYear();

    await db.transaction(async (tx) => {
      for (const ans of body.answers) {
        const skillId = skillIdBySlug.get(ans.skillSlug);
        if (!skillId) continue;

        const level = Math.max(0, Math.min(5, ans.selectedLevel));
        const scorePct = level === 0 ? 0 : Math.min(95, level * 22);

        await tx
          .insert(userSkillScores)
          .values({
            userId: user.id,
            skillId,
            achievedLevel: level,
            scorePct,
            verificationStatus: "ai_assessed",
            lastAssessedAt: now,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: [userSkillScores.userId, userSkillScores.skillId],
            set: {
              achievedLevel: level,
              scorePct,
              verificationStatus: "ai_assessed",
              lastAssessedAt: now,
              updatedAt: now,
            },
          });

        await tx.insert(skillScoreHistory).values({
          userId: user.id,
          skillId,
          achievedLevel: level,
          scorePct,
          verificationStatus: "ai_assessed",
          academicYear,
          recordedAt: now,
        });
      }

      const [existingProfile] = await tx
        .select({ xp: studentProfiles.xp })
        .from(studentProfiles)
        .where(eq(studentProfiles.userId, user.id))
        .limit(1);

      await tx
        .insert(studentProfiles)
        .values({
          userId: user.id,
          ...(targetFieldId ? { fieldId: targetFieldId } : {}),
          ...(targetJobId ? { dreamJobId: targetJobId } : {}),
          ...(body.academicLevel ? { academicLevel: body.academicLevel } : {}),
          onboardingCompleted: true,
          xp: (existingProfile?.xp ?? 0) + 50,
          streakDays: 1,
          lastActivityAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: studentProfiles.userId,
          set: {
            ...(targetFieldId ? { fieldId: targetFieldId } : {}),
            ...(targetJobId ? { dreamJobId: targetJobId } : {}),
            ...(body.academicLevel ? { academicLevel: body.academicLevel } : {}),
            onboardingCompleted: true,
            xp: (existingProfile?.xp ?? 0) + 50,
            lastActivityAt: now,
            updatedAt: now,
          },
        });
    });

    await generateStudentRoadmap(user.id, locale);
    const [readiness, roadmapItems] = await Promise.all([
      computeStudentReadiness(user.id, locale),
      getStudentRoadmap(user.id, locale),
    ]);

    return NextResponse.json({
      locale,
      xpAwarded: 50,
      readiness,
      roadmapItems,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
