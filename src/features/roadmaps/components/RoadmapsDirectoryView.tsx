"use client";

import { ArrowRight, Bookmark, PlayCircle, Search, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { ItJobCardItem } from "@/features/landing/data";
import { type RoadmapDirectoryCategory } from "@/features/landing/it-roadmaps-data";
import { ALL_ROADMAP_CATALOG } from "@/features/roadmaps/catalog";

export type DirectoryCopy = {
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  catAll: string;
  catBeginners: string;
  catWeb: string;
  catBackend: string;
  catData: string;
  catSecurity: string;
  catSkills: string;
  groupFeatured: string;
  groupRoles: string;
  groupSkills: string;
  aiBannerPrefix: string;
  aiBannerCta: string;
  emptySearch: string;
  salaryUnit: string;
};

/**
 * Skørd-styled IT Roadmaps Directory on Warm Bone Cream (#F6F2E5):
 * Zero left sidebar, condensed uppercase headers, category pills, and freeCodeCamp roadmap cards.
 */
export function RoadmapsDirectoryView({
  locale,
  itJobs,
  copy,
}: {
  locale: "fr" | "ar" | "en";
  itJobs: ItJobCardItem[];
  copy: DirectoryCopy;
}) {
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | RoadmapDirectoryCategory
  >("all");
  const [query, setQuery] = useState("");
  const [bookmarked, setBookmarked] = useState<string[]>(["frontend-developer"]);

  const categories: Array<{
    id: "all" | RoadmapDirectoryCategory;
    label: string;
    count: number;
  }> = useMemo(
    () => [
      { id: "all", label: copy.catAll, count: ALL_ROADMAP_CATALOG.length },
      {
        id: "beginners",
        label: copy.catBeginners,
        count: ALL_ROADMAP_CATALOG.filter((e) => e.category === "beginners").length,
      },
      {
        id: "web",
        label: copy.catWeb,
        count: ALL_ROADMAP_CATALOG.filter((e) => e.category === "web").length,
      },
      {
        id: "backend",
        label: copy.catBackend,
        count: ALL_ROADMAP_CATALOG.filter((e) => e.category === "backend").length,
      },
      {
        id: "data",
        label: copy.catData,
        count: ALL_ROADMAP_CATALOG.filter((e) => e.category === "data").length,
      },
      {
        id: "security",
        label: copy.catSecurity,
        count: ALL_ROADMAP_CATALOG.filter((e) => e.category === "security").length,
      },
      {
        id: "skills",
        label: copy.catSkills,
        count: ALL_ROADMAP_CATALOG.filter((e) => e.category === "skills").length,
      },
      {
        id: "management",
        label: locale === "fr" ? "Management" : locale === "ar" ? "الإدارة" : "Management",
        count: ALL_ROADMAP_CATALOG.filter((e) => e.category === "management").length,
      },
      {
        id: "economics",
        label:
          locale === "fr"
            ? "Économie & Finance"
            : locale === "ar"
              ? "الاقتصاد والمالية"
              : "Economics & Finance",
        count: ALL_ROADMAP_CATALOG.filter((e) => e.category === "economics").length,
      },
    ],
    [copy, locale]
  );

  const normalizedQuery = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    return ALL_ROADMAP_CATALOG.filter((entry) => {
      const catOk =
        selectedCategory === "all" || entry.category === selectedCategory;
      if (!catOk) return false;
      if (!normalizedQuery) return true;
      const tFr = entry.title.fr.toLowerCase();
      const tEn = entry.title.en.toLowerCase();
      const tAr = entry.title.ar.toLowerCase();
      return (
        tFr.includes(normalizedQuery) ||
        tEn.includes(normalizedQuery) ||
        tAr.includes(normalizedQuery) ||
        entry.slug.includes(normalizedQuery)
      );
    });
  }, [normalizedQuery, selectedCategory]);

  const featuredItems = filtered.filter((e) => e.isFeatured);
  const roleItems = filtered.filter((e) => e.kind === "role");
  const skillItems = filtered.filter((e) => e.kind === "skill");

  function toggleBookmark(e: React.MouseEvent, slug: string) {
    e.preventDefault();
    e.stopPropagation();
    setBookmarked((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  function countVideos(slug: string): number {
    const entry = ALL_ROADMAP_CATALOG.find((e) => e.slug === slug);
    if (!entry) return 0;
    return entry.stages.reduce(
      (sum, s) =>
        sum + 1 + s.branches.reduce((bSum, b) => bSum + b.topics.length, 0),
      0
    );
  }

  function renderCard(slug: string, titleText: string, subtitleHint?: string) {
    const isSaved = bookmarked.includes(slug);
    const videosCount = countVideos(slug);
    return (
      <Link
        key={slug}
        href={`/roadmaps/${slug}`}
        className="group flex items-center justify-between gap-3 border border-[#141210]/15 bg-[#FCF9F0] px-4 py-4 transition-colors hover:border-[#141210] hover:bg-white"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <PlayCircle className="h-4 w-4 shrink-0 text-[#957D83]" aria-hidden="true" />
            <p className="truncate font-[family-name:var(--font-display)] text-xl font-bold uppercase tracking-[-0.01em] text-[#141210]">
              {titleText}
            </p>
          </div>
          <p className="mt-1 font-mono text-[11px] text-[#141210]/60">
            {videosCount} freeCodeCamp lessons{subtitleHint ? ` · ${subtitleHint}` : ""}
          </p>
        </div>

        <button
          type="button"
          onClick={(e) => toggleBookmark(e, slug)}
          aria-label={`Bookmark ${titleText}`}
          className="cursor-pointer p-1 text-[#141210]/35 transition-colors hover:text-[#141210]"
        >
          <Bookmark
            className={cn(
              "h-4 w-4",
              isSaved ? "fill-[#141210] text-[#141210]" : ""
            )}
          />
        </button>
      </Link>
    );
  }

  return (
    <div className="space-y-8">
      {/* Editorial Header */}
      <header className="flex flex-col justify-between gap-5 border-b border-[#141210]/15 pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#957D83]">
            IT Roadmaps · freeCodeCamp In-Page Streams
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-[0.95] tracking-[-0.025em] text-[#141210] sm:text-6xl">
            {copy.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#141210]/70 sm:text-base">
            {copy.subtitle}
          </p>
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#141210]/45"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            className="h-11 w-full border border-[#141210]/20 bg-[#FCF9F0] pe-3 ps-9 text-xs font-medium text-[#141210] placeholder:text-[#141210]/45 focus:border-[#141210] focus:outline-none"
          />
        </div>
      </header>

      {/* Top Filter Strip (Zero Left Sidebar) */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => {
          const isActive = cat.id === selectedCategory;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={cn(
                "inline-flex min-h-9 cursor-pointer items-center gap-2 border px-3.5 text-xs font-bold uppercase tracking-wider transition-colors",
                isActive
                  ? "border-[#141210] bg-[#141210] text-[#F6F2E5]"
                  : "border-[#141210]/20 bg-[#FCF9F0] text-[#141210] hover:border-[#141210]"
              )}
            >
              <span>{cat.label}</span>
              <span className="font-mono text-[11px] opacity-65">{cat.count}</span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="border border-dashed border-[#141210]/25 bg-[#FCF9F0] py-16 text-center text-sm text-[#141210]/65">
          {copy.emptySearch}
        </div>
      ) : (
        <div className="space-y-10">
          {featuredItems.length > 0 && (
            <section>
              <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-[#957D83]">
                {copy.groupFeatured}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {featuredItems.map((item) => {
                  const jobMeta = itJobs.find((j) => j.slug === item.slug);
                  return renderCard(
                    item.slug,
                    item.title[locale] ?? item.title.en,
                    jobMeta
                      ? `${jobMeta.salaryMinTnd}–${jobMeta.salaryMaxTnd} ${copy.salaryUnit}`
                      : undefined
                  );
                })}
              </div>
            </section>
          )}

          {roleItems.length > 0 && (
            <section>
              <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-[#957D83]">
                {copy.groupRoles}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {roleItems.slice(0, 3).map((item) => {
                  const jobMeta = itJobs.find((j) => j.slug === item.slug);
                  return renderCard(
                    item.slug,
                    item.title[locale] ?? item.title.en,
                    jobMeta
                      ? `${jobMeta.salaryMinTnd}–${jobMeta.salaryMaxTnd} ${copy.salaryUnit}`
                      : undefined
                  );
                })}
              </div>

              {/* Skørd Mauve Accent Bar */}
              <Link
                href="/signup"
                className="my-5 flex items-center justify-between gap-3 bg-[#957D83] px-5 py-4 text-xs font-semibold text-[#F6F2E5] transition-opacity hover:opacity-95"
              >
                <span className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="uppercase">{copy.aiBannerPrefix}</strong>{" "}
                    <span className="text-[#F6F2E5]/85">{copy.aiBannerCta}</span>
                  </span>
                </span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 rtl:rotate-180"
                  aria-hidden="true"
                />
              </Link>

              {roleItems.length > 3 && (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {roleItems.slice(3).map((item) => {
                    const jobMeta = itJobs.find((j) => j.slug === item.slug);
                    return renderCard(
                      item.slug,
                      item.title[locale] ?? item.title.en,
                      jobMeta
                        ? `${jobMeta.salaryMinTnd}–${jobMeta.salaryMaxTnd} ${copy.salaryUnit}`
                        : undefined
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {skillItems.length > 0 && (
            <section>
              <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-[#957D83]">
                {copy.groupSkills}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {skillItems.map((item) =>
                  renderCard(
                    item.slug,
                    item.title[locale] ?? item.title.en,
                    "freeCodeCamp"
                  )
                )}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
