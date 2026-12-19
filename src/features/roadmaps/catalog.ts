import {
  IT_ROADMAP_CATALOG,
  type RoadmapCatalogEntry,
} from "@/features/landing/it-roadmaps-data";
import { ECONOMICS_ROADMAP_CATALOG } from "./economics-roadmaps-data";
import { MANAGEMENT_ROADMAP_CATALOG } from "./management-roadmaps-data";

export type RoadmapDomain = "it" | "management" | "economics";

export const ALL_ROADMAP_CATALOG: RoadmapCatalogEntry[] = [
  ...IT_ROADMAP_CATALOG,
  ...MANAGEMENT_ROADMAP_CATALOG,
  ...ECONOMICS_ROADMAP_CATALOG,
];

export function getUnifiedRoadmapEntry(
  slug: string
): RoadmapCatalogEntry | undefined {
  return ALL_ROADMAP_CATALOG.find((entry) => entry.slug === slug);
}

export function getRoadmapsByDomain(
  domain: RoadmapDomain
): RoadmapCatalogEntry[] {
  if (domain === "management") return MANAGEMENT_ROADMAP_CATALOG;
  if (domain === "economics") return ECONOMICS_ROADMAP_CATALOG;
  return IT_ROADMAP_CATALOG;
}

export {
  ECONOMICS_ROADMAP_CATALOG,
  IT_ROADMAP_CATALOG,
  MANAGEMENT_ROADMAP_CATALOG,
};
