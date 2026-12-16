import { and, eq, ilike, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import {
  jobSkills,
  jobs,
  questAttempts,
  skills,
  studentProfiles,
  userSkillScores,
  users,
} from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";

/**
 * Allows companies to browse & filter candidates by readiness %, verified skills, and city.
 */
export async function GET(request: Request) {
  try {
    await requireRole(["company", "admin"], request.headers);
    const { searchParams } = new URL(request.url);
    const minReadiness = Number(searchParams.get("minReadiness") ?? 0);
    const city = searchParams.get("city")?.trim() || "";
    const skillFilter = searchParams.get("skill")?.trim() || "";
    const verifiedOnly = searchParams.get("verifiedOnly") === "true";

    const db = getDb();
    const profileQuery = await db
      .select({
        userId: users.id,
        name: users.name,
        city: studentProfiles.city,
        country: studentProfiles.country,
        academicLevel: studentProfiles.academicLevel,
        xp: studentProfiles.xp,
        dreamJobId: studentProfiles.dreamJobId,
        dreamJobTitle: jobs.titleEn,
      })
      .from(studentProfiles)
      .innerJoin(users, eq(studentProfiles.userId, users.id))
      .leftJoin(jobs, eq(studentProfiles.dreamJobId, jobs.id))
      .where(
        city
          ? and(eq(users.isActive, true), ilike(studentProfiles.city, `%${city}%`))
          : eq(users.isActive, true)
      );

    if (profileQuery.length === 0) {
      return NextResponse.json({ candidates: [] });
    }

    const userIds = profileQuery.map((p) => p.userId);
    const [scoreRows, attemptRows] = await Promise.all([
      db
        .select({
          userId: userSkillScores.userId,
          skillId: userSkillScores.skillId,
          slug: skills.slug,
          nameEn: skills.nameEn,
          achievedLevel: userSkillScores.achievedLevel,
          scorePct: userSkillScores.scorePct,
          verificationStatus: userSkillScores.verificationStatus,
        })
        .from(userSkillScores)
        .innerJoin(skills, eq(userSkillScores.skillId, skills.id))
        .where(inArray(userSkillScores.userId, userIds)),
      db
        .select({
          userId: questAttempts.userId,
          integrityScore: questAttempts.integrityScore,
        })
        .from(questAttempts)
        .where(
          and(
            inArray(questAttempts.userId, userIds),
            eq(questAttempts.status, "submitted")
          )
        ),
    ]);

    const integrityByUser = new Map<string, number[]>();
    for (const row of attemptRows) {
      const arr = integrityByUser.get(row.userId) ?? [];
      arr.push(row.integrityScore);
      integrityByUser.set(row.userId, arr);
    }

    const scoresByUser = new Map<string, typeof scoreRows>();
    for (const row of scoreRows) {
      const list = scoresByUser.get(row.userId) ?? [];
      list.push(row);
      scoresByUser.set(row.userId, list);
    }

    const jobIds = Array.from(
      new Set(
        profileQuery
          .map((p) => p.dreamJobId)
          .filter((id): id is string => Boolean(id))
      )
    );
    const jobReqRows =
      jobIds.length > 0
        ? await db
            .select()
            .from(jobSkills)
            .where(inArray(jobSkills.jobId, jobIds))
        : [];
    const reqsByJobId = new Map<string, typeof jobReqRows>();
    for (const r of jobReqRows) {
      const list = reqsByJobId.get(r.jobId) ?? [];
      list.push(r);
      reqsByJobId.set(r.jobId, list);
    }

    const candidates = profileQuery
      .map((student) => {
        const stuScores = scoresByUser.get(student.userId) ?? [];
        const scoreMap = new Map(stuScores.map((s) => [s.skillId, s.achievedLevel]));

        let readinessPct = 0;
        if (student.dreamJobId) {
          const reqs = reqsByJobId.get(student.dreamJobId) ?? [];
          let num = 0;
          let den = 0;
          for (const req of reqs) {
            num += Math.min(scoreMap.get(req.skillId) ?? 0, req.requiredLevel) * req.weight;
            den += req.requiredLevel * req.weight;
          }
          readinessPct = den > 0 ? Math.round((num / den) * 100) : 0;
        }

        const intScores = integrityByUser.get(student.userId) ?? [];
        const avgIntegrityScore =
          intScores.length > 0
            ? Math.round(
                intScores.reduce((sum, val) => sum + val, 0) / intScores.length
              )
            : null;

        return {
          userId: student.userId,
          name: student.name,
          city: student.city,
          country: student.country,
          academicLevel: student.academicLevel,
          dreamJobTitle: student.dreamJobTitle,
          readinessPct,
          avgIntegrityScore,
          xp: student.xp,
          skills: stuScores.map((s) => ({
            slug: s.slug,
            name: s.nameEn,
            achievedLevel: s.achievedLevel,
            verificationStatus: s.verificationStatus,
          })),
        };
      })
      .filter((c) => {
        if (c.readinessPct < minReadiness) return false;
        if (skillFilter) {
          const matched = c.skills.find((s) => s.slug === skillFilter);
          if (!matched) return false;
          if (verifiedOnly && matched.verificationStatus !== "mentor_verified") {
            return false;
          }
        } else if (verifiedOnly) {
          if (!c.skills.some((s) => s.verificationStatus === "mentor_verified")) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => b.readinessPct - a.readinessPct);

    return NextResponse.json({ candidates });
  } catch (error) {
    return handleApiError(error);
  }
}
