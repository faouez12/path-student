"use client";

import {
  ArrowUpRight,
  Briefcase,
  Building2,
  ExternalLink,
  Globe,
  MapPin,
  Search,
  TrendingUp,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { LiveRemoteJob } from "@/app/api/jobs/live/route";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { FieldsCopy } from "../copy";
import type { PublicFieldSummary, PublicJobSummary } from "../data";

const PAGE_SIZE = 8;

type UnifiedJobCard = {
  id: string;
  source: "platform" | "live_remote";
  title: string;
  subtitle: string;
  fieldSlug: string;
  locationLabel: string;
  salaryLabel: string;
  summary: string;
  demandScore: number | null;
  workMode: "onsite" | "hybrid" | "remote";
  difficulty?: "beginner" | "intermediate" | "advanced";
  tags: string[];
  platformSlug?: string;
  externalUrl?: string;
  linkedInUrl: string;
};

function buildLinkedInSearchUrl(title: string, isRemote: boolean): string {
  const url = new URL("https://www.linkedin.com/jobs/search/");
  url.searchParams.set("keywords", title);
  url.searchParams.set("location", isRemote ? "Worldwide" : "Tunisia");
  return url.toString();
}

/**
 * LinkedIn-style split-pane job & specialty explorer styled in Skørd's Bone Cream & Mauve palette:
 * - Left pane: 8-10 items per page with numbered pagination buttons beneath
 * - Right pane: Sticky full detail viewer + direct Roadmap, Apply & LinkedIn Search links
 */
export function FieldsExplorerView({
  fields,
  jobs,
  copy,
}: {
  fields: PublicFieldSummary[];
  jobs: PublicJobSummary[];
  copy: FieldsCopy;
}) {
  const [selectedField, setSelectedField] = useState<string>("all");
  const [sourceFilter, setSourceFilter] = useState<"all" | "platform" | "live_remote">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [liveJobs, setLiveJobs] = useState<LiveRemoteJob[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/jobs/live")
      .then((res) => (res.ok ? res.json() : { jobs: [] }))
      .then((data: { jobs?: LiveRemoteJob[] }) => {
        if (!cancelled) setLiveJobs(data.jobs ?? []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const unifiedList: UnifiedJobCard[] = useMemo(() => {
    const platformItems: UnifiedJobCard[] = jobs.map((job) => ({
      id: `platform-${job.slug}`,
      source: "platform",
      title: job.title,
      subtitle: job.fieldName,
      fieldSlug: job.fieldSlug,
      locationLabel: `${job.countryFocus} · ${copy.workModes[job.workMode]}`,
      salaryLabel: `${job.salaryMinTnd}–${job.salaryMaxTnd} ${copy.salaryUnit}`,
      summary: job.summary,
      demandScore: job.demandScore,
      workMode: job.workMode,
      difficulty: job.difficulty,
      tags: [copy.workModes[job.workMode], copy.difficulties[job.difficulty]],
      platformSlug: job.slug,
      linkedInUrl: buildLinkedInSearchUrl(job.title, job.workMode === "remote"),
    }));

    const remoteItems: UnifiedJobCard[] = liveJobs.map((item) => ({
      id: item.id,
      source: "live_remote",
      title: item.title,
      subtitle: `${item.companyName} · ${item.category}`,
      fieldSlug: "it",
      locationLabel: item.location,
      salaryLabel: item.salaryLabel || "Remote Global",
      summary: item.descriptionSnippet || item.title,
      demandScore: null,
      workMode: "remote",
      tags: item.tags,
      externalUrl: item.url,
      linkedInUrl: buildLinkedInSearchUrl(item.title, true),
    }));

    return [...platformItems, ...remoteItems];
  }, [copy.difficulties, copy.salaryUnit, copy.workModes, jobs, liveJobs]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return unifiedList.filter((item) => {
      if (selectedField !== "all" && item.fieldSlug !== selectedField) return false;
      if (sourceFilter !== "all" && item.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedField, sourceFilter, unifiedList]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const activeJob =
    filtered.find((item) => item.id === selectedId) ??
    pageItems[0] ??
    filtered[0] ??
    null;

  return (
    <div className="space-y-6">
      {/* Header & Specialty Strip */}
      <header className="border-b border-[#141210]/15 pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#957D83]">
          {copy.eyebrow}
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-[0.95] tracking-[-0.025em] text-[#141210] sm:text-5xl">
          {copy.title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#141210]/75">{copy.subtitle}</p>

        {/* Specialty Tabs */}
        <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          <button
            type="button"
            onClick={() => {
              setSelectedField("all");
              setPage(1);
            }}
            className={cn(
              "cursor-pointer border px-4 py-3 text-start transition-colors",
              selectedField === "all"
                ? "border-[#141210] bg-[#141210] text-[#F6F2E5]"
                : "border-[#141210]/15 bg-[#FCF9F0] text-[#141210] hover:border-[#141210]"
            )}
          >
            <p className="text-xs font-bold uppercase">{copy.allFilter}</p>
            <p className="mt-1 font-mono text-[11px] opacity-70">
              {unifiedList.length} roles
            </p>
          </button>

          {fields.map((field) => {
            const active = selectedField === field.slug;
            return (
              <button
                key={field.slug}
                type="button"
                onClick={() => {
                  setSelectedField(active ? "all" : field.slug);
                  setPage(1);
                }}
                className={cn(
                  "cursor-pointer border px-4 py-3 text-start transition-colors",
                  active
                    ? "border-[#141210] bg-[#141210] text-[#F6F2E5]"
                    : "border-[#141210]/15 bg-[#FCF9F0] text-[#141210] hover:border-[#141210]"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-bold uppercase">
                    {field.name}
                  </span>
                  <span className="font-mono text-[10px] text-[#957D83]">
                    {field.isActive ? copy.activeBadge : copy.soonBadge}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] opacity-70">
                  {copy.jobsCountTemplate.replace("{count}", String(field.jobCount))}
                </p>
              </button>
            );
          })}
        </div>
      </header>

      {/* LinkedIn-Style Search & Source Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#957D83]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search jobs, companies, skills..."
            className="min-h-11 w-full border border-[#141210]/20 bg-[#FCF9F0] pe-3 ps-9 text-sm text-[#141210] placeholder:text-[#141210]/45 focus:border-[#141210] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: "All Sources" },
              { id: "platform", label: "PathStudent Catalog" },
              { id: "live_remote", label: `Live Remote (${liveJobs.length})` },
            ] as const
          ).map((src) => (
            <button
              key={src.id}
              type="button"
              onClick={() => {
                setSourceFilter(src.id);
                setPage(1);
              }}
              className={cn(
                "min-h-9 cursor-pointer border px-3 text-xs font-bold uppercase tracking-wider",
                sourceFilter === src.id
                  ? "border-[#141210] bg-[#957D83] text-[#F6F2E5]"
                  : "border-[#141210]/20 bg-[#FCF9F0] text-[#141210]"
              )}
            >
              {src.label}
            </button>
          ))}
        </div>
      </div>

      {/* LinkedIn Split-Pane Workspace: Left Job List (8 per page + numbers) | Right Sticky Detail */}
      {filtered.length === 0 ? (
        <div className="border border-dashed border-[#141210]/25 bg-[#FCF9F0] p-10 text-center text-sm text-[#141210]/70">
          {copy.noJobsInField}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* LEFT PANE: 8-10 items + numbered pagination */}
          <div className="space-y-4 lg:col-span-5">
            <div className="divide-y divide-[#141210]/10 border border-[#141210]/15 bg-[#FCF9F0]">
              {pageItems.map((item) => {
                const isSelected = activeJob?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={cn(
                      "flex w-full cursor-pointer flex-col items-start gap-1.5 px-4 py-3.5 text-start transition-colors",
                      isSelected
                        ? "border-s-4 border-s-[#141210] bg-white"
                        : "hover:bg-white/70"
                    )}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="font-bold text-[#141210] text-sm">
                        {item.title}
                      </span>
                      <span
                        className={cn(
                          "shrink-0 px-2 py-0.5 font-mono text-[10px] font-bold uppercase",
                          item.source === "live_remote"
                            ? "bg-[#957D83] text-[#F6F2E5]"
                            : "bg-[#141210]/10 text-[#141210]"
                        )}
                      >
                        {item.source === "live_remote" ? "Live Remote" : "Catalog"}
                      </span>
                    </div>

                    <p className="text-xs font-medium text-[#141210]/75">
                      {item.subtitle}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#141210]/60">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        {item.locationLabel}
                      </span>
                      <span className="font-mono font-semibold text-[#957D83]">
                        {item.salaryLabel}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Numbered Pagination Strip (LinkedIn-style 1 2 3 ...) */}
            {totalPages > 1 && (
              <nav
                aria-label="Job list pages"
                className="flex flex-wrap items-center justify-center gap-1.5 pt-1"
              >
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setPage(num)}
                      aria-current={safePage === num ? "page" : undefined}
                      className={cn(
                        "flex h-9 w-9 cursor-pointer items-center justify-center border font-mono text-xs font-bold transition-colors",
                        safePage === num
                          ? "border-[#141210] bg-[#141210] text-[#F6F2E5]"
                          : "border-[#141210]/20 bg-[#FCF9F0] text-[#141210] hover:border-[#141210]"
                      )}
                    >
                      {num}
                    </button>
                  )
                )}
              </nav>
            )}
          </div>

          {/* RIGHT PANE: Sticky Job Detail */}
          {activeJob && (
            <section className="border border-[#141210]/20 bg-white p-6 sm:p-8 lg:sticky lg:top-20 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#957D83]">
                {activeJob.source === "live_remote" ? (
                  <Globe className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{activeJob.subtitle}</span>
                <span>·</span>
                <span>{activeJob.locationLabel}</span>
              </div>

              <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold uppercase leading-[0.98] tracking-[-0.02em] text-[#141210] sm:text-4xl">
                {activeJob.title}
              </h2>

              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span className="border border-[#141210]/20 bg-[#F6F2E5] px-3 py-1 font-mono font-bold text-[#141210]">
                  {activeJob.salaryLabel}
                </span>
                {activeJob.demandScore !== null && (
                  <span className="inline-flex items-center gap-1 bg-[#957D83] px-3 py-1 font-mono font-bold text-[#F6F2E5]">
                    <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                    {copy.demandLabel}: {activeJob.demandScore}%
                  </span>
                )}
                {activeJob.tags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-[#141210]/15 bg-[#FCF9F0] px-2.5 py-1 text-[#141210]/80"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-3 border-y border-[#141210]/15 py-5">
                {activeJob.platformSlug ? (
                  <>
                    <Link
                      href={`/jobs/${activeJob.platformSlug}`}
                      className="inline-flex min-h-11 items-center gap-2 bg-[#141210] px-5 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] hover:bg-[#957D83]"
                    >
                      <Briefcase className="h-4 w-4" aria-hidden="true" />
                      <span>Open Role & Skills</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>

                    {activeJob.fieldSlug === "it" && (
                      <Link
                        href="/tracks/it"
                        className="inline-flex min-h-11 items-center gap-2 border border-[#141210] px-5 text-xs font-bold uppercase tracking-wider text-[#141210] hover:bg-[#F6F2E5]"
                      >
                        <span>{copy.exploreRoadmap}</span>
                      </Link>
                    )}
                  </>
                ) : activeJob.externalUrl ? (
                  <a
                    href={activeJob.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 bg-[#141210] px-5 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] hover:bg-[#957D83]"
                  >
                    <span>Apply on Source Site</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : null}

                <a
                  href={activeJob.linkedInUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 border border-[#957D83] bg-[#957D83]/10 px-5 text-xs font-bold uppercase tracking-wider text-[#141210] hover:bg-[#957D83] hover:text-[#F6F2E5]"
                >
                  <span>Search Live on LinkedIn</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-5">
                <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#957D83]">
                  Role Overview
                </h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#141210]/80">
                  {activeJob.summary}
                </p>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
