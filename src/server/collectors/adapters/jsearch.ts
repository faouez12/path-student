import { getEnv } from "@/server/env";
import type {
  FetchListingsOptions,
  NormalizedOpportunity,
  SourceAdapter,
} from "../types";
import { inferCategory, inferFieldSlug, parseOptionalDate, stripHtml } from "./utils";

type JSearchJobPayload = {
  job_id: string;
  job_title: string;
  employer_name: string;
  job_description?: string;
  job_location?: string | null;
  job_city?: string | null;
  job_country?: string | null;
  job_is_remote?: boolean;
  job_employment_type?: string | null;
  job_apply_link?: string;
  job_google_link?: string;
  job_posted_at_datetime_utc?: string | null;
  job_offer_expiration_datetime_utc?: string | null;
  job_required_skills?: string[] | null;
};

const DEFAULT_TUNISIA_QUERIES = [
  "developer in Tunisia",
  "stage PFE Tunisia",
  "marketing manager Tunisia",
  "finance analyst Tunisia",
  "internship Tunisia",
];

function pickRotatingTunisiaQuery(): string {
  const slot = Math.floor(Date.now() / (6 * 60 * 60 * 1000));
  return DEFAULT_TUNISIA_QUERIES[slot % DEFAULT_TUNISIA_QUERIES.length]!;
}

export const jsearchAdapter: SourceAdapter = {
  key: "jsearch",
  name: "JSearch (Google Jobs via RapidAPI)",
  baseUrl: "https://jsearch.p.rapidapi.com/search-v2",
  sourceType: "api",
  requiresKey: true,
  defaultStatus: "needs_key",
  complianceNote:
    "Requires RAPIDAPI_KEY in .env; rotates multi-domain Tunisia queries (IT, PFE, Marketing, Finance).",
  isConfigured: () => Boolean(getEnv().RAPIDAPI_KEY?.trim()),

  async fetchListings(
    options: FetchListingsOptions = {}
  ): Promise<NormalizedOpportunity[]> {
    const apiKey = getEnv().RAPIDAPI_KEY?.trim();
    if (!apiKey) {
      return [];
    }

    const query = options.query?.trim() || pickRotatingTunisiaQuery();
    const endpoint = new URL("https://jsearch.p.rapidapi.com/search-v2");
    endpoint.searchParams.set("query", query);
    endpoint.searchParams.set("country", "tn");
    endpoint.searchParams.set("date_posted", "week");

    const res = await fetch(endpoint.toString(), {
      signal: AbortSignal.timeout(25000),
      headers: {
        accept: "application/json",
        "x-rapidapi-key": apiKey,
        "x-rapidapi-host": "jsearch.p.rapidapi.com",
      },
    });

    if (!res.ok) {
      throw new Error(`JSearch HTTP ${res.status}`);
    }

    const payload = (await res.json()) as {
      data?: JSearchJobPayload[] | { jobs?: JSearchJobPayload[] };
    };
    const rawJobs = Array.isArray(payload.data)
      ? payload.data
      : payload.data?.jobs ?? [];
    const limit = Math.min(Math.max(options.limit ?? 25, 1), 50);

    return rawJobs
      .filter((item) => Boolean(item.job_apply_link || item.job_google_link))
      .slice(0, limit)
      .map((item) => {
        const description = stripHtml(item.job_description ?? "").slice(0, 4000);
        const rawLocation =
          item.job_location?.trim() ||
          [item.job_city, item.job_country].filter(Boolean).join(", ") ||
          (item.job_is_remote ? "Remote" : "Tunisia");
        const location = rawLocation.split("•")[0]?.trim() || "Tunisia";
        const combinedText = `${item.job_title} ${item.job_employment_type ?? ""} ${description.slice(0, 400)}`;
        return {
          sourceKey: "jsearch",
          externalId: item.job_id,
          externalUrl: item.job_apply_link || item.job_google_link || "",
          title: item.job_title.trim(),
          companyName: (item.employer_name || "Unknown Employer").trim(),
          description: description || item.job_title.trim(),
          city: location.slice(0, 120),
          workMode: item.job_is_remote ? "remote" : "onsite",
          category: inferCategory(combinedText),
          fieldSlug: inferFieldSlug(combinedText, item.job_title),
          isPaid: true,
          stipendTnd: null,
          tags: (item.job_required_skills ?? []).slice(0, 10),
          publishedAt: parseOptionalDate(item.job_posted_at_datetime_utc),
          expiresAt: parseOptionalDate(item.job_offer_expiration_datetime_utc),
        };
      });
  },
};
