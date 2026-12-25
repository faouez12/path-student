import type {
  FetchListingsOptions,
  NormalizedOpportunity,
  SourceAdapter,
} from "../types";
import { inferCategory, inferFieldSlug, parseOptionalDate, stripHtml } from "./utils";

type ArbeitnowJobPayload = {
  slug: string;
  company_name: string;
  title: string;
  description: string;
  remote: boolean;
  url: string;
  tags?: string[];
  job_types?: string[];
  location?: string;
  created_at?: number;
};

export const arbeitnowAdapter: SourceAdapter = {
  key: "arbeitnow",
  name: "Arbeitnow Job Board API",
  baseUrl: "https://www.arbeitnow.com/api/job-board-api",
  sourceType: "api",
  requiresKey: false,
  defaultStatus: "active",
  complianceNote: "Open public JSON API (Europe & remote); keep original apply URL.",
  isConfigured: () => true,

  async fetchListings(
    options: FetchListingsOptions = {}
  ): Promise<NormalizedOpportunity[]> {
    const limit = Math.min(Math.max(options.limit ?? 80, 1), 100);
    const res = await fetch("https://www.arbeitnow.com/api/job-board-api", {
      signal: AbortSignal.timeout(8000),
      headers: {
        accept: "application/json",
        "user-agent": "PathStudentCollector/1.0 (+https://pathstudent.tn)",
      },
    });

    if (!res.ok) {
      throw new Error(`Arbeitnow HTTP ${res.status}`);
    }

    const payload = (await res.json()) as { data?: ArbeitnowJobPayload[] };
    const rows = payload.data ?? [];

    const filtered = options.query?.trim()
      ? rows.filter((item) => {
          const q = options.query!.trim().toLowerCase();
          return (
            item.title.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            (item.tags ?? []).some((t) => t.toLowerCase().includes(q))
          );
        })
      : rows;

    return filtered.slice(0, limit).map((item) => {
      const description = stripHtml(item.description ?? "").slice(0, 4000);
      const combinedText = `${item.title} ${(item.job_types ?? []).join(" ")} ${(item.tags ?? []).join(" ")} ${description.slice(0, 400)}`;
      return {
        sourceKey: "arbeitnow",
        externalId: item.slug,
        externalUrl: item.url,
        title: item.title.trim(),
        companyName: item.company_name.trim(),
        description: description || item.title.trim(),
        city: (item.location?.trim() || (item.remote ? "Remote / Europe" : "Europe")).slice(
          0,
          120
        ),
        workMode: item.remote ? "remote" : "onsite",
        category: inferCategory(combinedText),
        fieldSlug: inferFieldSlug(combinedText, item.title),
        isPaid: true,
        stipendTnd: null,
        tags: (item.tags ?? []).slice(0, 10),
        publishedAt: parseOptionalDate(item.created_at),
        expiresAt: null,
      };
    });
  },
};
