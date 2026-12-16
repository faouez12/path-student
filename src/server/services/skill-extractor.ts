import { eq } from "drizzle-orm";
import { getDb } from "@/server/db";
import { skills } from "@/server/db/schema";

const SKILL_KEYWORDS: Record<string, string[]> = {
  "html-css-js": ["html", "css", "javascript", "dom", "tailwind"],
  "react-ts": ["react", "typescript", "next.js", "nextjs", "tsx"],
  "nextjs-backend": ["node", "api", "backend", "postgres", "postgresql", "rest"],
  "sql-data": ["sql", "postgres", "mysql", "database", "requête"],
  "python-data": ["python", "pandas", "numpy", "jupyter"],
  "qa-testing": ["qa", "playwright", "cypress", "bug", "recette", "test automation"],
  "git-workflow": ["git", "github", "gitlab", "pull request", "ci/cd"],
  "ai-assisted-dev": ["ai", "ia", "llm", "prompt", "chatgpt", "copilot"],
  "excel-modeling": ["excel", "google sheets", "tcd", "tableau croisé", "vlookup", "xlookup"],
  "power-bi": ["power bi", "powerbi", "dax", "dashboard", "tableau de bord"],
  "erp-odoo": ["odoo", "erp", "sap", "sage", "stock", "facturation"],
  "digital-marketing": ["seo", "meta ads", "google ads", "marketing digital", "roas"],
  "project-management": ["gestion de projet", "project management", "scrum", "agile", "jira", "trello"],
  "kpi-analytics": ["kpi", "indicateur", "reporting", "métrique"],
  "financial-analysis": [
    "financial analysis",
    "financial statement",
    "bilan",
    "trésorerie",
    "bfr",
    "ratio",
    "analyse financière",
    "cash flow",
    "credit",
  ],
  "micro-macro-econ": ["macroéconomie", "microéconomie", "inflation", "élasticité", "conjoncture"],
  econometrics: ["économétrie", "statistique", "régression", "spss", "stata", "rstudio"],
  "market-research": ["étude de marché", "market research", "benchmark", "veille"],
  "business-strategy": ["stratégie", "pricing", "business plan", "business model"],
  "hr-recruitment": ["recrutement", "rh", "entretien", "sourcing", "talent"],
  "problem-solving": ["résolution de problème", "analytique", "problem solving", "autonomie"],
  "communication-present": ["présentation", "client", "synthèse", "communication"],
  "fr-comm": ["français", "french", "rédaction"],
  "en-comm": ["anglais", "english", "b2"],
};

const FIELD_BY_SKILL: Record<string, "it" | "management" | "economics"> = {
  "html-css-js": "it",
  "react-ts": "it",
  "nextjs-backend": "it",
  "sql-data": "it",
  "python-data": "it",
  "qa-testing": "it",
  "git-workflow": "it",
  "ai-assisted-dev": "it",
  "erp-odoo": "management",
  "digital-marketing": "management",
  "project-management": "management",
  "hr-recruitment": "management",
  "kpi-analytics": "management",
  "financial-analysis": "economics",
  "micro-macro-econ": "economics",
  econometrics: "economics",
  "market-research": "economics",
  "business-strategy": "economics",
};

function matchesKeyword(text: string, keyword: string): boolean {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}([^\\p{L}\\p{N}]|$)`, "iu").test(
    text
  );
}

/**
 * Extracts matching catalog skills and the best-fitting field from arbitrary text (JD or CV).
 */
export async function extractCatalogSkillsFromText(
  text: string,
  maxSkills = 10
) {
  const db = getDb();
  const allSkills = await db
    .select()
    .from(skills)
    .where(eq(skills.isActive, true));

  const matched = allSkills
    .filter((skill) => {
      const keywords = [...(SKILL_KEYWORDS[skill.slug] ?? []), ...(skill.aliases ?? [])];
      return (
        keywords.some((kw) => matchesKeyword(text, kw)) ||
        matchesKeyword(text, skill.nameEn) ||
        matchesKeyword(text, skill.nameFr) ||
        matchesKeyword(text, skill.nameAr)
      );
    })
    .slice(0, maxSkills)
    .map((skill, idx) => ({
      skillId: skill.id,
      slug: skill.slug,
      escoUri: skill.escoUri,
      nameFr: skill.nameFr,
      nameEn: skill.nameEn,
      suggestedLevel: idx < 2 ? 3 : 2,
      suggestedWeight: idx < 2 ? 9 : 6,
    }));

  const fieldVotes = { it: 0, management: 0, economics: 0 };
  for (const item of matched) {
    const field = FIELD_BY_SKILL[item.slug];
    if (field) {
      fieldVotes[field] += 1;
    }
  }

  const suggestedFieldSlug = (
    Object.entries(fieldVotes).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "it"
  ) as "it" | "management" | "economics";

  return {
    suggestedFieldSlug,
    mappedSkills: matched,
  };
}
