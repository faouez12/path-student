import { and, asc, eq, type SQL } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getOptionalAuth } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { fields, questAttempts, quests, skills } from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";
import { parseLocale, pickLocalized } from "@/server/i18n/locale";

/**
 * Lists active quests (filterable by field or skill), including student attempt stats if signed in.
 */
export async function GET(request: Request) {
  try {
    const auth = await getOptionalAuth(request.headers);
    const { searchParams } = new URL(request.url);
    const locale = parseLocale(
      searchParams.get("locale") ?? auth?.user.preferredLocale
    );
    const fieldSlug = searchParams.get("field")?.trim() || "";
    const skillSlug = searchParams.get("skill")?.trim() || "";

    const db = getDb();
    const conditions: SQL[] = [eq(quests.isActive, true)];
    if (fieldSlug) {
      conditions.push(eq(fields.slug, fieldSlug));
    }
    if (skillSlug) {
      conditions.push(eq(skills.slug, skillSlug));
    }

    const rows = await db
      .select({
        id: quests.id,
        slug: quests.slug,
        titleFr: quests.titleFr,
        titleEn: quests.titleEn,
        titleAr: quests.titleAr,
        targetLevel: quests.targetLevel,
        xpReward: quests.xpReward,
        estimatedMinutes: quests.estimatedMinutes,
        isDemo: quests.isDemo,
        fieldSlug: fields.slug,
        skillSlug: skills.slug,
        skillNameFr: skills.nameFr,
        skillNameEn: skills.nameEn,
        skillNameAr: skills.nameAr,
      })
      .from(quests)
      .innerJoin(fields, eq(quests.fieldId, fields.id))
      .innerJoin(skills, eq(quests.skillId, skills.id))
      .where(and(...conditions))
      .orderBy(asc(quests.targetLevel));

    const attemptsByQuestId = new Map<
      string,
      { attemptsCount: number; bestScore: number }
    >();
    if (auth) {
      const attempts = await db
        .select({
          questId: questAttempts.questId,
          status: questAttempts.status,
          totalScore: questAttempts.totalScore,
        })
        .from(questAttempts)
        .where(eq(questAttempts.userId, auth.user.id));

      for (const a of attempts) {
        if (a.status !== "submitted") continue;
        const prev = attemptsByQuestId.get(a.questId);
        attemptsByQuestId.set(a.questId, {
          attemptsCount: (prev?.attemptsCount ?? 0) + 1,
          bestScore: Math.max(prev?.bestScore ?? 0, a.totalScore),
        });
      }
    }

    return NextResponse.json({
      locale,
      quests: rows.map((row) => {
        const stats = attemptsByQuestId.get(row.id);
        return {
          id: row.id,
          slug: row.slug,
          title: pickLocalized(row, "title", locale),
          fieldSlug: row.fieldSlug,
          skill: {
            slug: row.skillSlug,
            name: pickLocalized(
              {
                nameFr: row.skillNameFr,
                nameEn: row.skillNameEn,
                nameAr: row.skillNameAr,
              },
              "name",
              locale
            ),
          },
          targetLevel: row.targetLevel,
          xpReward: row.xpReward,
          estimatedMinutes: row.estimatedMinutes,
          isDemo: row.isDemo,
          attemptsCount: stats?.attemptsCount ?? 0,
          bestScore: stats?.bestScore ?? null,
        };
      }),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
