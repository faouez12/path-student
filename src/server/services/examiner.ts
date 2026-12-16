import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import { generateStructuredJson } from "@/server/ai/provider";
import { getDb } from "@/server/db";
import {
  examinerSessions,
  examinerTurns,
  jobs,
  skillScoreHistory,
  skills,
  studentProfiles,
  userSkillScores,
} from "@/server/db/schema";
import {
  AppError,
  PaymentRequiredError,
} from "@/server/http/errors";
import { pickLocalized, type SupportedLocale } from "@/server/i18n/locale";
import { getStudentEntitlements } from "@/server/services/entitlements";
import { scorePctToSkillLevel } from "@/server/services/quest-grader";

const turnEvalSchema = z.object({
  scorePct: z.number().int().min(0).max(100),
  feedback: z.string().min(5),
  followUpQuestion: z.string().min(10).nullable(),
});

const openingPromptSchema = z.object({
  examinerPrompt: z.string().min(15),
});

function buildFallbackOpening(params: {
  mode: "skill_exam" | "mock_interview";
  topicName: string;
  locale: SupportedLocale;
  targetLevel: number;
}): string {
  if (params.mode === "mock_interview") {
    if (params.locale === "fr") {
      return `Bonjour ! Je suis votre recruteur IA pour le poste "${params.topicName}". Décrivez un projet ou cas pratique récent où vous avez résolu un problème concret, les décisions prises et l'impact mesuré.`;
    }
    if (params.locale === "ar") {
      return `مرحباً! أنا المقابِل الذكي لوظيفة "${params.topicName}". اشرح مشروعاً أو حالة عملية حديثة حللت فيها مشكلة ملموسة، وما القرارات التي اتخذتها والنتيجة المحققة.`;
    }
    return `Welcome! I am your AI interviewer for "${params.topicName}". Walk me through a recent project or practical case where you solved a real problem, the trade-offs you made, and the measurable outcome.`;
  }

  if (params.locale === "fr") {
    return `Évaluation pratique (${params.topicName} — Niveau ${params.targetLevel}/5) : Un client ou responsable signale une erreur critique en production ou dans son rapport. Expliquez étape par étape comment vous diagnostiquez la cause racine et validez votre correction.`;
  }
  if (params.locale === "ar") {
    return `اختبار عملي (${params.topicName} — المستوى ${params.targetLevel}/5): أبلغ العميل عن خطأ حرج يؤثر على العمل. اشرح خطوة بخطوة كيف تحدد السبب الجذري وتتحقق من صحة الحل.`;
  }
  return `Practical Exam (${params.topicName} — Level ${params.targetLevel}/5): A stakeholder reports a critical failure blocking delivery. Walk me through step-by-step how you isolate the root cause and verify your fix.`;
}

function evaluateTurnDeterministically(params: {
  answer: string;
  turnNumber: number;
  maxTurns: number;
  locale: SupportedLocale;
}): { scorePct: number; feedback: string; followUpQuestion: string | null } {
  const words = params.answer.trim().split(/\s+/).filter(Boolean);
  const hasConcreteDetail =
    /\b(because|parce|car|car il|test|verify|vérifi|measure|mesur|root|cause|api|excel|sql|margin|marge|git|ratio|latency|cash|step|étape)\b/i.test(
      params.answer
    );

  let scorePct = 35;
  if (words.length >= 25 && hasConcreteDetail) scorePct = 88;
  else if (words.length >= 15 && hasConcreteDetail) scorePct = 76;
  else if (words.length >= 12) scorePct = 62;
  else if (words.length < 5) scorePct = 15;

  const feedback =
    params.locale === "fr"
      ? scorePct >= 75
        ? "Réponse structurée avec des détails pratiques concrets."
        : "Réponse trop générale — précisez vos métriques, outils ou vérifications."
      : params.locale === "ar"
      ? scorePct >= 75
        ? "إجابة منظمة وتحتوي على تفاصيل عملية واضحة."
        : "الإجابة عامة جداً — أضف خطوات التحقق والأدوات المحددة."
      : scorePct >= 75
      ? "Well-structured answer with concrete practical reasoning."
      : "Too high-level — specify the exact checks, tools, or metrics you would use.";

  if (params.turnNumber >= params.maxTurns) {
    return { scorePct, feedback, followUpQuestion: null };
  }

  const snippet = words.slice(0, 6).join(" ");
  const followUpQuestion =
    params.locale === "fr"
      ? `Suite à votre réponse ("${snippet}...") : quel cas limite ou risque imprévu pourrait faire échouer cette approche, et comment le prévenir ?`
      : params.locale === "ar"
      ? `بناءً على إجابتك ("${snippet}...")، ما الحالة الحرجة أو الخطر غير المتوقع الذي قد يفسد هذا الحل وكيف تمنعه؟`
      : `Following up on your answer ("${snippet}..."): what edge case or hidden failure mode could break this approach, and how would you prevent it?`;

  return { scorePct, feedback, followUpQuestion };
}

/**
 * Starts a Coursera-style adaptive AI Examiner or Mock Interview session.
 */
export async function startExaminerSession(params: {
  userId: string;
  mode: "skill_exam" | "mock_interview";
  skillSlug?: string;
  jobSlug?: string;
  targetLevel?: number;
  locale: SupportedLocale;
}) {
  const db = getDb();
  const entitlements = await getStudentEntitlements(params.userId);

  if (
    params.mode === "mock_interview" &&
    entitlements.planTier === "free" &&
    !entitlements.activePacks.includes("mock_interview")
  ) {
    throw new PaymentRequiredError(
      "Mock Interview mode requires the Mock Interview pack, Annual, or Multi-Year plan.",
      { requiredFeature: "mock_interview", currentPlan: entitlements.planTier }
    );
  }

  let skillId: string | null = null;
  let jobId: string | null = null;
  let topicName = "General Readiness";

  if (params.skillSlug) {
    const [skillRow] = await db
      .select()
      .from(skills)
      .where(eq(skills.slug, params.skillSlug))
      .limit(1);
    if (!skillRow) {
      throw new AppError(404, "SKILL_NOT_FOUND", `Skill '${params.skillSlug}' not found`);
    }
    skillId = skillRow.id;
    topicName = pickLocalized(skillRow, "name", params.locale);
  }

  if (params.jobSlug) {
    const [jobRow] = await db
      .select()
      .from(jobs)
      .where(eq(jobs.slug, params.jobSlug))
      .limit(1);
    if (!jobRow) {
      throw new AppError(404, "JOB_NOT_FOUND", `Job '${params.jobSlug}' not found`);
    }
    jobId = jobRow.id;
    if (!params.skillSlug) {
      topicName = pickLocalized(jobRow, "title", params.locale);
    }
  }

  const targetLevel = params.targetLevel ?? 3;
  const maxTurns = 3;

  const aiOpening = await generateStructuredJson({
    system:
      "You are a senior Coursera-style AI Examiner in Tunisia. Ask 1 realistic, concise practical opening question in the requested locale.",
    prompt: JSON.stringify({
      mode: params.mode,
      topicName,
      targetLevel,
      locale: params.locale,
    }),
    schema: openingPromptSchema,
  });

  const examinerPrompt =
    aiOpening?.examinerPrompt ??
    buildFallbackOpening({
      mode: params.mode,
      topicName,
      locale: params.locale,
      targetLevel,
    });

  const [session] = await db
    .insert(examinerSessions)
    .values({
      userId: params.userId,
      skillId,
      jobId,
      mode: params.mode,
      locale: params.locale,
      targetLevel,
      status: "in_progress",
      turnCount: 1,
      maxTurns,
    })
    .returning();

  await db.insert(examinerTurns).values({
    sessionId: session.id,
    turnNumber: 1,
    examinerPrompt,
  });

  return {
    sessionId: session.id,
    mode: session.mode,
    turnNumber: 1,
    maxTurns,
    examinerPrompt,
  };
}

/**
 * Evaluates a student's examiner turn and generates an adaptive follow-up probe if turns remain.
 */
export async function submitExaminerTurn(params: {
  sessionId: string;
  userId: string;
  answer: string;
}) {
  const db = getDb();

  const [session] = await db
    .select()
    .from(examinerSessions)
    .where(eq(examinerSessions.id, params.sessionId))
    .limit(1);

  if (!session || session.userId !== params.userId) {
    throw new AppError(404, "SESSION_NOT_FOUND", "Examiner session not found");
  }
  if (session.status !== "in_progress") {
    throw new AppError(409, "SESSION_COMPLETED", "Examiner session is already completed");
  }

  const turns = await db
    .select()
    .from(examinerTurns)
    .where(eq(examinerTurns.sessionId, session.id))
    .orderBy(asc(examinerTurns.turnNumber));

  const currentTurn = turns.find((t) => t.turnNumber === session.turnCount);
  if (!currentTurn) {
    throw new AppError(500, "EXAMINER_STATE_ERROR", "Current turn missing");
  }

  const isLastTurn = session.turnCount >= session.maxTurns;

  const aiEval = await generateStructuredJson({
    system:
      "You are an adaptive AI Examiner. Score the student answer (0..100), give concise feedback in their locale, and if followUpNeeded is true, ask a sharp follow-up probe testing deep understanding (not generic trivia).",
    prompt: JSON.stringify({
      locale: session.locale,
      mode: session.mode,
      questionAsked: currentTurn.examinerPrompt,
      studentAnswer: params.answer,
      followUpNeeded: !isLastTurn,
    }),
    schema: turnEvalSchema,
  });

  const evaluated =
    aiEval ??
    evaluateTurnDeterministically({
      answer: params.answer,
      turnNumber: session.turnCount,
      maxTurns: session.maxTurns,
      locale: session.locale,
    });

  await db
    .update(examinerTurns)
    .set({
      studentAnswer: params.answer,
      turnScorePct: evaluated.scorePct,
      feedback: evaluated.feedback,
    })
    .where(eq(examinerTurns.id, currentTurn.id));

  let nextTurn: { turnNumber: number; examinerPrompt: string } | null = null;
  if (!isLastTurn) {
    const nextNumber = session.turnCount + 1;
    const nextPrompt =
      evaluated.followUpQuestion ??
      evaluateTurnDeterministically({
        answer: params.answer,
        turnNumber: session.turnCount,
        maxTurns: session.maxTurns,
        locale: session.locale,
      }).followUpQuestion!;

    await db.insert(examinerTurns).values({
      sessionId: session.id,
      turnNumber: nextNumber,
      examinerPrompt: nextPrompt,
    });

    await db
      .update(examinerSessions)
      .set({ turnCount: nextNumber })
      .where(eq(examinerSessions.id, session.id));

    nextTurn = { turnNumber: nextNumber, examinerPrompt: nextPrompt };
  }

  return {
    turnNumber: currentTurn.turnNumber,
    turnScorePct: evaluated.scorePct,
    feedback: evaluated.feedback,
    nextTurn,
    readyToFinish: nextTurn === null,
  };
}

/**
 * Finalizes an AI Examiner session, updates skill scores if linked to a skill, and awards XP.
 */
export async function finishExaminerSession(params: {
  sessionId: string;
  userId: string;
}) {
  const db = getDb();

  const [session] = await db
    .select()
    .from(examinerSessions)
    .where(eq(examinerSessions.id, params.sessionId))
    .limit(1);

  if (!session || session.userId !== params.userId) {
    throw new AppError(404, "SESSION_NOT_FOUND", "Examiner session not found");
  }
  if (session.status === "completed") {
    return { session };
  }

  const turns = await db
    .select()
    .from(examinerTurns)
    .where(eq(examinerTurns.sessionId, session.id))
    .orderBy(asc(examinerTurns.turnNumber));

  const answeredTurns = turns.filter((t) => t.turnScorePct !== null);
  if (answeredTurns.length === 0) {
    throw new AppError(
      400,
      "NO_ANSWERS_SUBMITTED",
      "Answer at least one examiner question before finishing"
    );
  }

  const finalScorePct = Math.round(
    answeredTurns.reduce((sum, t) => sum + (t.turnScorePct ?? 0), 0) /
      answeredTurns.length
  );
  const achievedLevel = scorePctToSkillLevel(finalScorePct);
  const now = new Date();
  const academicYear = `${now.getUTCMonth() >= 8 ? now.getUTCFullYear() : now.getUTCFullYear() - 1}-${now.getUTCMonth() >= 8 ? now.getUTCFullYear() + 1 : now.getUTCFullYear()}`;
  const summaryFeedback =
    finalScorePct >= 70
      ? "Strong practical reasoning under adaptive follow-up probing."
      : "Solid start; review concrete trade-offs and edge cases before retesting.";

  const updatedSession = await db.transaction(async (tx) => {
    const [closed] = await tx
      .update(examinerSessions)
      .set({
        status: "completed",
        finalScorePct,
        achievedLevel,
        summaryFeedback,
        completedAt: now,
      })
      .where(eq(examinerSessions.id, session.id))
      .returning();

    if (session.skillId) {
      const [existing] = await tx
        .select()
        .from(userSkillScores)
        .where(
          and(
            eq(userSkillScores.userId, params.userId),
            eq(userSkillScores.skillId, session.skillId)
          )
        )
        .limit(1);

      const nextLevel = Math.max(achievedLevel, existing?.achievedLevel ?? 0);
      const nextPct = Math.max(finalScorePct, existing?.scorePct ?? 0);
      const nextStatus =
        existing?.verificationStatus === "mentor_verified" &&
        achievedLevel <= existing.achievedLevel
          ? "mentor_verified"
          : "ai_assessed";

      await tx
        .insert(userSkillScores)
        .values({
          userId: params.userId,
          skillId: session.skillId,
          achievedLevel: nextLevel,
          scorePct: nextPct,
          verificationStatus: nextStatus,
          lastAssessedAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [userSkillScores.userId, userSkillScores.skillId],
          set: {
            achievedLevel: nextLevel,
            scorePct: nextPct,
            verificationStatus: nextStatus,
            lastAssessedAt: now,
            updatedAt: now,
          },
        });

      await tx.insert(skillScoreHistory).values({
        userId: params.userId,
        skillId: session.skillId,
        achievedLevel,
        scorePct: finalScorePct,
        verificationStatus: "ai_assessed",
        academicYear,
        recordedAt: now,
      });
    }

    const [profile] = await tx
      .select()
      .from(studentProfiles)
      .where(eq(studentProfiles.userId, params.userId))
      .limit(1);

    if (profile) {
      await tx
        .update(studentProfiles)
        .set({
          xp: profile.xp + 40,
          lastActivityAt: now,
          updatedAt: now,
        })
        .where(eq(studentProfiles.userId, params.userId));
    }

    return closed;
  });

  return {
    session: updatedSession,
    turns: answeredTurns.map((t) => ({
      turnNumber: t.turnNumber,
      scorePct: t.turnScorePct,
      feedback: t.feedback,
    })),
  };
}
