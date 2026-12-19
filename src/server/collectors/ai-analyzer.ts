import { z } from "zod";
import { generateStructuredJson } from "@/server/ai/provider";
import { mapJobDescriptionToSkills } from "@/server/services/jd-skill-mapper";
import type { OpportunityCategory } from "./types";

const aiIngestionSchema = z.object({
  fieldSlug: z.enum(["it", "management", "economics", "accounting"]),
  category: z.enum([
    "employment",
    "internship",
    "pfe",
    "apprenticeship",
    "freelance",
    "graduate",
  ]),
  skills: z
    .array(
      z.object({
        slug: z.string().min(2),
        requiredLevel: z.number().int().min(1).max(5),
        weight: z.number().int().min(1).max(10),
      })
    )
    .max(8),
});

export type AnalyzedOpportunity = {
  poweredBy: "gemini" | "keyword_fallback";
  fieldSlug: "it" | "management" | "economics" | "accounting";
  category: OpportunityCategory;
  skills: Array<{
    slug: string;
    requiredLevel: number;
    weight: number;
  }>;
};

/**
 * Analyzes a newly collected job posting once using Gemini (with keyword fallback when offline/rate-limited/test).
 */
export async function analyzeOpportunityWithAi(params: {
  title: string;
  description: string;
  tags: string[];
  fallbackFieldSlug: "it" | "management" | "economics" | "accounting";
  fallbackCategory: OpportunityCategory;
  allowedSkills: Array<{ slug: string; nameEn: string; category: string }>;
}): Promise<AnalyzedOpportunity> {
  const combinedText = `${params.title} ${params.tags.join(" ")} ${params.description.slice(0, 1500)}`;
  const allowedSlugSet = new Set(params.allowedSkills.map((s) => s.slug));

  const aiResult = await generateStructuredJson({
    system: [
      "You are an expert technical and business recruiter normalizing real job postings on PathStudent.",
      "Classify the posting's primary domain (`fieldSlug`), `category`, and extract ONLY skills that are explicitly or strongly implied from the allowedSkills list.",
      "Do NOT invent skills not present in allowedSkills. Return strict JSON matching the schema.",
    ].join(" "),
    prompt: JSON.stringify({
      title: params.title,
      tags: params.tags.slice(0, 10),
      descriptionSnippet: params.description.slice(0, 1400),
      allowedSkills: params.allowedSkills,
    }),
    schema: aiIngestionSchema,
  });

  if (aiResult) {
    const deduped = new Map<
      string,
      { slug: string; requiredLevel: number; weight: number }
    >();
    for (const s of aiResult.skills) {
      if (allowedSlugSet.has(s.slug) && !deduped.has(s.slug)) {
        deduped.set(s.slug, s);
      }
    }

    return {
      poweredBy: "gemini",
      fieldSlug: aiResult.fieldSlug,
      category: aiResult.category,
      skills: Array.from(deduped.values()),
    };
  }

  // Deterministic keyword fallback when Gemini is offline or in NODE_ENV=test
  const keywordResult = await mapJobDescriptionToSkills(combinedText);
  return {
    poweredBy: "keyword_fallback",
    fieldSlug: params.fallbackFieldSlug,
    category: params.fallbackCategory,
    skills: keywordResult.mappedSkills.map((s) => ({
      slug: s.slug,
      requiredLevel: s.suggestedLevel,
      weight: s.suggestedWeight,
    })),
  };
}
