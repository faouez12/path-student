import { randomUUID } from "node:crypto";
import { and, asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/server/db";
import { fields, questTasks, quests } from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";
import { getClientIp } from "@/server/http/request";
import { parseLocale, pickLocalized } from "@/server/i18n/locale";
import { getRedis } from "@/server/redis";
import { enforceRateLimit, RATE_LIMIT_RULES } from "@/server/redis/rate-limit";

const submitDemoSchema = z.object({
  questSlug: z.string().min(1),
  locale: z.enum(["fr", "ar", "en"]).optional(),
  answers: z
    .array(
      z.object({
        taskId: z.string().uuid(),
        response: z.union([z.string(), z.number()]),
      })
    )
    .min(1)
    .max(10),
});

function sanitizeTaskPayload(payload: Record<string, unknown>): Record<string, unknown> {
  const safePayload = { ...payload };
  delete safePayload.correctOption;
  delete safePayload.expectedNumber;
  return safePayload;
}

function scoreDemoTask(
  task: {
    taskType: string;
    maxScore: number;
    rubric: Record<string, unknown>;
  },
  rawResponse: string | number
): { score: number; passed: boolean } {
  const maxScore = task.maxScore;

  if (task.taskType === "mcq" || task.taskType === "case_study") {
    const expected = String(task.rubric.correctOption ?? "").trim().toLowerCase();
    const given = String(rawResponse).trim().toLowerCase();
    const passed = expected.length > 0 && given === expected;
    return { score: passed ? maxScore : 0, passed };
  }

  if (task.taskType === "spreadsheet") {
    const expectedNum = Number(task.rubric.expectedNumber);
    const givenNum = Number(String(rawResponse).replace(",", ".").trim());
    const passed =
      Number.isFinite(expectedNum) &&
      Number.isFinite(givenNum) &&
      Math.abs(givenNum - expectedNum) <= 0.01;
    return { score: passed ? maxScore : 0, passed };
  }

  // Deterministic preview rubric for open text / code debug / language demo tasks
  const text = String(rawResponse).trim().toLowerCase();
  if (text.length < 10) {
    return { score: 0, passed: false };
  }

  const expectedConcepts = Array.isArray(task.rubric.expectedConcepts)
    ? (task.rubric.expectedConcepts as string[])
    : [];

  if (expectedConcepts.length > 0) {
    const hits = expectedConcepts.filter((concept) =>
      concept
        .toLowerCase()
        .split(/\s+|\//)
        .some((token) => token.length > 2 && text.includes(token))
    ).length;
    const ratio = Math.min(1, hits / Math.max(1, Math.min(2, expectedConcepts.length)));
    const score = Math.round(maxScore * Math.max(0.3, ratio));
    return { score, passed: score >= Math.ceil(maxScore * 0.6) };
  }

  // Language / communication preview check: meaningful multi-word sentence
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const score = wordCount >= 12 ? maxScore : Math.round(maxScore * 0.6);
  return { score, passed: wordCount >= 8 };
}

/**
 * Serves a 5-question interactive demo quest for visitors without login.
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const fieldSlug = searchParams.get("field")?.trim() || "it";
    const locale = parseLocale(searchParams.get("locale"));

    const db = getDb();
    const [questRow] = await db
      .select({
        id: quests.id,
        slug: quests.slug,
        titleFr: quests.titleFr,
        titleEn: quests.titleEn,
        titleAr: quests.titleAr,
        estimatedMinutes: quests.estimatedMinutes,
        xpReward: quests.xpReward,
        fieldSlug: fields.slug,
      })
      .from(quests)
      .innerJoin(fields, eq(quests.fieldId, fields.id))
      .where(
        and(
          eq(quests.isDemo, true),
          eq(quests.isActive, true),
          eq(fields.slug, fieldSlug)
        )
      )
      .limit(1);

    if (!questRow) {
      throw new AppError(
        404,
        "DEMO_QUEST_NOT_FOUND",
        `No demo quest found for field '${fieldSlug}'`
      );
    }

    const tasks = await db
      .select({
        id: questTasks.id,
        taskType: questTasks.taskType,
        promptFr: questTasks.promptFr,
        promptEn: questTasks.promptEn,
        promptAr: questTasks.promptAr,
        payload: questTasks.payload,
        timeLimitSeconds: questTasks.timeLimitSeconds,
        maxScore: questTasks.maxScore,
        sortOrder: questTasks.sortOrder,
      })
      .from(questTasks)
      .where(eq(questTasks.questId, questRow.id))
      .orderBy(asc(questTasks.sortOrder));

    return NextResponse.json({
      locale,
      quest: {
        id: questRow.id,
        slug: questRow.slug,
        fieldSlug: questRow.fieldSlug,
        title: pickLocalized(questRow, "title", locale),
        estimatedMinutes: questRow.estimatedMinutes,
        xpReward: questRow.xpReward,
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
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Evaluates a visitor's 5-question demo quest and caches a preview token in Redis.
 */
export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    await enforceRateLimit(`demo:${ip}`, RATE_LIMIT_RULES.DEMO_QUEST);

    const body = submitDemoSchema.parse(await request.json());
    const db = getDb();

    const [questRow] = await db
      .select({
        id: quests.id,
        slug: quests.slug,
        fieldId: quests.fieldId,
      })
      .from(quests)
      .where(and(eq(quests.slug, body.questSlug), eq(quests.isDemo, true)))
      .limit(1);

    if (!questRow) {
      throw new AppError(404, "DEMO_QUEST_NOT_FOUND", "Demo quest not found");
    }

    const tasks = await db
      .select({
        id: questTasks.id,
        taskType: questTasks.taskType,
        rubric: questTasks.rubric,
        maxScore: questTasks.maxScore,
      })
      .from(questTasks)
      .where(eq(questTasks.questId, questRow.id));

    const answerByTaskId = new Map(
      body.answers.map((a) => [a.taskId, a.response])
    );

    let totalScore = 0;
    let maxScore = 0;
    const breakdown = tasks.map((task) => {
      maxScore += task.maxScore;
      const response = answerByTaskId.get(task.id);
      if (response === undefined) {
        return { taskId: task.id, score: 0, maxScore: task.maxScore, passed: false };
      }
      const result = scoreDemoTask(task, response);
      totalScore += result.score;
      return {
        taskId: task.id,
        score: result.score,
        maxScore: task.maxScore,
        passed: result.passed,
      };
    });

    const readinessEstimatePct =
      maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

    const previewToken = randomUUID();
    const redis = getRedis();
    if (redis.status === "wait") {
      await redis.connect();
    }
    await redis.set(
      `demo:preview:${previewToken}`,
      JSON.stringify({
        questSlug: questRow.slug,
        totalScore,
        maxScore,
        readinessEstimatePct,
        createdAt: new Date().toISOString(),
      }),
      "EX",
      3600
    );

    return NextResponse.json({
      previewToken,
      questSlug: questRow.slug,
      totalScore,
      maxScore,
      readinessEstimatePct,
      breakdown,
      signUpRequiredForFullReport: true,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
