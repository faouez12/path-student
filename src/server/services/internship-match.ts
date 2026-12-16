import { eq } from "drizzle-orm";
import { getDb } from "@/server/db";
import { internshipSkills, userSkillScores } from "@/server/db/schema";

/**
 * Computes weighted skill match percentage (0..100) between a student and an internship.
 */
export async function computeInternshipMatchPct(
  studentUserId: string,
  internshipId: string
): Promise<number> {
  const db = getDb();

  const [reqs, studentScores] = await Promise.all([
    db
      .select({
        skillId: internshipSkills.skillId,
        requiredLevel: internshipSkills.requiredLevel,
        weight: internshipSkills.weight,
      })
      .from(internshipSkills)
      .where(eq(internshipSkills.internshipId, internshipId)),
    db
      .select({
        skillId: userSkillScores.skillId,
        achievedLevel: userSkillScores.achievedLevel,
      })
      .from(userSkillScores)
      .where(eq(userSkillScores.userId, studentUserId)),
  ]);

  return calculateMatchFromRows(reqs, studentScores);
}

/**
 * Pure calculation helper for batch-scoring internships without N+1 queries.
 */
export function calculateMatchFromRows(
  reqs: Array<{ skillId: string; requiredLevel: number; weight: number }>,
  studentScores: Array<{ skillId: string; achievedLevel: number }>
): number {
  if (reqs.length === 0) return 100;

  const levelBySkillId = new Map(
    studentScores.map((s) => [s.skillId, s.achievedLevel])
  );

  let numerator = 0;
  let denominator = 0;

  for (const req of reqs) {
    const achieved = levelBySkillId.get(req.skillId) ?? 0;
    numerator += Math.min(achieved, req.requiredLevel) * req.weight;
    denominator += req.requiredLevel * req.weight;
  }

  return denominator > 0 ? Math.round((numerator / denominator) * 100) : 0;
}
