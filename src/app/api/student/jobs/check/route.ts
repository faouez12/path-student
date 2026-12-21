import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getRoadmapHrefForSkill } from "@/features/roadmaps/skill-links";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { skills, userSkillScores } from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";
import { extractCatalogSkillsFromText } from "@/server/services/skill-extractor";

const checkSchema = z.object({
  text: z.string().trim().min(20).max(8000),
});

/**
 * "Check Any Job" analyzer: lets students paste any job post from Facebook, LinkedIn, or WhatsApp
 * to see instant compatibility against their real profile + roadmap links for missing skills.
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const body = checkSchema.parse(await request.json());
    const db = getDb();

    const [extracted, scoreRows] = await Promise.all([
      extractCatalogSkillsFromText(body.text, 12),
      db
        .select({
          skillId: userSkillScores.skillId,
          achievedLevel: userSkillScores.achievedLevel,
          slug: skills.slug,
          nameEn: skills.nameEn,
        })
        .from(userSkillScores)
        .innerJoin(skills, eq(userSkillScores.skillId, skills.id))
        .where(eq(userSkillScores.userId, user.id)),
    ]);

    const studentById = new Map(scoreRows.map((s) => [s.skillId, s]));
    const matchingSkills: string[] = [];
    const missingSkills: Array<{ name: string; roadmapHref: string }> = [];

    for (const sk of extracted.mappedSkills) {
      const score = studentById.get(sk.skillId);
      if (score && score.achievedLevel >= 1) {
        matchingSkills.push(sk.nameEn);
      } else {
        missingSkills.push({
          name: sk.nameEn,
          roadmapHref: getRoadmapHrefForSkill(sk.nameEn),
        });
      }
    }

    const total = extracted.mappedSkills.length;
    const matchScorePct =
      total === 0 ? 50 : Math.round((matchingSkills.length / total) * 100);

    return NextResponse.json({
      detectedFieldSlug: extracted.suggestedFieldSlug,
      matchScorePct,
      matchingSkills,
      missingSkills,
      totalExtracted: total,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
