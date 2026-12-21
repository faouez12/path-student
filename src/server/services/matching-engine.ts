import { and, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/server/db";
import {
  companyProfiles,
  internships,
  internshipSkills,
  mentorReviews,
  opportunityRecommendations,
  questAttempts,
  roadmapItems,
  skills,
  studentProfiles,
  userSkillScores,
  users,
} from "@/server/db/schema";
import type { MatchBreakdown } from "@/server/db/schema/marketplace";
import { createUserNotification } from "./notifications";

export type MatchWeights = {
  technicalSkills: number;
  portfolioProjects: number;
  education: number;
  experience: number;
  softSkills: number;
  locationAvailability: number;
};

export const DEFAULT_MATCH_WEIGHTS: MatchWeights = {
  technicalSkills: 0.3,
  portfolioProjects: 0.2,
  education: 0.15,
  experience: 0.15,
  softSkills: 0.1,
  locationAvailability: 0.1,
};

export const MATCH_NOTIFY_THRESHOLD = 60;

export type StudentMatchProfile = {
  userId: string;
  city: string | null;
  governorate?: string | null;
  country: string;
  academicLevel: string;
  fieldId: string | null;
  xp: number;
  hasPublicPortfolio: boolean;
  approvedProjectsCount: number;
  submittedQuestsCount: number;
  completedCoursesCount: number;
  experiencesCount?: number;
  formationsCount?: number;
  languagesCount?: number;
  preferredContractTypes?: string[];
  workModePreference?: string;
  skillScores: Array<{
    skillId: string;
    slug: string;
    nameEn: string;
    category: "technical" | "tool" | "language" | "soft";
    achievedLevel: number;
    verificationStatus: "ai_assessed" | "mentor_verified";
  }>;
};

export type OpportunityMatchTarget = {
  id: string;
  title: string;
  companyName: string;
  fieldId: string;
  category: string;
  city: string;
  workMode: "onsite" | "hybrid" | "remote";
  externalUrl: string | null;
  requiredSkills: Array<{
    skillId: string;
    slug: string;
    nameEn: string;
    category: "technical" | "tool" | "language" | "soft";
    requiredLevel: number;
    weight: number;
  }>;
};

export type ComputedMatchResult = {
  overallScore: number;
  breakdown: MatchBreakdown;
  matchingSkills: string[];
  missingSkills: string[];
  reasons: string[];
  concerns: string[];
};

const ACADEMIC_RANK: Record<string, number> = {
  bac: 1,
  l1: 2,
  l2: 3,
  l3: 4,
  eng_1: 4,
  master_1: 5,
  eng_2: 5,
  master_2: 6,
  eng_3: 6,
  graduate: 7,
};

/**
 * Pure transparent 6-factor scoring function (zero protected personal attributes).
 */
export function computeSixFactorMatch(
  student: StudentMatchProfile,
  opportunity: OpportunityMatchTarget,
  weights: MatchWeights = DEFAULT_MATCH_WEIGHTS
): ComputedMatchResult {
  const scoreBySkillId = new Map(student.skillScores.map((s) => [s.skillId, s]));
  const matchingSkills: string[] = [];
  const missingSkills: string[] = [];
  const reasons: string[] = [];
  const concerns: string[] = [];

  // 1. Technical & Tool Skills (30%)
  const techReqs = opportunity.requiredSkills.filter(
    (r) => r.category === "technical" || r.category === "tool"
  );
  let techScore = 70;
  if (techReqs.length > 0) {
    let num = 0;
    let den = 0;
    for (const req of techReqs) {
      const stu = scoreBySkillId.get(req.skillId);
      const rawLevel = stu?.achievedLevel ?? 0;
      const evidenceBonus = stu?.verificationStatus === "mentor_verified" ? 0.15 : 0;
      const effectiveLevel = Math.min(req.requiredLevel, rawLevel + evidenceBonus);
      num += effectiveLevel * req.weight;
      den += req.requiredLevel * req.weight;

      if (rawLevel >= req.requiredLevel) {
        matchingSkills.push(req.nameEn);
      } else if (rawLevel >= Math.max(1, req.requiredLevel - 1)) {
        matchingSkills.push(`${req.nameEn} (L${rawLevel}/${req.requiredLevel})`);
      } else {
        missingSkills.push(req.nameEn);
      }
    }
    techScore = den > 0 ? Math.round((num / den) * 100) : 0;
  }

  // 2. Portfolio & Projects (20%)
  const portfolioRaw =
    Math.min(60, student.approvedProjectsCount * 35) +
    (student.hasPublicPortfolio ? 25 : 0) +
    Math.min(15, student.completedCoursesCount * 5);
  const portfolioScore = Math.min(100, portfolioRaw);

  // 3. Education & Domain Fit (15%)
  const eduRank = ACADEMIC_RANK[student.academicLevel] ?? 3;
  const domainMatches = Boolean(
    student.fieldId && student.fieldId === opportunity.fieldId
  );
  const isEntryTrack =
    opportunity.category === "internship" ||
    opportunity.category === "pfe" ||
    opportunity.category === "apprenticeship";
  let educationScore = domainMatches ? 65 : 35;
  if (isEntryTrack && eduRank >= 3) {
    educationScore += 35;
  } else if (!isEntryTrack && eduRank >= 4) {
    educationScore += 35;
  } else if (eduRank >= 2) {
    educationScore += 20;
  }
  educationScore = Math.min(100, educationScore);

  // 4. Experience / Practical Proof (15%)
  const experienceScore = Math.min(
    100,
    student.submittedQuestsCount * 30 +
      (student.experiencesCount ?? 0) * 25 +
      (student.formationsCount ?? 0) * 10 +
      student.completedCoursesCount * 15 +
      Math.min(25, Math.floor(student.xp / 20))
  );

  // 5. Soft Skills & Languages (10%)
  const softStudent = student.skillScores.filter(
    (s) => s.category === "soft" || s.category === "language"
  );
  const baseSoftScore =
    softStudent.length > 0
      ? Math.min(
          100,
          Math.round(
            (softStudent.reduce((sum, s) => sum + s.achievedLevel, 0) /
              (softStudent.length * 4)) *
              100
          )
        )
      : 40;
  const softScore = Math.min(
    100,
    baseSoftScore + Math.min(30, (student.languagesCount ?? 0) * 12)
  );

  // 6. Location, Contract & Remote Availability (10%)
  const preferredLocation = student.governorate || student.city;
  let locationScore = 45;
  if (opportunity.workMode === "remote") {
    locationScore = 100;
  } else if (
    preferredLocation &&
    opportunity.city.toLowerCase().includes(preferredLocation.toLowerCase())
  ) {
    locationScore = 100;
  } else if (
    opportunity.city.toLowerCase().includes("tunisia") ||
    opportunity.city.toLowerCase().includes("tunis")
  ) {
    locationScore = 75;
  }
  if (
    student.workModePreference &&
    student.workModePreference !== "any" &&
    student.workModePreference === opportunity.workMode
  ) {
    locationScore = Math.min(100, locationScore + 10);
  }
  if (
    student.preferredContractTypes &&
    student.preferredContractTypes.includes(opportunity.category)
  ) {
    locationScore = Math.min(100, locationScore + 10);
  }

  const totalWeight =
    weights.technicalSkills +
    weights.portfolioProjects +
    weights.education +
    weights.experience +
    weights.softSkills +
    weights.locationAvailability;

  const normalized = (v: number, w: number) =>
    totalWeight > 0 ? v * (w / totalWeight) : 0;

  const overallScore = Math.round(
    normalized(techScore, weights.technicalSkills) +
      normalized(portfolioScore, weights.portfolioProjects) +
      normalized(educationScore, weights.education) +
      normalized(experienceScore, weights.experience) +
      normalized(softScore, weights.softSkills) +
      normalized(locationScore, weights.locationAvailability)
  );

  // Human-readable explanations & concerns
  if (techScore >= 70 && matchingSkills.length > 0) {
    reasons.push(`Strong skill overlap (${matchingSkills.slice(0, 3).join(", ")}).`);
  }
  if (domainMatches) {
    reasons.push("Matches your selected career domain.");
  }
  if (opportunity.workMode === "remote") {
    reasons.push("Remote-friendly — accessible from Tunisia.");
  }
  if (student.approvedProjectsCount > 0) {
    reasons.push(`${student.approvedProjectsCount} mentor-verified project(s) boost credibility.`);
  }

  if (missingSkills.length > 0) {
    concerns.push(`Missing or developing: ${missingSkills.slice(0, 3).join(", ")}.`);
  }
  if (student.approvedProjectsCount === 0) {
    concerns.push("Add a mentor-verified project to strengthen portfolio weight (20%).");
  }
  if (locationScore < 70) {
    concerns.push(`Location mismatch (${opportunity.city}).`);
  }

  return {
    overallScore,
    breakdown: {
      technicalSkills: techScore,
      portfolioProjects: portfolioScore,
      education: educationScore,
      experience: experienceScore,
      softSkills: softScore,
      locationAvailability: locationScore,
    },
    matchingSkills,
    missingSkills,
    reasons,
    concerns,
  };
}

/**
 * Scores a newly collected opportunity against eligible active student profiles,
 * stores `opportunity_recommendations`, and notifies strong matches (>= 60%) without auto-applying.
 */
export async function matchAndNotifyForOpportunity(
  internshipId: string,
  notifyThreshold = MATCH_NOTIFY_THRESHOLD
): Promise<{ matchedCount: number; notifiedCount: number }> {
  const db = getDb();

  const [offerRow] = await db
    .select({
      id: internships.id,
      title: internships.title,
      fieldId: internships.fieldId,
      category: internships.category,
      city: internships.city,
      workMode: internships.workMode,
      externalUrl: internships.externalUrl,
      externalCompanyName: internships.externalCompanyName,
      companyName: companyProfiles.companyName,
    })
    .from(internships)
    .innerJoin(companyProfiles, eq(internships.companyId, companyProfiles.id))
    .where(and(eq(internships.id, internshipId), eq(internships.isActive, true)))
    .limit(1);

  if (!offerRow) {
    return { matchedCount: 0, notifiedCount: 0 };
  }

  const reqRows = await db
    .select({
      skillId: skills.id,
      slug: skills.slug,
      nameEn: skills.nameEn,
      category: skills.category,
      requiredLevel: internshipSkills.requiredLevel,
      weight: internshipSkills.weight,
    })
    .from(internshipSkills)
    .innerJoin(skills, eq(internshipSkills.skillId, skills.id))
    .where(eq(internshipSkills.internshipId, offerRow.id));

  const studentRows = await db
    .select({
      userId: studentProfiles.userId,
      city: studentProfiles.city,
      governorate: studentProfiles.governorate,
      country: studentProfiles.country,
      academicLevel: studentProfiles.academicLevel,
      fieldId: studentProfiles.fieldId,
      xp: studentProfiles.xp,
      publicSlug: studentProfiles.publicSlug,
      experiences: studentProfiles.experiences,
      formations: studentProfiles.formations,
      languages: studentProfiles.languages,
      preferredContractTypes: studentProfiles.preferredContractTypes,
      workModePreference: studentProfiles.workModePreference,
    })
    .from(studentProfiles)
    .innerJoin(users, eq(studentProfiles.userId, users.id))
    .where(and(eq(users.isActive, true), eq(users.role, "student")));

  if (studentRows.length === 0) {
    return { matchedCount: 0, notifiedCount: 0 };
  }

  const userIds = studentRows.map((s) => s.userId);
  const [scoreRows, approvedProjectRows, questRows, doneCourseRows] =
    await Promise.all([
      db
        .select({
          userId: userSkillScores.userId,
          skillId: skills.id,
          slug: skills.slug,
          nameEn: skills.nameEn,
          category: skills.category,
          achievedLevel: userSkillScores.achievedLevel,
          verificationStatus: userSkillScores.verificationStatus,
        })
        .from(userSkillScores)
        .innerJoin(skills, eq(userSkillScores.skillId, skills.id))
        .where(inArray(userSkillScores.userId, userIds)),
      db
        .select({ userId: mentorReviews.studentUserId })
        .from(mentorReviews)
        .where(
          and(
            inArray(mentorReviews.studentUserId, userIds),
            eq(mentorReviews.status, "approved")
          )
        ),
      db
        .select({ userId: questAttempts.userId })
        .from(questAttempts)
        .where(
          and(
            inArray(questAttempts.userId, userIds),
            eq(questAttempts.status, "submitted")
          )
        ),
      db
        .select({ userId: roadmapItems.userId })
        .from(roadmapItems)
        .where(
          and(
            inArray(roadmapItems.userId, userIds),
            eq(roadmapItems.status, "done")
          )
        ),
    ]);

  const scoresByUser = new Map<string, typeof scoreRows>();
  for (const r of scoreRows) {
    const arr = scoresByUser.get(r.userId) ?? [];
    arr.push(r);
    scoresByUser.set(r.userId, arr);
  }

  const countByUser = (rows: Array<{ userId: string }>) => {
    const map = new Map<string, number>();
    for (const r of rows) {
      map.set(r.userId, (map.get(r.userId) ?? 0) + 1);
    }
    return map;
  };

  const approvedCounts = countByUser(approvedProjectRows);
  const questCounts = countByUser(questRows);
  const courseCounts = countByUser(doneCourseRows);

  const target: OpportunityMatchTarget = {
    id: offerRow.id,
    title: offerRow.title,
    companyName: offerRow.externalCompanyName || offerRow.companyName,
    fieldId: offerRow.fieldId,
    category: offerRow.category,
    city: offerRow.city,
    workMode: offerRow.workMode,
    externalUrl: offerRow.externalUrl,
    requiredSkills: reqRows,
  };

  let matchedCount = 0;
  let notifiedCount = 0;
  const now = new Date();

  for (const stu of studentRows) {
    const result = computeSixFactorMatch(
      {
        userId: stu.userId,
        city: stu.city,
        governorate: stu.governorate,
        country: stu.country,
        academicLevel: stu.academicLevel,
        fieldId: stu.fieldId,
        xp: stu.xp,
        hasPublicPortfolio: Boolean(stu.publicSlug),
        approvedProjectsCount: approvedCounts.get(stu.userId) ?? 0,
        submittedQuestsCount: questCounts.get(stu.userId) ?? 0,
        completedCoursesCount: courseCounts.get(stu.userId) ?? 0,
        experiencesCount: stu.experiences?.length ?? 0,
        formationsCount: stu.formations?.length ?? 0,
        languagesCount: stu.languages?.length ?? 0,
        preferredContractTypes: stu.preferredContractTypes ?? [],
        workModePreference: stu.workModePreference ?? "any",
        skillScores: scoresByUser.get(stu.userId) ?? [],
      },
      target
    );

    const [existingRec] = await db
      .select({
        id: opportunityRecommendations.id,
        notifiedAt: opportunityRecommendations.notifiedAt,
      })
      .from(opportunityRecommendations)
      .where(
        and(
          eq(opportunityRecommendations.userId, stu.userId),
          eq(opportunityRecommendations.internshipId, offerRow.id)
        )
      )
      .limit(1);

    const shouldNotify =
      result.overallScore >= notifyThreshold && !existingRec?.notifiedAt;

    await db
      .insert(opportunityRecommendations)
      .values({
        userId: stu.userId,
        internshipId: offerRow.id,
        overallScore: result.overallScore,
        breakdown: result.breakdown,
        matchingSkills: result.matchingSkills,
        missingSkills: result.missingSkills,
        reasons: result.reasons,
        concerns: result.concerns,
        notifiedAt: shouldNotify ? now : existingRec?.notifiedAt ?? null,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [
          opportunityRecommendations.userId,
          opportunityRecommendations.internshipId,
        ],
        set: {
          overallScore: result.overallScore,
          breakdown: result.breakdown,
          matchingSkills: result.matchingSkills,
          missingSkills: result.missingSkills,
          reasons: result.reasons,
          concerns: result.concerns,
          ...(shouldNotify ? { notifiedAt: now } : {}),
          updatedAt: now,
        },
      });

    matchedCount += 1;

    if (shouldNotify) {
      await createUserNotification({
        userId: stu.userId,
        type: "opportunity_match",
        title: `New ${result.overallScore}% match: ${offerRow.title}`,
        body: `${target.companyName} (${offerRow.city}) matches your profile. ${result.reasons[0] ?? ""}`.trim(),
        actionUrl: offerRow.externalUrl || "/internships",
      });
      notifiedCount += 1;
    }
  }

  return { matchedCount, notifiedCount };
}

/**
 * Recomputes 6-factor AI recommendations across all active opportunities for a single student.
 * Triggered whenever the student updates their Portfolio, imports a CV, or requests a refresh.
 */
export async function recomputeMatchesForStudent(
  userId: string
): Promise<{ matchedCount: number; topScore: number }> {
  const db = getDb();

  const [
    [stu],
    scoreRows,
    approvedProjectRows,
    questRows,
    doneCourseRows,
    offerRows,
  ] = await Promise.all([
    db
      .select()
      .from(studentProfiles)
      .where(eq(studentProfiles.userId, userId))
      .limit(1),
    db
      .select({
        skillId: userSkillScores.skillId,
        achievedLevel: userSkillScores.achievedLevel,
        verificationStatus: userSkillScores.verificationStatus,
        slug: skills.slug,
        nameEn: skills.nameEn,
        category: skills.category,
      })
      .from(userSkillScores)
      .innerJoin(skills, eq(userSkillScores.skillId, skills.id))
      .where(eq(userSkillScores.userId, userId)),
    db
      .select({ id: mentorReviews.id })
      .from(mentorReviews)
      .where(
        and(
          eq(mentorReviews.studentUserId, userId),
          eq(mentorReviews.status, "approved")
        )
      ),
    db
      .select({ id: questAttempts.id })
      .from(questAttempts)
      .where(
        and(
          eq(questAttempts.userId, userId),
          eq(questAttempts.status, "submitted")
        )
      ),
    db
      .select({ id: roadmapItems.id })
      .from(roadmapItems)
      .where(
        and(
          eq(roadmapItems.userId, userId),
          eq(roadmapItems.status, "done")
        )
      ),
    db
      .select({
        id: internships.id,
        title: internships.title,
        fieldId: internships.fieldId,
        category: internships.category,
        city: internships.city,
        workMode: internships.workMode,
        externalUrl: internships.externalUrl,
        externalCompanyName: internships.externalCompanyName,
        companyName: companyProfiles.companyName,
      })
      .from(internships)
      .innerJoin(companyProfiles, eq(internships.companyId, companyProfiles.id))
      .where(eq(internships.isActive, true)),
  ]);

  if (offerRows.length === 0) {
    return { matchedCount: 0, topScore: 0 };
  }

  const offerIds = offerRows.map((o) => o.id);
  const reqRows = await db
    .select({
      internshipId: internshipSkills.internshipId,
      skillId: internshipSkills.skillId,
      requiredLevel: internshipSkills.requiredLevel,
      weight: internshipSkills.weight,
      slug: skills.slug,
      nameEn: skills.nameEn,
      category: skills.category,
    })
    .from(internshipSkills)
    .innerJoin(skills, eq(internshipSkills.skillId, skills.id))
    .where(inArray(internshipSkills.internshipId, offerIds));

  const reqsByOffer = new Map<string, typeof reqRows>();
  for (const r of reqRows) {
    const list = reqsByOffer.get(r.internshipId) ?? [];
    list.push(r);
    reqsByOffer.set(r.internshipId, list);
  }

  const studentMatchProfile: StudentMatchProfile = {
    userId,
    city: stu?.city ?? null,
    governorate: stu?.governorate ?? null,
    country: stu?.country ?? "TN",
    academicLevel: stu?.academicLevel ?? "l2",
    fieldId: stu?.fieldId ?? null,
    xp: stu?.xp ?? 0,
    hasPublicPortfolio: Boolean(stu?.publicSlug),
    approvedProjectsCount: approvedProjectRows.length,
    submittedQuestsCount: questRows.length,
    completedCoursesCount: doneCourseRows.length,
    experiencesCount: stu?.experiences?.length ?? 0,
    formationsCount: stu?.formations?.length ?? 0,
    languagesCount: stu?.languages?.length ?? 0,
    preferredContractTypes: stu?.preferredContractTypes ?? [],
    workModePreference: stu?.workModePreference ?? "any",
    skillScores: scoreRows,
  };

  const now = new Date();
  let topScore = 0;

  for (const offer of offerRows) {
    const result = computeSixFactorMatch(studentMatchProfile, {
      id: offer.id,
      title: offer.title,
      companyName: offer.externalCompanyName || offer.companyName,
      fieldId: offer.fieldId,
      category: offer.category,
      city: offer.city,
      workMode: offer.workMode,
      externalUrl: offer.externalUrl,
      requiredSkills: reqsByOffer.get(offer.id) ?? [],
    });
    if (result.overallScore > topScore) topScore = result.overallScore;

    await db
      .insert(opportunityRecommendations)
      .values({
        userId,
        internshipId: offer.id,
        overallScore: result.overallScore,
        breakdown: result.breakdown,
        matchingSkills: result.matchingSkills,
        missingSkills: result.missingSkills,
        reasons: result.reasons,
        concerns: result.concerns,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [
          opportunityRecommendations.userId,
          opportunityRecommendations.internshipId,
        ],
        set: {
          overallScore: result.overallScore,
          breakdown: result.breakdown,
          matchingSkills: result.matchingSkills,
          missingSkills: result.missingSkills,
          reasons: result.reasons,
          concerns: result.concerns,
          updatedAt: now,
        },
      });
  }

  return { matchedCount: offerRows.length, topScore };
}

/**
 * Returns ranked AI recommendations for a student with transparent score breakdowns.
 */
export async function getStudentRecommendations(userId: string, limit = 25) {
  const db = getDb();
  return db
    .select({
      id: opportunityRecommendations.id,
      overallScore: opportunityRecommendations.overallScore,
      breakdown: opportunityRecommendations.breakdown,
      matchingSkills: opportunityRecommendations.matchingSkills,
      missingSkills: opportunityRecommendations.missingSkills,
      reasons: opportunityRecommendations.reasons,
      concerns: opportunityRecommendations.concerns,
      updatedAt: opportunityRecommendations.updatedAt,
      internshipId: internships.id,
      title: internships.title,
      city: internships.city,
      workMode: internships.workMode,
      category: internships.category,
      externalUrl: internships.externalUrl,
      companyName: internships.externalCompanyName,
      fallbackCompanyName: companyProfiles.companyName,
    })
    .from(opportunityRecommendations)
    .innerJoin(internships, eq(opportunityRecommendations.internshipId, internships.id))
    .innerJoin(companyProfiles, eq(internships.companyId, companyProfiles.id))
    .where(
      and(
        eq(opportunityRecommendations.userId, userId),
        eq(internships.isActive, true)
      )
    )
    .orderBy(desc(opportunityRecommendations.overallScore))
    .limit(limit);
}
