"use client";

import { ArrowRight, ShieldCheck } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  type RadarPoint,
  SkillRadarChart,
} from "@/features/dashboard/components/SkillRadarChart";
import { Link } from "@/i18n/navigation";
import { apiFetch } from "@/lib/api";
import type { SupportedLocale } from "@/server/i18n/locale";
import type { ResultsCopy } from "../copy";

type StoredAttempt = {
  attempt: {
    id: string;
    totalScore: number;
    maxScore: number;
    scorePct: number;
    xpAwarded: number;
    integrityScore: number;
  };
  feedback: Array<{
    taskId: string;
    score: number;
    maxScore: number;
    feedback: string;
  }>;
};

function subscribeNoop() {
  return () => {};
}

export function AttemptResultView({
  attemptId,
  locale,
  copy,
}: {
  attemptId: string;
  locale: SupportedLocale;
  copy: ResultsCopy;
}) {
  const rawStored = useSyncExternalStore(
    subscribeNoop,
    () =>
      typeof window === "undefined"
        ? null
        : window.sessionStorage.getItem(`questAttempt:${attemptId}`),
    () => null
  );

  const stored = rawStored ? (JSON.parse(rawStored) as StoredAttempt) : null;

  const [readiness, setReadiness] = useState<{
    readinessPct: number;
    radar: RadarPoint[];
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ readinessPct: number; radar: RadarPoint[] }>(
      `/api/student/readiness?locale=${locale}`
    )
      .then((res) => {
        if (!cancelled) setReadiness(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [locale]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="rounded-2xl bg-slate-900 p-6 text-white">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-bold text-indigo-200">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.aiBadge}
          </span>
          {stored && (
            <span className="rounded-full bg-emerald-500/20 px-3 py-1 font-mono text-xs font-bold text-emerald-300">
              {copy.integrityBadgeTemplate.replace(
                "{score}",
                String(stored.attempt.integrityScore)
              )}
            </span>
          )}
        </div>

        <p className="mt-3 text-xs font-bold uppercase tracking-wider text-slate-400">
          {copy.eyebrow}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{copy.title}</h1>

        {stored && (
          <p className="mt-2 font-mono text-sm font-bold text-[#FACC15]">
            {copy.scoreSummaryTemplate
              .replace("{score}", String(stored.attempt.totalScore))
              .replace("{max}", String(stored.attempt.maxScore))
              .replace("{pct}", String(stored.attempt.scorePct))
              .replace("{xp}", String(stored.attempt.xpAwarded))}
          </p>
        )}

        {readiness && (
          <p className="mt-2 text-xs font-semibold text-emerald-300">
            {copy.readinessTitleTemplate.replace(
              "{pct}",
              String(readiness.readinessPct)
            )}
          </p>
        )}
      </header>

      {readiness && readiness.radar.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
            {copy.radarHeading}
          </h2>
          <div className="mt-2">
            <SkillRadarChart
              data={readiness.radar}
              achievedLabel={copy.radarAchieved}
              requiredLabel={copy.radarRequired}
            />
          </div>
        </section>
      )}

      {stored && stored.feedback.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="text-base font-bold text-slate-900">
            {copy.feedbackHeading}
          </h2>
          {stored.feedback.map((item, idx) => (
            <div
              key={item.taskId}
              className="rounded-xl border border-slate-200 bg-white p-4 text-xs"
            >
              <div className="flex items-center justify-between font-bold text-slate-900">
                <span>#{idx + 1}</span>
                <span className="font-mono text-indigo-700">
                  {item.score}/{item.maxScore}
                </span>
              </div>
              <p className="mt-1.5 text-slate-600">{item.feedback}</p>
            </div>
          ))}
        </section>
      )}

      <div className="flex flex-wrap gap-3">
        <Link
          href="/gaps"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0F172A] px-5 text-sm font-bold text-white hover:bg-slate-800"
        >
          <span>{copy.fixGapsBtn}</span>
          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        </Link>
        <Link
          href="/dashboard"
          className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          {copy.backDashboard}
        </Link>
      </div>
    </div>
  );
}
