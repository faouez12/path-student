"use client";

import {
  ArrowRight,
  CheckCircle2,
  Search,
  Target,
  TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { ApiClientError, apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/server/i18n/locale";
import type { JobsCopy } from "../copy";

export type CatalogJobItem = {
  slug: string;
  title: string;
  summary: string;
  salaryMinTnd: number;
  salaryMaxTnd: number;
  demandScore: number;
  workMode: "onsite" | "hybrid" | "remote";
  difficulty: "beginner" | "intermediate" | "advanced";
  countryFocus: string;
  field: {
    slug: string;
    name: string;
  };
  skillCount: number;
};

type GoalResponse = {
  dreamJob: {
    slug: string;
    title: string;
  } | null;
};

export function JobCatalogView({
  locale,
  initialJobs,
  copy,
}: {
  locale: SupportedLocale;
  initialJobs: CatalogJobItem[];
  copy: JobsCopy;
}) {
  const router = useRouter();
  const { data: session } = useSession();

  const [jobsList, setJobsList] = useState<CatalogJobItem[]>(initialJobs);
  const [query, setQuery] = useState("");
  const [workModeFilter, setWorkModeFilter] = useState<string>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");

  const [dreamJob, setDreamJob] = useState<{ slug: string; title: string } | null>(
    null
  );
  const [lockingSlug, setLockingSlug] = useState<string | null>(null);
  const [upgradeRequired, setUpgradeRequired] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!session?.user) return;
    let cancelled = false;
    apiFetch<GoalResponse>(`/api/student/goal?locale=${locale}`)
      .then((res) => {
        if (!cancelled) setDreamJob(res.dreamJob);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [locale, session?.user]);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({ locale });
    if (query.trim()) params.set("q", query.trim());
    if (workModeFilter !== "all") params.set("workMode", workModeFilter);
    if (difficultyFilter !== "all") params.set("difficulty", difficultyFilter);

    apiFetch<{ jobs: CatalogJobItem[] }>(`/api/jobs?${params.toString()}`)
      .then((res) => {
        if (!cancelled) setJobsList(res.jobs);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [difficultyFilter, locale, query, workModeFilter]);

  async function handleSetDreamJob(jobSlug: string) {
    if (!session?.user) {
      router.push("/login");
      return;
    }

    setErrorMsg(null);
    setUpgradeRequired(false);
    setLockingSlug(jobSlug);

    try {
      const res = await apiFetch<GoalResponse>(`/api/student/goal?locale=${locale}`, {
        method: "POST",
        body: JSON.stringify({ jobSlug }),
      });
      setDreamJob(res.dreamJob);
      window.dispatchEvent(new CustomEvent("pathstudent:goal-updated"));
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.push("/login");
        return;
      }
      if (err instanceof ApiClientError && err.status === 402) {
        setUpgradeRequired(true);
      } else {
        setErrorMsg(err instanceof Error ? err.message : "Failed to set goal.");
      }
    } finally {
      setLockingSlug(null);
    }
  }

  function resetAllFilters() {
    setQuery("");
    setWorkModeFilter("all");
    setDifficultyFilter("all");
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-[#111315]/15 pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0F766E]">
          PROFILE GOAL · SELECT YOUR TARGET CAREER
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-[0.96] tracking-[-0.02em] text-[#111315] sm:text-5xl">
          Dream Job
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#111315]/75">
          Choose the target career goal saved on your profile so AI matching and roadmaps adapt to you. Looking to apply to live openings? Visit{" "}
          <Link href="/internships" className="font-bold underline hover:text-[#0F766E]">
            Jobs
          </Link>
          .
        </p>

        {dreamJob && (
          <div className="mt-4 inline-flex items-center gap-2 border border-[#111315] bg-[#111315] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#F8F7F4]">
            <CheckCircle2 className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
            <span>
              {copy.currentGoalTemplate.replace("{title}", dreamJob.title)}
            </span>
          </div>
        )}
      </header>

      {upgradeRequired && (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-[#0F766E] bg-[#FFFFFF] px-4 py-3 text-xs text-[#111315]">
          <span className="font-semibold">{copy.upgradeNotice}</span>
          <Link
            href="/pricing"
            className="inline-flex min-h-9 items-center bg-[#111315] px-4 font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E]"
          >
            {copy.upgradeCta}
          </Link>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800"
        >
          {errorMsg}
        </div>
      )}

      {/* Search + Compact Filters */}
      <section className="grid gap-3 border border-[#111315]/15 bg-[#FFFFFF] p-4 md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#111315]/45"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            className="min-h-11 w-full border border-[#111315]/20 bg-white pe-3 ps-9 text-sm text-[#111315] placeholder:text-[#111315]/45 focus:border-[#0F766E] focus:outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <select
            aria-label={copy.allModes}
            value={workModeFilter}
            onChange={(e) => setWorkModeFilter(e.target.value)}
            className="min-h-11 w-full border border-[#111315]/20 bg-white px-3 text-sm font-semibold text-[#111315] focus:border-[#0F766E] focus:outline-none"
          >
            <option value="all">{copy.allModes}</option>
            <option value="remote">{copy.workModes.remote}</option>
            <option value="hybrid">{copy.workModes.hybrid}</option>
            <option value="onsite">{copy.workModes.onsite}</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            aria-label={copy.allLevels}
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="min-h-11 w-full border border-[#111315]/20 bg-white px-3 text-sm font-semibold text-[#111315] focus:border-[#0F766E] focus:outline-none"
          >
            <option value="all">{copy.allLevels}</option>
            <option value="beginner">{copy.difficulties.beginner}</option>
            <option value="intermediate">{copy.difficulties.intermediate}</option>
            <option value="advanced">{copy.difficulties.advanced}</option>
          </select>
        </div>
      </section>

      {/* Catalog Grid */}
      {jobsList.length === 0 ? (
        <div className="border border-dashed border-[#0F766E] bg-[#FFFFFF] p-8 text-center">
          <p className="text-sm font-medium text-[#111315]/75">{copy.emptyTitle}</p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-4 min-h-10 cursor-pointer bg-[#111315] px-5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E]"
          >
            {copy.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {jobsList.map((job) => {
            const isActiveGoal = dreamJob?.slug === job.slug;
            return (
              <article
                key={job.slug}
                className={cn(
                  "flex flex-col justify-between border p-5 transition-colors",
                  isActiveGoal
                    ? "border-2 border-[#111315] bg-white"
                    : "border-[#111315]/15 bg-[#FFFFFF] hover:border-[#111315] hover:bg-white"
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="border border-[#111315]/15 bg-[#F8F7F4] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#111315]">
                      {job.field.name}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#0F766E]">
                      <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                      {copy.demandLabel}: {job.demandScore}%
                    </span>
                  </div>

                  <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold uppercase leading-tight text-[#111315]">
                    {job.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#111315]/75">
                    {job.summary}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5 text-[11px] font-mono">
                    <span className="bg-[#0F766E]/15 px-2 py-1 font-bold text-[#111315]">
                      {job.salaryMinTnd}–{job.salaryMaxTnd} {copy.salaryUnit}
                    </span>
                    <span className="border border-[#111315]/15 bg-white px-2 py-1 text-[#111315]">
                      {copy.workModes[job.workMode]}
                    </span>
                    <span className="border border-[#111315]/15 bg-white px-2 py-1 text-[#111315]">
                      {copy.difficulties[job.difficulty]}
                    </span>
                    {job.skillCount > 0 && (
                      <span className="border border-[#111315]/15 bg-white px-2 py-1 text-[#111315]">
                        {copy.skillsCountTemplate.replace(
                          "{count}",
                          String(job.skillCount)
                        )}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#111315]/10 pt-3">
                  <Link
                    href={`/jobs/${job.slug}`}
                    className="inline-flex min-h-9 items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#111315] hover:text-[#0F766E]"
                  >
                    <span>{copy.viewDetailBtn}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 rtl:rotate-180"
                      aria-hidden="true"
                    />
                  </Link>

                  <button
                    type="button"
                    disabled={isActiveGoal || lockingSlug === job.slug}
                    onClick={() => handleSetDreamJob(job.slug)}
                    className={cn(
                      "inline-flex min-h-9 cursor-pointer items-center gap-1.5 px-3.5 text-xs font-bold uppercase tracking-wider transition-colors",
                      isActiveGoal
                        ? "bg-[#0F766E] text-[#F8F7F4]"
                        : "bg-[#111315] text-[#F8F7F4] hover:bg-[#0F766E] disabled:opacity-60"
                    )}
                  >
                    <Target className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {isActiveGoal ? copy.activeGoalBadge : copy.setGoalBtn}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
