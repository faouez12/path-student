import { NextResponse } from "next/server";
import { withRedisCache } from "@/server/redis/cache";

export type LiveRemoteJob = {
  id: string;
  title: string;
  companyName: string;
  category: string;
  location: string;
  salaryLabel: string | null;
  url: string;
  descriptionSnippet: string;
  tags: string[];
  publishedAt: string;
};

function stripHtmlTags(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Returns live remote tech/business roles from Remotive's free public JSON API, cached in Redis (15m).
 * Degrades cleanly to an empty array if upstream is offline.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim().slice(0, 60) || "";

  try {
    const cacheKey = query
      ? `live_jobs:remotive:${query.toLowerCase()}`
      : "live_jobs:remotive:all";

    const jobs = await withRedisCache<LiveRemoteJob[]>(cacheKey, 900, async () => {
      const endpoint = new URL("https://remotive.com/api/remote-jobs");
      endpoint.searchParams.set("limit", "24");
      if (query) {
        endpoint.searchParams.set("search", query);
      }

      const res = await fetch(endpoint.toString(), {
        signal: AbortSignal.timeout(4500),
        headers: { accept: "application/json" },
      });

      if (!res.ok) return [];
      const payload = (await res.json()) as {
        jobs?: Array<{
          id: number;
          url: string;
          title: string;
          company_name: string;
          category: string;
          tags?: string[];
          candidate_required_location?: string;
          salary?: string;
          publication_date?: string;
          description?: string;
        }>;
      };

      return (payload.jobs ?? []).slice(0, 24).map((item) => ({
        id: `remotive-${item.id}`,
        title: item.title,
        companyName: item.company_name,
        category: item.category,
        location: item.candidate_required_location || "Remote / Worldwide",
        salaryLabel: item.salary?.trim() || null,
        url: item.url,
        descriptionSnippet: stripHtmlTags(item.description ?? "").slice(0, 650),
        tags: (item.tags ?? []).slice(0, 5),
        publishedAt: item.publication_date ?? "",
      }));
    });

    return NextResponse.json({ jobs });
  } catch {
    return NextResponse.json({ jobs: [] });
  }
}
