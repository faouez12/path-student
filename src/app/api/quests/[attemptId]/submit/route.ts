import { and, asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import {
  questAttempts,
  questTasks,
  quests,
  roadmapItems,
  skillScoreHistory,
  studentProfiles,
  taskSubmissions,
  userSkillScores,
} from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";
import { parseLocale } from "@/server/i18n/locale";
import { consumeQuestTimer, isQuestTimerValid } from "@/server/redis/quest-timer";
import { enforceRateLimit, RATE_LIMIT_RULES } from "@/server/redis/rate-limit";
import {
  gradeQuestTask,
  scorePctToSkillLevel,
} from "@/server/services/quest-grader";
import { computeIntegrityScore } from "@/server/services/integrity";
import { computeStudentReadiness } from "@/server/services/readiness";

const submitQuestSchema = z.object({
  answers: z
    .array(
      z.object({
        taskId: z.string().uuid(),
        response: z.union([z.string(), z.number()]),
      })
    )
    .min(1)
    .max(20),
  telemetry: z
    .object({
      tabSwitches: z.number().int().min(0).default(0),
      pasteCount: z.number().int().min(0).default(0),
      focusLossMs: z.number().int().min(0).default(0),
    })
    .optional(),
});

function getCurrentAcademicYear(): string {
  const now = new Date();
  const year = now.getUTCFullYear();
  const startYear = now.getUTCMonth() >= 8 ? year : year - 1;
  return `${startYear}-${startYear + 1}`;
}

function computeNextStreak(lastActivityAt: Date | null, currentStreak: number): number {
  if (!lastActivityAt) return 1;
  const now = new Date();
  const todayDay = Math.floor(now.getTime() / 86_400_000);
  const lastDay = Math.floor(lastActivityAt.getTime() / 86_400_000);
  const diff = todayDay - lastDay;
  if (diff <= 0) return Math.max(1, currentStreak);
  if (diff === 1) return currentStreak + 1;
  return 1;
}

/**
 * Grades a timed quest attempt, updates skill scores/XP/streak, and returns updated readiness.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ attemptId: string }> }
) {
  try {
    const { attemptId } = await context.params;
    const { user } = await requireRole(["student"], request.headers);
    await enforceRateLimit(`ai-grade:${user.id}`, RATE_LIMIT_RULES.AI_GRADING);

    const body = submitQuestSchema.parse(await request.json());
    const locale = parseLocale(
      new URL(request.url).searchParams.get("locale") ?? user.preferredLocale
    );
    const db = getDb();

    const [attempt] = await db
      .select()
      .from(questAttempts)
      .where(eq(questAttempts.id, attemptId))
      .limit(1);

    if (!attempt || attempt.userId !== user.id) {
      throw new AppError(404, "ATTEMPT_NOT_FOUND", "Quest attempt was not found");
    }

    if (attempt.status !== "in_progress") {
      throw new AppError(
        409,
        "ATTEMPT_ALREADY_CLOSED",
        `Attempt is already '${attempt.status}'`
      );
    }

    const timerValid = await isQuestTimerValid({
      attemptId: attempt.id,
      userId: user.id,
      dbExpiresAt: attempt.expiresAt,
    });

    if (!timerValid) {
      await db
        .update(questAttempts)
        .set({ status: "expired" })
        .where(eq(questAttempts.id, attempt.id));
      await consumeQuestTimer(attempt.id);
      throw new AppError(410, "QUEST_EXPIRED", "Quest timer expired before submission");
    }

    const [questRow] = await db
      .select()
      .from(quests)
      .where(eq(quests.id, attempt.questId))
      .limit(1);

    if (!questRow) {
      throw new AppError(404, "QUEST_NOT_FOUND", "Quest record missing");
    }

    const tasks = await db
      .select()
      .from(questTasks)
      .where(eq(questTasks.questId, questRow.id))
      .orderBy(asc(questTasks.sortOrder));

    const answerByTaskId = new Map(body.answers.map((a) => [a.taskId, a]));

    const gradedResults = await Promise.all(
      tasks.map((task) => gradeQuestTask(task, answerByTaskId.get(task.id)))
    );

    const totalScore = gradedResults.reduce((sum, r) => sum + r.score, 0);
    const maxScore = gradedResults.reduce((sum, r) => sum + r.maxScore, 0);
    const scorePct = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
    const achievedLevel = scorePctToSkillLevel(scorePct);
    const xpAwarded = Math.max(10, Math.round((scorePct / 100) * questRow.xpReward));
    const integrity = computeIntegrityScore(body.telemetry);
    const submittedAt = new Date();

    await db.transaction(async (tx) => {
      await tx.insert(taskSubmissions).values(
        gradedResults.map((res) => ({
          attemptId: attempt.id,
          taskId: res.taskId,
          answerPayload: {
            response: answerByTaskId.get(res.taskId)?.response ?? null,
          },
          score: res.score,
          aiFeedbackFr: res.feedbackFr,
          aiFeedbackEn: res.feedbackEn,
          aiFeedbackAr: res.feedbackAr,
        }))
      );

      await tx
        .update(questAttempts)
        .set({
          status: "submitted",
          totalScore,
          maxScore,
          xpAwarded,
          integrityScore: integrity.integrityScore,
          telemetry: integrity.telemetry,
          submittedAt,
        })
        .where(eq(questAttempts.id, attempt.id));

      const [existingScore] = await tx
        .select()
        .from(userSkillScores)
        .where(
          and(
            eq(userSkillScores.userId, user.id),
            eq(userSkillScores.skillId, questRow.skillId)
          )
        )
        .limit(1);

      const nextStatus =
        existingScore?.verificationStatus === "mentor_verified" &&
        achievedLevel <= existingScore.achievedLevel
          ? "mentor_verified"
          : "ai_assessed";

      const effectiveLevel = Math.max(
        achievedLevel,
        existingScore?.achievedLevel ?? 0
      );
      const effectivePct = Math.max(scorePct, existingScore?.scorePct ?? 0);

      await tx
        .insert(userSkillScores)
        .values({
          userId: user.id,
          skillId: questRow.skillId,
          achievedLevel: effectiveLevel,
          scorePct: effectivePct,
          verificationStatus: nextStatus,
          lastAssessedAt: submittedAt,
          updatedAt: submittedAt,
        })
        .onConflictDoUpdate({
          target: [userSkillScores.userId, userSkillScores.skillId],
          set: {
            achievedLevel: effectiveLevel,
            scorePct: effectivePct,
            verificationStatus: nextStatus,
            lastAssessedAt: submittedAt,
            updatedAt: submittedAt,
          },
        });

      await tx.insert(skillScoreHistory).values({
        userId: user.id,
        skillId: questRow.skillId,
        achievedLevel,
        scorePct,
        verificationStatus: "ai_assessed",
        academicYear: getCurrentAcademicYear(),
        recordedAt: submittedAt,
      });

      const [profile] = await tx
        .select()
        .from(studentProfiles)
        .where(eq(studentProfiles.userId, user.id))
        .limit(1);

      const nextStreak = computeNextStreak(
        profile?.lastActivityAt ?? null,
        profile?.streakDays ?? 0
      );

      await tx
        .insert(studentProfiles)
        .values({
          userId: user.id,
          xp: xpAwarded,
          streakDays: nextStreak,
          lastActivityAt: submittedAt,
        })
        .onConflictDoUpdate({
          target: studentProfiles.userId,
          set: {
            xp: (profile?.xp ?? 0) + xpAwarded,
            streakDays: nextStreak,
            lastActivityAt: submittedAt,
            updatedAt: submittedAt,
          },
        });

      // Mark any retest_pending roadmap items for this skill as completed
      await tx
        .update(roadmapItems)
        .set({
          status: "done",
          completedAt: submittedAt,
          updatedAt: submittedAt,
        })
        .where(
          and(
            eq(roadmapItems.userId, user.id),
            eq(roadmapItems.skillId, questRow.skillId),
            eq(roadmapItems.status, "retest_pending")
          )
        );
    });

    await consumeQuestTimer(attempt.id);
    const readiness = await computeStudentReadiness(user.id, locale);

    return NextResponse.json({
      attempt: {
        id: attempt.id,
        status: "submitted",
        totalScore,
        maxScore,
        scorePct,
        achievedLevel,
        verificationStatus: "ai_assessed",
        xpAwarded,
        integrityScore: integrity.integrityScore,
        integrityFlag: integrity.integrityFlag,
      },
      feedback: gradedResults.map((r) => ({
        taskId: r.taskId,
        score: r.score,
        maxScore: r.maxScore,
        feedback:
          locale === "ar"
            ? r.feedbackAr
            : locale === "en"
            ? r.feedbackEn
            : r.feedbackFr,
      })),
      readiness,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
