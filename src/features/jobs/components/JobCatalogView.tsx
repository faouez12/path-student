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
    } catch (err) {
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
      <header className="border-b border-slate-200 pb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
          {copy.eyebrow}
        </p>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {copy.title}
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600">{copy.subtitle}</p>

        {dreamJob && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            <span>
              {copy.currentGoalTemplate.replace("{title}", dreamJob.title)}
            </span>
          </div>
        )}
      </header>

      {upgradeRequired && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950">
          <span className="font-semibold">{copy.upgradeNotice}</span>
          <Link
            href="/pricing"
            className="inline-flex min-h-9 items-center rounded-lg bg-[#0F172A] px-3.5 font-bold text-white hover:bg-slate-800"
          >
            {copy.upgradeCta}
          </Link>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
        >
          {errorMsg}
        </div>
      )}

      {/* Search + Compact Filters */}
      <section className="grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white pe-3 ps-9 text-sm text-slate-900 placeholder:text-slate-400"
          />
        </div>

        <div className="md:col-span-3">
          <select
            aria-label={copy.allModes}
            value={workModeFilter}
            onChange={(e) => setWorkModeFilter(e.target.value)}
            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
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
            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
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
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
          <p className="text-sm font-medium text-slate-600">{copy.emptyTitle}</p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-4 min-h-10 cursor-pointer rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white"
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
                  "flex flex-col justify-between rounded-2xl border p-5 transition-shadow hover:shadow-md",
                  isActiveGoal
                    ? "border-emerald-500 bg-emerald-50/35"
                    : "border-slate-200 bg-white"
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                      {job.field.name}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                      {copy.demandLabel}: {job.demandScore}%
                    </span>
                  </div>

                  <h2 className="mt-3 text-lg font-bold text-slate-900">
                    {job.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {job.summary}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5 text-[11px] font-medium">
                    <span className="rounded-md bg-amber-50 px-2 py-1 font-mono font-semibold text-amber-800">
                      {job.salaryMinTnd}–{job.salaryMaxTnd} {copy.salaryUnit}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-1 text-slate-700">
                      {copy.workModes[job.workMode]}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-1 text-slate-700">
                      {copy.difficulties[job.difficulty]}
                    </span>
                    {job.skillCount > 0 && (
                      <span className="rounded-md bg-slate-100 px-2 py-1 text-slate-700">
                        {copy.skillsCountTemplate.replace(
                          "{count}",
                          String(job.skillCount)
                        )}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <Link
                    href={`/jobs/${job.slug}`}
                    className="inline-flex min-h-9 items-center gap-1 text-xs font-bold text-slate-900 hover:text-amber-700"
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
                      "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors",
                      isActiveGoal
                        ? "bg-emerald-600 text-white"
                        : "bg-[#0F172A] text-white hover:bg-slate-800 disabled:opacity-60"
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
