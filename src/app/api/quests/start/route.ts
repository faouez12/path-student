import { and, asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { questAttempts, questTasks, quests } from "@/server/db/schema";
import {
  AppError,
  handleApiError,
  PaymentRequiredError,
} from "@/server/http/errors";
import { parseLocale, pickLocalized } from "@/server/i18n/locale";
import { startQuestTimer } from "@/server/redis/quest-timer";
import { enforceRateLimit, RATE_LIMIT_RULES } from "@/server/redis/rate-limit";
import { getStudentEntitlements } from "@/server/services/entitlements";

const startQuestSchema = z.object({
  questSlug: z.string().trim().min(1),
});

function sanitizeTaskPayload(payload: Record<string, unknown>): Record<string, unknown> {
  const safe = { ...payload };
  delete safe.correctOption;
  delete safe.expectedNumber;
  return safe;
}

/**
 * Starts a timed quest attempt, enforcing Free plan retest limits and Redis timer lock.
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    await enforceRateLimit(`quest-start:${user.id}`, RATE_LIMIT_RULES.API_GENERAL);

    const body = startQuestSchema.parse(await request.json());
    const locale = parseLocale(
      new URL(request.url).searchParams.get("locale") ?? user.preferredLocale
    );
    const db = getDb();

    const [questRow] = await db
      .select()
      .from(quests)
      .where(and(eq(quests.slug, body.questSlug), eq(quests.isActive, true)))
      .limit(1);

    if (!questRow) {
      throw new AppError(
        404,
        "QUEST_NOT_FOUND",
        `Quest '${body.questSlug}' was not found`
      );
    }

    const [entitlements, previousSubmitted] = await Promise.all([
      getStudentEntitlements(user.id),
      db
        .select({ id: questAttempts.id })
        .from(questAttempts)
        .where(
          and(
            eq(questAttempts.userId, user.id),
            eq(questAttempts.questId, questRow.id),
            eq(questAttempts.status, "submitted")
          )
        ),
    ]);

    if (!entitlements.unlimitedRetests && previousSubmitted.length >= 1) {
      throw new PaymentRequiredError(
        "Free plan includes 1 assessment attempt per quest. Upgrade to Annual or Multi-year for unlimited retests.",
        {
          requiredFeature: "unlimitedRetests",
          currentPlan: entitlements.planTier,
        }
      );
    }

    const tasks = await db
      .select()
      .from(questTasks)
      .where(eq(questTasks.questId, questRow.id))
      .orderBy(asc(questTasks.sortOrder));

    if (tasks.length === 0) {
      throw new AppError(
        409,
        "QUEST_HAS_NO_TASKS",
        "This quest has no configured tasks yet"
      );
    }

    const totalSeconds = tasks.reduce((sum, t) => sum + t.timeLimitSeconds, 0);
    const maxScore = tasks.reduce((sum, t) => sum + t.maxScore, 0);
    const provisionalExpiresAt = new Date(Date.now() + totalSeconds * 1000);

    const [attempt] = await db
      .insert(questAttempts)
      .values({
        userId: user.id,
        questId: questRow.id,
        status: "in_progress",
        maxScore,
        expiresAt: provisionalExpiresAt,
      })
      .returning();

    const expiresAt = await startQuestTimer({
      attemptId: attempt.id,
      userId: user.id,
      questId: questRow.id,
      durationSeconds: totalSeconds,
    });

    return NextResponse.json(
      {
        attemptId: attempt.id,
        quest: {
          id: questRow.id,
          slug: questRow.slug,
          title: pickLocalized(questRow, "title", locale),
          xpReward: questRow.xpReward,
        },
        expiresAt: expiresAt.toISOString(),
        totalTimeSeconds: totalSeconds,
        maxScore,
        tasks: tasks.map((t) => ({
          id: t.id,
          taskType: t.taskType,
          prompt: pickLocalized(t, "prompt", locale),
          payload: sanitizeTaskPayload(t.payload),
          timeLimitSeconds: t.timeLimitSeconds,
          maxScore: t.maxScore,
          sortOrder: t.sortOrder,
        })),
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
