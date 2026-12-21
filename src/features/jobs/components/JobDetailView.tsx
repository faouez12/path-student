"use client";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Target,
  TrendingUp,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  getRoadmapsByDomain,
  getUnifiedRoadmapEntry,
} from "@/features/roadmaps/catalog";
import {
  RoadmapDetailView,
  type DetailCopy,
} from "@/features/roadmaps/components/RoadmapDetailView";
import { Link, useRouter } from "@/i18n/navigation";
import { ApiClientError, apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import type { SupportedLocale } from "@/server/i18n/locale";
import type { JobsCopy } from "../copy";

type JobDetailPayload = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  dailyTasks: string[];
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
  skills: Array<{
    id: string;
    slug: string;
    category: string;
    name: string;
    description: string;
    requiredLevel: number;
    weight: number;
    isCore: boolean;
  }>;
  backupJobs: Array<{
    slug: string;
    title: string;
    demandScore: number;
    reason: string;
  }>;
};

export function JobDetailView({
  slug,
  locale,
  copy,
  detailCopy,
}: {
  slug: string;
  locale: SupportedLocale;
  copy: JobsCopy;
  detailCopy: DetailCopy;
}) {
  const router = useRouter();
  const { data: session } = useSession();

  const [job, setJob] = useState<JobDetailPayload | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeGoalSlug, setActiveGoalSlug] = useState<string | null>(null);
  const [locking, setLocking] = useState(false);
  const [upgradeRequired, setUpgradeRequired] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ job: JobDetailPayload }>(`/api/jobs/${slug}?locale=${locale}`)
      .then((res) => {
        if (!cancelled) setJob(res.job);
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : "Failed to load job");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [locale, slug]);

  useEffect(() => {
    if (!session?.user) return;
    let cancelled = false;
    apiFetch<{ dreamJob: { slug: string } | null }>(
      `/api/student/goal?locale=${locale}`
    )
      .then((res) => {
        if (!cancelled) setActiveGoalSlug(res.dreamJob?.slug ?? null);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [locale, session?.user]);

  const matchedRoadmap = useMemo(() => {
    const exact = getUnifiedRoadmapEntry(slug);
    if (exact) return exact;

    const aliasMap: Record<string, string> = {
      "backend-api-developer": "backend-developer",
      "ai-llm-engineer": "ai-engineer",
      "devops-cloud-engineer": "devops-engineer",
      "junior-cyber-security-analyst": "cyber-security",
      "qa-automation-engineer": "qa-engineer",
      "data-analyst": "data-bi-analyst",
      "digital-marketer": "digital-marketing-specialist",
      "accountant": "accountant-financial-reporting",
      "economist": "macroeconomics-policy-analyst",
    };
    if (aliasMap[slug]) {
      const aliased = getUnifiedRoadmapEntry(aliasMap[slug]);
      if (aliased) return aliased;
    }

    const fieldSlug = job?.field.slug ?? "";
    const domain = fieldSlug.includes("econ") || fieldSlug.includes("fin") || fieldSlug.includes("account")
      ? "economics"
      : fieldSlug.includes("manage") || fieldSlug.includes("market")
        ? "management"
        : "it";
    return getRoadmapsByDomain(domain)[0];
  }, [job?.field, slug]);

  async function handleLockGoal() {
    if (!session?.user) {
      router.push("/signup");
      return;
    }

    setActionError(null);
    setUpgradeRequired(false);
    setLocking(true);
    try {
      const res = await apiFetch<{ dreamJob: { slug: string } }>(
        `/api/student/goal?locale=${locale}`,
        {
          method: "POST",
          body: JSON.stringify({ jobSlug: slug }),
        }
      );
      setActiveGoalSlug(res.dreamJob.slug);
      window.dispatchEvent(new CustomEvent("pathstudent:goal-updated"));
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.push("/login");
        return;
      }
      if (err instanceof ApiClientError && err.status === 402) {
        setUpgradeRequired(true);
      } else {
        setActionError(err instanceof Error ? err.message : "Could not lock goal.");
      }
    } finally {
      setLocking(false);
    }
  }

  if (loadError) {
    return (
      <div className="space-y-4 py-8">
        <p className="text-sm font-semibold text-rose-700">{loadError}</p>
        <Link
          href="/jobs"
          className="inline-flex min-h-10 items-center gap-1.5 border border-[#111315]/25 bg-[#FFFFFF] px-4 text-xs font-bold uppercase text-[#111315]"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          <span>{copy.detailBack}</span>
        </Link>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="space-y-4 py-8">
        <div className="h-8 w-52 animate-pulse bg-[#FFFFFF]" />
        <div className="h-12 w-80 animate-pulse bg-[#FFFFFF]" />
        <div className="h-40 w-full animate-pulse bg-[#FFFFFF]" />
      </div>
    );
  }

  const isLocked = activeGoalSlug === job.slug;

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/jobs"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F766E] hover:text-[#111315]"
        >
          <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
          <span>{copy.detailBack}</span>
        </Link>

        <div className="mt-4 flex flex-col justify-between gap-5 border-b border-[#111315]/15 pb-6 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span className="border border-[#111315]/20 bg-[#FFFFFF] px-3 py-1 font-bold uppercase text-[#111315]">
                {job.field.name}
              </span>
              <span className="inline-flex items-center gap-1 bg-[#0F766E] px-3 py-1 font-bold text-[#F8F7F4]">
                <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.demandLabel}: {job.demandScore}%
              </span>
              <span className="border border-[#111315]/20 bg-[#FFFFFF] px-3 py-1 font-bold text-[#111315]">
                {job.salaryMinTnd}–{job.salaryMaxTnd} {copy.salaryUnit}
              </span>
            </div>

            <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold uppercase tracking-[-0.02em] text-[#111315] sm:text-5xl">
              {job.title}
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#111315]/75 sm:text-base">
              {job.summary}
            </p>
          </div>

          <div className="shrink-0">
            {isLocked ? (
              <Link
                href="/quests"
                className="inline-flex min-h-11 items-center gap-2 bg-[#0F766E] px-6 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#111315]"
              >
                <span>{copy.startQuestBtn}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
            ) : (
              <button
                type="button"
                disabled={locking}
                onClick={handleLockGoal}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 bg-[#111315] px-6 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E] disabled:opacity-60"
              >
                <Target className="h-4 w-4" aria-hidden="true" />
                <span>
                  {session?.user ? copy.setGoalBtn : copy.signInToLock}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {upgradeRequired && (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-[#0F766E] bg-[#FFFFFF] px-4 py-3 text-xs text-[#111315]">
          <span className="font-semibold">{copy.upgradeNotice}</span>
          <Link
            href="/pricing"
            className="inline-flex min-h-9 items-center bg-[#111315] px-4 font-bold uppercase tracking-wider text-[#F8F7F4]"
          >
            {copy.upgradeCta}
          </Link>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800"
        >
          {actionError}
        </div>
      )}

      {/* Direct Interactive Video Roadmap (Top — same clean experience as /tracks/it) */}
      {matchedRoadmap && (
        <section className="space-y-3 border-t border-[#111315]/15 pt-6">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0F766E]">
            Direct Learning Roadmap · Click any title to watch the video
          </p>
          <RoadmapDetailView
            key={matchedRoadmap.slug}
            entry={matchedRoadmap}
            locale={locale}
            copy={detailCopy}
          />
        </section>
      )}

      {/* Daily Tasks + Required Skills (Bottom) */}
      <div className="grid gap-6 border-t border-[#111315]/15 pt-6 lg:grid-cols-12">
        <section className="border border-[#111315]/15 bg-[#FFFFFF] p-6 lg:col-span-5">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#111315]">
            {copy.dailyTasksTitle}
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-[#111315]/85">
            {job.dailyTasks.map((task) => (
              <li key={task} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                  aria-hidden="true"
                />
                <span>{task}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="border border-[#111315]/15 bg-[#FFFFFF] p-6 lg:col-span-7">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#111315]">
            {copy.requiredSkillsTitle}
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {job.skills.map((skill) => (
              <div
                key={skill.id}
                className="border border-[#111315]/15 bg-white p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#111315]">
                    {skill.name}
                  </span>
                  {skill.isCore && (
                    <span className="inline-flex items-center gap-1 bg-[#111315] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#F8F7F4]">
                      <ShieldCheck className="h-3 w-3 text-[#0F766E]" aria-hidden="true" />
                      {copy.coreSkillBadge}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#111315]/70">{skill.description}</p>
                <div className="mt-3 flex items-center justify-between font-mono text-[11px] font-bold text-[#0F766E]">
                  <span>
                    {copy.targetLevelTemplate.replace(
                      "{level}",
                      String(skill.requiredLevel)
                    )}
                  </span>
                  <span className="uppercase">{skill.category}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Backup Jobs */}
      {job.backupJobs.length > 0 && (
        <section className="border-t border-[#111315]/15 pt-6">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#111315]">
            {copy.backupJobsTitle}
          </h2>
          <p className="mt-1 text-xs text-[#111315]/70">{copy.backupJobsSubtitle}</p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {job.backupJobs.map((backup) => (
              <Link
                key={backup.slug}
                href={`/jobs/${backup.slug}`}
                className="flex flex-col justify-between border border-[#111315]/20 bg-[#FFFFFF] p-4 transition-colors hover:border-[#111315] hover:bg-white"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#111315]">
                      {backup.title}
                    </h3>
                    <span className="font-mono text-xs font-bold text-[#0F766E]">
                      {backup.demandScore}%
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#111315]/70">{backup.reason}</p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#111315]">
                  <span>{copy.viewDetailBtn}</span>
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
