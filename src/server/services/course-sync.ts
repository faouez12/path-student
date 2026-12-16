import { and, eq } from "drizzle-orm";
import { getDb } from "@/server/db";
import { courses, skills } from "@/server/db/schema";
import { AppError } from "@/server/http/errors";

export type CourseSourceType =
  | "manual"
  | "youtube"
  | "microsoft_learn"
  | "udemy"
  | "coursera"
  | "freecodecamp"
  | "uvt_aneti"
  | "local_partner";

export type ExternalCourseInput = {
  skillSlug: string;
  sourceType: CourseSourceType;
  externalId: string;
  title: string;
  provider: string;
  url: string;
  embedUrl?: string | null;
  thumbnailUrl?: string | null;
  affiliateTag?: string | null;
  format?: "short" | "long" | "certificate";
  durationWeeks?: number;
  isFree?: boolean;
  priceTnd?: number;
  language?: "fr" | "ar" | "en";
};

/**
 * Normalizes a YouTube video/playlist URL or ID into a privacy-enhanced embed URL.
 */
export function toSafeYouTubeEmbedUrl(input: string): string | null {
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return `https://www.youtube-nocookie.com/embed/${trimmed}`;
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      const id = parsed.pathname.slice(1);
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }

    if (host === "youtube.com" || host === "youtube-nocookie.com") {
      const listId = parsed.searchParams.get("list");
      const videoId = parsed.searchParams.get("v");
      if (parsed.pathname.startsWith("/embed/")) {
        return `https://www.youtube-nocookie.com${parsed.pathname}`;
      }
      if (videoId) {
        return `https://www.youtube-nocookie.com/embed/${videoId}`;
      }
      if (listId) {
        return `https://www.youtube-nocookie.com/embed/videoseries?list=${listId}`;
      }
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Appends an affiliate/referral tag cleanly to an external course URL.
 */
export function buildTrackedOutboundUrl(
  rawUrl: string,
  affiliateTag: string | null
): string {
  if (!affiliateTag) return rawUrl;
  try {
    const url = new URL(rawUrl);
    if (!url.searchParams.has("ref")) {
      url.searchParams.set("ref", affiliateTag);
    }
    return url.toString();
  } catch {
    return rawUrl;
  }
}

/**
 * Idempotently upserts external courses/videos by (sourceType, externalId).
 */
export async function upsertExternalCourses(items: ExternalCourseInput[]) {
  const db = getDb();
  const now = new Date();
  const saved: Array<{ id: string; title: string; externalId: string | null }> = [];

  for (const item of items) {
    const [skillRow] = await db
      .select({ id: skills.id })
      .from(skills)
      .where(eq(skills.slug, item.skillSlug))
      .limit(1);

    if (!skillRow) {
      throw new AppError(
        404,
        "SKILL_NOT_FOUND",
        `Skill '${item.skillSlug}' was not found`
      );
    }

    const embedUrl =
      item.embedUrl ??
      (item.sourceType === "youtube" ? toSafeYouTubeEmbedUrl(item.url) : null);

    const [existing] = await db
      .select({ id: courses.id })
      .from(courses)
      .where(
        and(
          eq(courses.sourceType, item.sourceType),
          eq(courses.externalId, item.externalId)
        )
      )
      .limit(1);

    if (existing) {
      const [updated] = await db
        .update(courses)
        .set({
          skillId: skillRow.id,
          title: item.title,
          provider: item.provider,
          url: item.url,
          embedUrl,
          thumbnailUrl: item.thumbnailUrl ?? null,
          affiliateTag: item.affiliateTag ?? null,
          format: item.format ?? "short",
          durationWeeks: item.durationWeeks ?? 2,
          isFree: item.isFree ?? true,
          priceTnd: item.priceTnd ?? 0,
          language: item.language ?? "en",
          lastSyncedAt: now,
        })
        .where(eq(courses.id, existing.id))
        .returning({
          id: courses.id,
          title: courses.title,
          externalId: courses.externalId,
        });
      saved.push(updated);
    } else {
      const [inserted] = await db
        .insert(courses)
        .values({
          skillId: skillRow.id,
          sourceType: item.sourceType,
          externalId: item.externalId,
          title: item.title,
          provider: item.provider,
          url: item.url,
          embedUrl,
          thumbnailUrl: item.thumbnailUrl ?? null,
          affiliateTag: item.affiliateTag ?? null,
          format: item.format ?? "short",
          durationWeeks: item.durationWeeks ?? 2,
          isFree: item.isFree ?? true,
          priceTnd: item.priceTnd ?? 0,
          language: item.language ?? "en",
          lastSyncedAt: now,
        })
        .returning({
          id: courses.id,
          title: courses.title,
          externalId: courses.externalId,
        });
      saved.push(inserted);
    }
  }

  return saved;
}

type MsLearnCatalogResponse = {
  modules?: Array<{
    uid: string;
    title: string;
    summary?: string;
    url: string;
    icon_url?: string;
    duration_in_minutes?: number;
  }>;
};

/**
 * Fetches free modules from the public Microsoft Learn Catalog API and syncs matching entries.
 */
export async function syncMicrosoftLearnModules(params: {
  skillSlug: string;
  query: string;
  limit?: number;
  fetcher?: typeof fetch;
}) {
  const fetchFn = params.fetcher ?? fetch;
  const endpoint =
    "https://learn.microsoft.com/api/catalog/?type=modules&locale=en-us";
  const res = await fetchFn(endpoint, {
    headers: { accept: "application/json" },
  });

  if (!res.ok) {
    throw new AppError(
      502,
      "EXTERNAL_CATALOG_ERROR",
      `Microsoft Learn catalog responded with ${res.status}`
    );
  }

  const json = (await res.json()) as MsLearnCatalogResponse;
  const qLower = params.query.toLowerCase();
  const maxItems = Math.min(20, Math.max(1, params.limit ?? 5));

  const matched = (json.modules ?? [])
    .filter(
      (m) =>
        m.title.toLowerCase().includes(qLower) ||
        (m.summary ?? "").toLowerCase().includes(qLower)
    )
    .slice(0, maxItems);

  const items: ExternalCourseInput[] = matched.map((m) => ({
    skillSlug: params.skillSlug,
    sourceType: "microsoft_learn",
    externalId: m.uid,
    title: m.title,
    provider: "Microsoft Learn",
    url: m.url,
    thumbnailUrl: m.icon_url ?? null,
    format: "short",
    durationWeeks: Math.max(
      1,
      Math.ceil((m.duration_in_minutes ?? 60) / 180)
    ),
    isFree: true,
    priceTnd: 0,
    language: "en",
  }));

  return upsertExternalCourses(items);
}
