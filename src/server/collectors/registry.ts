import type { OpportunitySourceStatus, OpportunitySourceType, SourceAdapter } from "./types";
import { arbeitnowAdapter } from "./adapters/arbeitnow";
import { jsearchAdapter } from "./adapters/jsearch";
import { remotiveAdapter } from "./adapters/remotive";

export type PlannedSourceMeta = {
  key: string;
  name: string;
  baseUrl: string;
  sourceType: OpportunitySourceType;
  requiresKey: boolean;
  status: OpportunitySourceStatus;
  complianceNote: string;
};

/**
 * Live executable adapters wired today.
 */
export const LIVE_ADAPTERS: SourceAdapter[] = [
  remotiveAdapter,
  arbeitnowAdapter,
  jsearchAdapter,
];

/**
 * Tunisian recruitment boards tracked honestly in `opportunity_sources` until API/partner access is granted.
 */
export const TRACKED_TUNISIAN_SOURCES: PlannedSourceMeta[] = [
  {
    key: "tanitjobs",
    name: "Tanitjobs",
    baseUrl: "https://www.tanitjobs.com/",
    sourceType: "manual",
    requiresKey: true,
    status: "partner_required",
    complianceNote:
      "Official ATS API available only to corporate subscribers (contact@tanitjobs.com); no open public feed.",
  },
  {
    key: "keejob",
    name: "Keejob",
    baseUrl: "https://www.keejob.com/",
    sourceType: "manual",
    requiresKey: true,
    status: "partner_required",
    complianceNote:
      "No open public developer API; use partner feed or JSearch/admin import.",
  },
  {
    key: "tunisietravail",
    name: "Tunisie Travail",
    baseUrl: "https://www.tunisietravail.net/",
    sourceType: "manual",
    requiresKey: false,
    status: "unavailable",
    complianceNote: "No official public API verified; admin-assisted import available.",
  },
  {
    key: "emploi_nat_tn",
    name: "ANETI / Emploi.nat.tn",
    baseUrl: "https://www.emploi.nat.tn/",
    sourceType: "manual",
    requiresKey: false,
    status: "unavailable",
    complianceNote: "Public portal lacks an official JSON API; admin import supported.",
  },
  {
    key: "farojob",
    name: "Farojob",
    baseUrl: "https://www.farojob.net/",
    sourceType: "manual",
    requiresKey: false,
    status: "unavailable",
    complianceNote: "No official API verified; admin import supported.",
  },
  {
    key: "tunisiejob",
    name: "TunisieJob",
    baseUrl: "https://tunisiejob.tn/",
    sourceType: "manual",
    requiresKey: false,
    status: "unavailable",
    complianceNote: "No official API verified; admin import supported.",
  },
];

export function getAllSourceDefinitions(): PlannedSourceMeta[] {
  const liveDefs: PlannedSourceMeta[] = LIVE_ADAPTERS.map((a) => ({
    key: a.key,
    name: a.name,
    baseUrl: a.baseUrl,
    sourceType: a.sourceType,
    requiresKey: a.requiresKey,
    status: a.isConfigured() ? "active" : a.defaultStatus,
    complianceNote: a.complianceNote,
  }));
  return [...liveDefs, ...TRACKED_TUNISIAN_SOURCES];
}

export function getAdapterByKey(key: string): SourceAdapter | undefined {
  return LIVE_ADAPTERS.find((a) => a.key === key);
}
