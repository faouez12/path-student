"use client";

import {
  ArrowRight,
  CheckCircle2,
  Compass,
  PlayCircle,
  Search,
  TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import { AuthPromptModal } from "@/components/ui/auth-prompt-modal";
import { TravelCard } from "@/components/ui/card-7";
import { getJobCoverImage } from "@/features/roadmaps/domain-media";
import { Link } from "@/i18n/navigation";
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
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingGoalSlug, setPendingGoalSlug] = useState<string | null>(null);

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

  async function handleSetDreamJob(jobSlug: string, skipAuthCheck = false) {
    if (!skipAuthCheck && !session?.user) {
      setPendingGoalSlug(jobSlug);
      setAuthModalOpen(true);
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
        setPendingGoalSlug(jobSlug);
        setAuthModalOpen(true);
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
      </header>

      {/* Active Dream Job Pinned ABOVE Search Bar & All Cards */}
      {dreamJob && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-[#0F766E] bg-[#111315] p-6 text-[#F8F7F4] shadow-xl">
          <div className="space-y-1.5">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#5EEAD4]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Your Active Dream Job</span>
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase leading-tight sm:text-4xl">
              {dreamJob.title}
            </h2>
            <p className="text-xs text-[#F8F7F4]/70">
              Open your personalized roadmap with direct video lessons built for this role.
            </p>
          </div>
          <Link
            href={`/jobs/${dreamJob.slug}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#0F766E] px-5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#14B8A6]"
          >
            <PlayCircle className="h-4 w-4" aria-hidden="true" />
            <span>Open Roadmap & Videos</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </Link>
        </section>
      )}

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
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {jobsList.map((job) => {
            const isActiveGoal = dreamJob?.slug === job.slug;
            return (
              <TravelCard
                key={job.slug}
                imageUrl={getJobCoverImage(job.field.slug, job.slug)}
                imageAlt={job.title}
                badge={
                  isActiveGoal
                    ? copy.activeGoalBadge
                    : `${copy.demandLabel} ${job.demandScore}%`
                }
                logo={
                  isActiveGoal ? (
                    <CheckCircle2 className="h-5 w-5 text-[#5EEAD4]" aria-hidden="true" />
                  ) : (
                    <Compass className="h-5 w-5 text-white/90" aria-hidden="true" />
                  )
                }
                topRight={
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/45 px-2.5 py-1 font-mono text-[10px] font-bold text-white backdrop-blur-sm">
                    <TrendingUp className="h-3 w-3 text-[#5EEAD4]" aria-hidden="true" />
                    {job.demandScore}%
                  </span>
                }
                title={job.title}
                location={`${job.field.name} · ${copy.workModes[job.workMode]} · ${copy.difficulties[job.difficulty]}`}
                overview={job.summary}
                price={`${job.salaryMinTnd}–${job.salaryMaxTnd}`}
                pricePeriod={copy.salaryUnit}
                actionLabel={
                  isActiveGoal
                    ? copy.viewDetailBtn
                    : lockingSlug === job.slug
                      ? "Saving..."
                      : copy.setGoalBtn
                }
                actionHref={isActiveGoal ? `/jobs/${job.slug}` : undefined}
                onBookNow={() => {
                  if (!isActiveGoal) {
                    void handleSetDreamJob(job.slug);
                  }
                }}
                className={cn(isActiveGoal && "ring-2 ring-[#0F766E]")}
              />
            );
          })}
        </div>
      )}

      <AuthPromptModal
        open={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          setPendingGoalSlug(null);
        }}
        title="Sign in to save"
        subtitle="Use your email and password or continue with Google to save your Dream Job."
        onSuccess={async () => {
          if (pendingGoalSlug) {
            await handleSetDreamJob(pendingGoalSlug, true);
            setPendingGoalSlug(null);
          }
        }}
      />
    </div>
  );
}
