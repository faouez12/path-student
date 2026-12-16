import { extractCatalogSkillsFromText } from "./skill-extractor";

/**
 * Extracts and maps internship job descriptions to catalog skills for Company review.
 */
export async function mapJobDescriptionToSkills(description: string) {
  return extractCatalogSkillsFromText(description, 8);
}
