export type OpportunityCategory =
  | "employment"
  | "internship"
  | "pfe"
  | "apprenticeship"
  | "freelance"
  | "graduate";

export type OpportunitySourceType = "api" | "rss" | "public_feed" | "manual";

export type OpportunitySourceStatus =
  | "active"
  | "needs_key"
  | "partner_required"
  | "unavailable"
  | "disabled";

export type NormalizedOpportunity = {
  sourceKey: string;
  externalId: string;
  externalUrl: string;
  title: string;
  companyName: string;
  description: string;
  city: string;
  workMode: "onsite" | "hybrid" | "remote";
  category: OpportunityCategory;
  fieldSlug: "it" | "management" | "economics" | "accounting";
  isPaid: boolean;
  stipendTnd: number | null;
  tags: string[];
  publishedAt: Date | null;
  expiresAt: Date | null;
};

export type FetchListingsOptions = {
  query?: string;
  limit?: number;
};

export interface SourceAdapter {
  readonly key: string;
  readonly name: string;
  readonly baseUrl: string;
  readonly sourceType: OpportunitySourceType;
  readonly requiresKey: boolean;
  readonly complianceNote: string;
  readonly defaultStatus: OpportunitySourceStatus;
  isConfigured(): boolean;
  fetchListings(options?: FetchListingsOptions): Promise<NormalizedOpportunity[]>;
}

export type SourceSyncSummary = {
  sourceKey: string;
  status: "success" | "partial" | "failed" | "skipped";
  fetchedCount: number;
  insertedCount: number;
  updatedCount: number;
  expiredCount: number;
  durationMs: number;
  errorMessage?: string;
  skipReason?: string;
};
