"use client";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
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
}: {
  slug: string;
  locale: SupportedLocale;
  copy: JobsCopy;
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
    } catch (err) {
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
        <p className="text-sm font-medium text-rose-700">{loadError}</p>
        <Link
          href="/jobs"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-300 px-4 text-xs font-semibold text-slate-800"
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
        <div className="h-6 w-48 animate-pulse rounded bg-slate-200" />
        <div className="h-10 w-80 animate-pulse rounded bg-slate-200" />
        <div className="h-32 w-full animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  const isLocked = activeGoalSlug === job.slug;

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/jobs"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
          <span>{copy.detailBack}</span>
        </Link>

        <div className="mt-4 flex flex-col justify-between gap-5 border-b border-slate-200 pb-6 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                {job.field.name}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.demandLabel}: {job.demandScore}%
              </span>
              <span className="rounded-full bg-amber-50 px-3 py-1 font-mono text-xs font-semibold text-amber-800">
                {job.salaryMinTnd}–{job.salaryMaxTnd} {copy.salaryUnit}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {job.title}
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
              {job.summary}
            </p>
          </div>

          <div className="shrink-0">
            {isLocked ? (
              <Link
                href="/quests"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white hover:bg-emerald-700"
              >
                <span>{copy.startQuestBtn}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
            ) : (
              <button
                type="button"
                disabled={locking}
                onClick={handleLockGoal}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#0F172A] px-5 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60"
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
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950">
          <span className="font-semibold">{copy.upgradeNotice}</span>
          <Link
            href="/pricing"
            className="inline-flex min-h-9 items-center rounded-lg bg-[#0F172A] px-3.5 font-bold text-white"
          >
            {copy.upgradeCta}
          </Link>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
        >
          {actionError}
        </div>
      )}

      {/* Daily Tasks + Required Skills */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-6 lg:col-span-5">
          <h2 className="text-base font-bold text-slate-900">
            {copy.dailyTasksTitle}
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
            {job.dailyTasks.map((task) => (
              <li key={task} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <span>{task}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <h2 className="text-base font-bold text-slate-900">
            {copy.requiredSkillsTitle}
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {job.skills.map((skill) => (
              <div
                key={skill.id}
                className="rounded-xl border border-slate-200 bg-white p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900">
                    {skill.name}
                  </span>
                  {skill.isCore && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                      <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                      {copy.coreSkillBadge}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-600">{skill.description}</p>
                <div className="mt-3 flex items-center justify-between text-[11px] font-semibold text-slate-500">
                  <span>
                    {copy.targetLevelTemplate.replace(
                      "{level}",
                      String(skill.requiredLevel)
                    )}
                  </span>
                  <span className={cn("font-mono text-slate-700")}>
                    {skill.category}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Backup Jobs */}
      {job.backupJobs.length > 0 && (
        <section className="border-t border-slate-200 pt-6">
          <h2 className="text-lg font-bold text-slate-900">
            {copy.backupJobsTitle}
          </h2>
          <p className="mt-1 text-xs text-slate-600">{copy.backupJobsSubtitle}</p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {job.backupJobs.map((backup) => (
              <Link
                key={backup.slug}
                href={`/jobs/${backup.slug}`}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-900 hover:bg-slate-50"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      {backup.title}
                    </h3>
                    <span className="font-mono text-xs font-semibold text-emerald-700">
                      {backup.demandScore}%
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">{backup.reason}</p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-slate-900">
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
