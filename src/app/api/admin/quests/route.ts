import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { fields, questTasks, quests, skills } from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";

const upsertQuestSchema = z.object({
  fieldSlug: z.string().trim().min(1),
  skillSlug: z.string().trim().min(1),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  titleFr: z.string().trim().min(2),
  titleEn: z.string().trim().min(2),
  titleAr: z.string().trim().min(2),
  targetLevel: z.number().int().min(1).max(5).default(2),
  xpReward: z.number().int().min(10).max(500).default(50),
  estimatedMinutes: z.number().int().min(1).max(60).default(10),
  isDemo: z.boolean().default(false),
  tasks: z
    .array(
      z.object({
        taskType: z.enum([
          "mcq",
          "code_debug",
          "case_study",
          "spreadsheet",
          "short_answer",
          "language",
        ]),
        promptFr: z.string().min(5),
        promptEn: z.string().min(5),
        promptAr: z.string().min(5),
        payload: z.record(z.string(), z.unknown()),
        rubric: z.record(z.string(), z.unknown()),
        timeLimitSeconds: z.number().int().min(20).max(900).default(120),
        maxScore: z.number().int().min(1).max(100).default(20),
      })
    )
    .min(1),
});

/**
 * Lists quests in the question bank for Admin management.
 */
export async function GET(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const db = getDb();
    const rows = await db.select().from(quests).orderBy(asc(quests.slug));
    return NextResponse.json({ quests: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Creates or updates a quest and its practical tasks in the question bank.
 */
export async function POST(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const body = upsertQuestSchema.parse(await request.json());
    const db = getDb();

    const [[fieldRow], [skillRow]] = await Promise.all([
      db.select({ id: fields.id }).from(fields).where(eq(fields.slug, body.fieldSlug)).limit(1),
      db.select({ id: skills.id }).from(skills).where(eq(skills.slug, body.skillSlug)).limit(1),
    ]);

    if (!fieldRow) {
      throw new AppError(404, "FIELD_NOT_FOUND", `Field '${body.fieldSlug}' not found`);
    }
    if (!skillRow) {
      throw new AppError(404, "SKILL_NOT_FOUND", `Skill '${body.skillSlug}' not found`);
    }

    const questRow = await db.transaction(async (tx) => {
      const [savedQuest] = await tx
        .insert(quests)
        .values({
          fieldId: fieldRow.id,
          skillId: skillRow.id,
          slug: body.slug,
          titleFr: body.titleFr,
          titleEn: body.titleEn,
          titleAr: body.titleAr,
          targetLevel: body.targetLevel,
          xpReward: body.xpReward,
          estimatedMinutes: body.estimatedMinutes,
          isDemo: body.isDemo,
        })
        .onConflictDoUpdate({
          target: quests.slug,
          set: {
            fieldId: fieldRow.id,
            skillId: skillRow.id,
            titleFr: body.titleFr,
            titleEn: body.titleEn,
            titleAr: body.titleAr,
            targetLevel: body.targetLevel,
            xpReward: body.xpReward,
            estimatedMinutes: body.estimatedMinutes,
            isDemo: body.isDemo,
            updatedAt: new Date(),
          },
        })
        .returning();

      await tx.delete(questTasks).where(eq(questTasks.questId, savedQuest.id));
      await tx.insert(questTasks).values(
        body.tasks.map((t, idx) => ({
          questId: savedQuest.id,
          taskType: t.taskType,
          promptFr: t.promptFr,
          promptEn: t.promptEn,
          promptAr: t.promptAr,
          payload: t.payload,
          rubric: t.rubric,
          timeLimitSeconds: t.timeLimitSeconds,
          maxScore: t.maxScore,
          sortOrder: idx + 1,
        }))
      );

      return savedQuest;
    });

    return NextResponse.json({ quest: questRow }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
