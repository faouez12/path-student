import type {
  FetchListingsOptions,
  NormalizedOpportunity,
  SourceAdapter,
} from "../types";
import { inferCategory, inferFieldSlug, parseOptionalDate, stripHtml } from "./utils";

type RemotiveJobPayload = {
  id: number;
  url: string;
  title: string;
  company_name: string;
  category?: string;
  tags?: string[];
  candidate_required_location?: string;
  publication_date?: string;
  description?: string;
};

export const remotiveAdapter: SourceAdapter = {
  key: "remotive",
  name: "Remotive Remote Jobs API",
  baseUrl: "https://remotive.com/api/remote-jobs",
  sourceType: "api",
  requiresKey: false,
  defaultStatus: "active",
  complianceNote: "Public free JSON API; keep original attribution & apply link.",
  isConfigured: () => true,

  async fetchListings(
    options: FetchListingsOptions = {}
  ): Promise<NormalizedOpportunity[]> {
    const limit = Math.min(Math.max(options.limit ?? 50, 1), 100);
    const endpoint = new URL("https://remotive.com/api/remote-jobs");
    endpoint.searchParams.set("limit", String(limit));
    if (options.query?.trim()) {
      endpoint.searchParams.set("search", options.query.trim());
    }

    const res = await fetch(endpoint.toString(), {
      signal: AbortSignal.timeout(8000),
      headers: {
        accept: "application/json",
        "user-agent": "PathStudentCollector/1.0 (+https://pathstudent.tn)",
      },
    });

    if (!res.ok) {
      throw new Error(`Remotive HTTP ${res.status}`);
    }

    const payload = (await res.json()) as { jobs?: RemotiveJobPayload[] };
    const rows = payload.jobs ?? [];

    return rows.slice(0, limit).map((item) => {
      const description = stripHtml(item.description ?? "").slice(0, 4000);
      const combinedText = `${item.title} ${item.category ?? ""} ${(item.tags ?? []).join(" ")} ${description.slice(0, 400)}`;
      return {
        sourceKey: "remotive",
        externalId: String(item.id),
        externalUrl: item.url,
        title: item.title.trim(),
        companyName: item.company_name.trim(),
        description: description || item.title.trim(),
        city: (item.candidate_required_location?.trim() || "Remote / Worldwide").slice(0, 120),
        workMode: "remote",
        category: inferCategory(combinedText),
        fieldSlug: inferFieldSlug(combinedText, item.title),
        isPaid: true,
        stipendTnd: null,
        tags: (item.tags ?? []).slice(0, 10),
        publishedAt: parseOptionalDate(item.publication_date),
        expiresAt: null,
      };
    });
  },
};
