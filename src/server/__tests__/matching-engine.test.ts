import "dotenv/config";
import { and, eq, inArray } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { closeDb, getDb } from "@/server/db";
import {
  companyProfiles,
  fields,
  internships,
  internshipSkills,
  notifications,
  opportunityRecommendations,
  skills,
  studentProfiles,
  userSkillScores,
  users,
} from "@/server/db/schema";
import {
  computeSixFactorMatch,
  DEFAULT_MATCH_WEIGHTS,
  getStudentRecommendations,
  matchAndNotifyForOpportunity,
  type OpportunityMatchTarget,
  type StudentMatchProfile,
} from "@/server/services/matching-engine";

describe("Transparent 6-Factor Matching Engine", () => {
  const strongUserId = "vitest-match-strong-user";
  const weakUserId = "vitest-match-weak-user";
  const createdUserIds = [strongUserId, weakUserId];
  let createdInternshipId: string | null = null;

  afterAll(async () => {
    const db = getDb();
    await db
      .delete(opportunityRecommendations)
      .where(inArray(opportunityRecommendations.userId, createdUserIds));
    await db
      .delete(notifications)
      .where(inArray(notifications.userId, createdUserIds));
    await db
      .delete(userSkillScores)
      .where(inArray(userSkillScores.userId, createdUserIds));
    await db
      .delete(studentProfiles)
      .where(inArray(studentProfiles.userId, createdUserIds));
    await db.delete(users).where(inArray(users.id, createdUserIds));

    if (createdInternshipId) {
      await db
        .delete(internshipSkills)
        .where(eq(internshipSkills.internshipId, createdInternshipId));
      await db
        .delete(internships)
        .where(eq(internships.id, createdInternshipId));
    }
    await closeDb();
  });

  it("computes weighted 6-factor score, evidence bonus, and human-readable explanations", () => {
    const opportunity: OpportunityMatchTarget = {
      id: "opp-1",
      title: "Frontend React Intern",
      companyName: "Acme Remote",
      fieldId: "field-it",
      category: "internship",
      city: "Remote",
      workMode: "remote",
      externalUrl: "https://example.com/jobs/1",
      requiredSkills: [
        {
          skillId: "s-react",
          slug: "react",
          nameEn: "React",
          category: "technical",
          requiredLevel: 3,
          weight: 2,
        },
        {
          skillId: "s-ts",
          slug: "typescript",
          nameEn: "TypeScript",
          category: "technical",
          requiredLevel: 3,
          weight: 1,
        },
      ],
    };

    const strongStudent: StudentMatchProfile = {
      userId: "stu-strong",
      city: "Tunis",
      country: "TN",
      academicLevel: "l3",
      fieldId: "field-it",
      xp: 400,
      hasPublicPortfolio: true,
      approvedProjectsCount: 2,
      submittedQuestsCount: 2,
      completedCoursesCount: 3,
      skillScores: [
        {
          skillId: "s-react",
          slug: "react",
          nameEn: "React",
          category: "technical",
          achievedLevel: 3,
          verificationStatus: "mentor_verified",
        },
        {
          skillId: "s-ts",
          slug: "typescript",
          nameEn: "TypeScript",
          category: "technical",
          achievedLevel: 2,
          verificationStatus: "ai_assessed",
        },
        {
          skillId: "s-comm",
          slug: "communication",
          nameEn: "Communication",
          category: "soft",
          achievedLevel: 4,
          verificationStatus: "ai_assessed",
        },
      ],
    };

    const result = computeSixFactorMatch(strongStudent, opportunity);
    expect(result.overallScore).toBeGreaterThanOrEqual(80);
    expect(result.breakdown.technicalSkills).toBeGreaterThanOrEqual(80);
    expect(result.breakdown.portfolioProjects).toBe(100);
    expect(result.breakdown.education).toBe(100);
    expect(result.breakdown.locationAvailability).toBe(100);
    expect(result.matchingSkills).toContain("React");
    expect(result.matchingSkills.some((s) => s.startsWith("TypeScript"))).toBe(true);
    expect(result.missingSkills).toHaveLength(0);
    expect(result.reasons.length).toBeGreaterThanOrEqual(3);

    // Mentor-verified bonus boosts partial skill scores compared to ai_assessed
    const partialVerified = computeSixFactorMatch(
      {
        ...strongStudent,
        skillScores: [
          {
            skillId: "s-react",
            slug: "react",
            nameEn: "React",
            category: "technical",
            achievedLevel: 2,
            verificationStatus: "mentor_verified",
          },
        ],
      },
      opportunity
    );
    const partialAiOnly = computeSixFactorMatch(
      {
        ...strongStudent,
        skillScores: [
          {
            skillId: "s-react",
            slug: "react",
            nameEn: "React",
            category: "technical",
            achievedLevel: 2,
            verificationStatus: "ai_assessed",
          },
        ],
      },
      opportunity
    );
    expect(partialVerified.breakdown.technicalSkills).toBeGreaterThan(
      partialAiOnly.breakdown.technicalSkills
    );

    // Custom unnormalized weights still produce a valid 0..100 score
    const normalized = computeSixFactorMatch(strongStudent, opportunity, {
      ...DEFAULT_MATCH_WEIGHTS,
      technicalSkills: 3,
      portfolioProjects: 2,
      education: 1.5,
      experience: 1.5,
      softSkills: 1,
      locationAvailability: 1,
    });
    expect(normalized.overallScore).toBe(result.overallScore);
  });

  it("persists recommendations and sends idempotent notifications only for strong matches", async () => {
    const db = getDb();

    const [itField] = await db
      .select({ id: fields.id })
      .from(fields)
      .where(eq(fields.slug, "it"))
      .limit(1);
    const [otherField] = await db
      .select({ id: fields.id })
      .from(fields)
      .where(eq(fields.slug, "economics"))
      .limit(1);
    const [company] = await db
      .select({ id: companyProfiles.id })
      .from(companyProfiles)
      .limit(1);
    const [techSkill] = await db
      .select({ id: skills.id })
      .from(skills)
      .where(eq(skills.category, "technical"))
      .limit(1);

    expect(itField).toBeDefined();
    expect(otherField).toBeDefined();
    expect(company).toBeDefined();
    expect(techSkill).toBeDefined();

    // Create two synthetic test users (strong match & weak match)
    await db
      .insert(users)
      .values([
        {
          id: strongUserId,
          name: "Strong Match Student",
          email: "vitest-strong@pathstudent.local",
          role: "student",
          preferredLocale: "en",
          isActive: true,
        },
        {
          id: weakUserId,
          name: "Weak Match Student",
          email: "vitest-weak@pathstudent.local",
          role: "student",
          preferredLocale: "en",
          isActive: true,
        },
      ])
      .onConflictDoNothing({ target: users.id });

    await db
      .insert(studentProfiles)
      .values([
        {
          userId: strongUserId,
          fieldId: itField!.id,
          academicLevel: "l3",
          city: "Tunis",
          country: "TN",
          xp: 500,
          publicSlug: "vitest-strong-match-slug",
        },
        {
          userId: weakUserId,
          fieldId: otherField!.id,
          academicLevel: "bac",
          city: "Sfax",
          country: "TN",
          xp: 0,
          publicSlug: null,
        },
      ])
      .onConflictDoNothing({ target: studentProfiles.userId });

    await db
      .insert(userSkillScores)
      .values({
        userId: strongUserId,
        skillId: techSkill!.id,
        achievedLevel: 3,
        verificationStatus: "mentor_verified",
      })
      .onConflictDoNothing();

    // Create a temporary remote internship requiring that technical skill
    const [opp] = await db
      .insert(internships)
      .values({
        companyId: company!.id,
        fieldId: itField!.id,
        category: "internship",
        title: "Vitest Remote Tech Internship",
        description: "Temporary test opportunity for 6-factor matching verification.",
        city: "Remote / Worldwide",
        workMode: "remote",
        durationMonths: 4,
        isPaid: true,
        minReadinessPct: 50,
        isActive: true,
      })
      .returning({ id: internships.id });
    createdInternshipId = opp!.id;

    await db.insert(internshipSkills).values({
      internshipId: opp!.id,
      skillId: techSkill!.id,
      requiredLevel: 3,
      weight: 2,
    });

    // Run 1: strong student gets >= 60 & 1 notification; weak student gets < 60 & 0 notifications
    const run1 = await matchAndNotifyForOpportunity(opp!.id);
    expect(run1.matchedCount).toBeGreaterThanOrEqual(2);

    const strongRecs = await getStudentRecommendations(strongUserId, 10);
    const strongRec = strongRecs.find((r) => r.internshipId === opp!.id);
    expect(strongRec).toBeDefined();
    expect(strongRec!.overallScore).toBeGreaterThanOrEqual(60);

    const weakRecs = await getStudentRecommendations(weakUserId, 10);
    const weakRec = weakRecs.find((r) => r.internshipId === opp!.id);
    expect(weakRec).toBeDefined();
    expect(weakRec!.overallScore).toBeLessThan(60);

    const strongNotifs = await db
      .select()
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, strongUserId),
          eq(notifications.type, "opportunity_match")
        )
      );
    expect(strongNotifs).toHaveLength(1);

    const weakNotifs = await db
      .select()
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, weakUserId),
          eq(notifications.type, "opportunity_match")
        )
      );
    expect(weakNotifs).toHaveLength(0);

    // Run 2: idempotent — no duplicate notifications emitted
    const run2 = await matchAndNotifyForOpportunity(opp!.id);
    expect(run2.notifiedCount).toBe(0);
  });
});
