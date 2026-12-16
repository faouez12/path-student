"use client";

import { ArrowRight, Bookmark, Search, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { ItJobCardItem } from "@/features/landing/data";
import {
  IT_ROADMAP_CATALOG,
  type RoadmapDirectoryCategory,
} from "@/features/landing/it-roadmaps-data";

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
 * Exact roadmap.sh/roadmaps white rounded directory sheet:
 * Left category filter column with counts + Search + 3-col white pill cards + yellow AI CTA bar.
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
      { id: "all", label: copy.catAll, count: IT_ROADMAP_CATALOG.length },
      {
        id: "beginners",
        label: copy.catBeginners,
        count: IT_ROADMAP_CATALOG.filter((e) => e.category === "beginners").length,
      },
      {
        id: "web",
        label: copy.catWeb,
        count: IT_ROADMAP_CATALOG.filter((e) => e.category === "web").length,
      },
      {
        id: "backend",
        label: copy.catBackend,
        count: IT_ROADMAP_CATALOG.filter((e) => e.category === "backend").length,
      },
      {
        id: "data",
        label: copy.catData,
        count: IT_ROADMAP_CATALOG.filter((e) => e.category === "data").length,
      },
      {
        id: "security",
        label: copy.catSecurity,
        count: IT_ROADMAP_CATALOG.filter((e) => e.category === "security").length,
      },
      {
        id: "skills",
        label: copy.catSkills,
        count: IT_ROADMAP_CATALOG.filter((e) => e.category === "skills").length,
      },
    ],
    [copy]
  );

  const normalizedQuery = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    return IT_ROADMAP_CATALOG.filter((entry) => {
      if (selectedCategory !== "all" && entry.category !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) return true;
      const title = (entry.title[locale] ?? entry.title.en).toLowerCase();
      const subtitle = (
        entry.subtitle[locale] ?? entry.subtitle.en
      ).toLowerCase();
      return title.includes(normalizedQuery) || subtitle.includes(normalizedQuery);
    });
  }, [locale, normalizedQuery, selectedCategory]);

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

  function renderCard(slug: string, titleText: string, subtitleHint?: string) {
    const isSaved = bookmarked.includes(slug);
    return (
      <Link
        key={slug}
        href={`/roadmaps/${slug}`}
        className="group flex min-h-12 items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-start transition-colors hover:border-slate-400 hover:bg-slate-50/70"
      >
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold text-slate-800 group-hover:text-slate-950">
            {titleText}
          </p>
          {subtitleHint ? (
            <p className="truncate font-mono text-[10px] text-slate-400">
              {subtitleHint}
            </p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={(e) => toggleBookmark(e, slug)}
          aria-label={`Bookmark ${titleText}`}
          className="cursor-pointer rounded p-1 text-slate-300 transition-colors hover:text-slate-700"
        >
          <Bookmark
            className={cn(
              "h-3.5 w-3.5",
              isSaved ? "fill-slate-800 text-slate-800" : ""
            )}
          />
        </button>
      </Link>
    );
  }

  return (
    <div className="p-3 sm:p-5 lg:p-6">
      <div className="overflow-hidden rounded-2xl border border-[#141210]/15 bg-[#FCF9F0] text-[#141210] shadow-xl lg:grid lg:grid-cols-[210px_1fr]">
        {/* Left Category Sub-Rail inside White Sheet */}
        <aside className="border-b border-slate-100 p-3.5 lg:border-b-0 lg:border-e lg:p-4">
          <ul className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
            {categories.map((cat) => {
              const isActive = cat.id === selectedCategory;
              return (
                <li key={cat.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-1.5 text-xs transition-colors",
                      isActive
                        ? "bg-slate-100 font-semibold text-slate-900"
                        : "font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                    )}
                  >
                    <span>{cat.label}</span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {cat.count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Right White Directory Area */}
        <div className="p-5 sm:p-8 lg:p-10">
          {/* Top Heading + Search Input */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                {copy.title}
              </h1>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                {copy.subtitle}
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white ps-9 pe-3 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-500">
              {copy.emptySearch}
            </div>
          ) : (
            <div className="mt-6 space-y-8">
              {/* Featured / Beginner-Friendly Row */}
              {featuredItems.length > 0 && (
                <section>
                  <h2 className="mb-3 text-xs font-semibold text-slate-500">
                    {copy.groupFeatured}
                  </h2>
                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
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

              {/* Role Based Roadmaps + Full-Width Yellow AI Banner */}
              {roleItems.length > 0 && (
                <section>
                  <h2 className="mb-3 text-xs font-semibold text-slate-500">
                    {copy.groupRoles}
                  </h2>
                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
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

                  {/* Full-Width Mauve Banner styled with Skørd Palette */}
                  <Link
                    href="/demo"
                    className="my-3 flex items-center justify-between gap-3 rounded-lg border border-[#957D83] bg-[#957D83]/15 px-4 py-3 text-xs font-semibold text-[#141210] transition-colors hover:bg-[#957D83]/25"
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-[#957D83]" aria-hidden="true" />
                      <span>
                        <strong>{copy.aiBannerPrefix}</strong>{" "}
                        <span className="font-normal text-[#141210]/75">
                          {copy.aiBannerCta}
                        </span>
                      </span>
                    </span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[#141210] rtl:rotate-180"
                      aria-hidden="true"
                    />
                  </Link>

                  {roleItems.length > 3 && (
                    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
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

              {/* Skill Based Roadmaps */}
              {skillItems.length > 0 && (
                <section>
                  <h2 className="mb-3 text-xs font-semibold text-slate-500">
                    {copy.groupSkills}
                  </h2>
                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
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
      </div>
    </div>
  );
}
