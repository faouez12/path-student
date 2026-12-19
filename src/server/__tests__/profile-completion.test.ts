import { describe, expect, it } from "vitest";
import {
  computeStudentProfileCompletion,
  TUNISIA_GOVERNORATES,
} from "@/server/services/profile-completion";
import {
  computeSixFactorMatch,
  type OpportunityMatchTarget,
  type StudentMatchProfile,
} from "@/server/services/matching-engine";

describe("ANETI-aligned profile completion & matching boost", () => {
  it("lists all 24 Tunisian governorates and computes 0% -> 100% completion", () => {
    expect(TUNISIA_GOVERNORATES).toHaveLength(24);
    expect(TUNISIA_GOVERNORATES).toContain("Tunis");
    expect(TUNISIA_GOVERNORATES).toContain("Sfax");
    expect(TUNISIA_GOVERNORATES).toContain("Sousse");

    const empty = computeStudentProfileCompletion({
      skillsCount: 0,
      verifiedProjectsCount: 0,
    });
    expect(empty.completionPct).toBe(0);
    expect(empty.missingSections).toHaveLength(5);

    const full = computeStudentProfileCompletion({
      governorate: "Tunis",
      university: "INSAT",
      diplomaTitle: "Ingénieur en Informatique",
      dreamJobId: "job-1",
      preferredContractTypes: ["pfe", "sivp"],
      languages: [{ code: "fr", level: "fluent" }],
      formations: [{ title: "React", provider: "freeCodeCamp" }],
      experiences: [{ role: "Web Intern", company: "Acme" }],
      githubUrl: "https://github.com/student",
      skillsCount: 3,
      verifiedProjectsCount: 1,
    });
    expect(full.completionPct).toBe(100);
    expect(full.missingSections).toHaveLength(0);
  });

  it("boosts 6-factor match score when ANETI-aligned fields match", () => {
    const opp: OpportunityMatchTarget = {
      id: "opp-tn",
      title: "Stage PFE Développeur",
      companyName: "Tunis Tech",
      fieldId: "field-it",
      category: "pfe",
      city: "Ariana",
      workMode: "hybrid",
      externalUrl: "https://example.com/pfe",
      requiredSkills: [],
    };

    const bare: StudentMatchProfile = {
      userId: "s-bare",
      city: null,
      country: "TN",
      academicLevel: "l3",
      fieldId: "field-it",
      xp: 0,
      hasPublicPortfolio: false,
      approvedProjectsCount: 0,
      submittedQuestsCount: 0,
      completedCoursesCount: 0,
      skillScores: [],
    };

    const enriched: StudentMatchProfile = {
      ...bare,
      userId: "s-enriched",
      governorate: "Ariana",
      experiencesCount: 1,
      formationsCount: 2,
      languagesCount: 3,
      preferredContractTypes: ["pfe", "sivp"],
      workModePreference: "hybrid",
    };

    const bareScore = computeSixFactorMatch(bare, opp);
    const enrichedScore = computeSixFactorMatch(enriched, opp);

    expect(enrichedScore.overallScore).toBeGreaterThan(bareScore.overallScore);
    expect(enrichedScore.breakdown.experience).toBeGreaterThan(
      bareScore.breakdown.experience
    );
    expect(enrichedScore.breakdown.softSkills).toBeGreaterThan(
      bareScore.breakdown.softSkills
    );
    expect(enrichedScore.breakdown.locationAvailability).toBe(100);
  });
});
