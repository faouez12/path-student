"use client";

import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  UserCheck,
  Wrench,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/server/i18n/locale";
import type { GapsCopy } from "../copy";

type GapItem = {
  skillId: string;
  slug: string;
  name: string;
  requiredLevel: number;
  achievedLevel: number;
  isCore: boolean;
  verificationStatus: "untested" | "ai_assessed" | "mentor_verified";
  recommendedCourse: {
    id: string;
    title: string;
    provider: string;
    durationWeeks: number;
  } | null;
};

type GapsResponse = {
  dreamJob: { id: string; slug: string; title: string } | null;
  readinessPct: number;
  lowScoreAlert: boolean;
  encouragementMessage: string | null;
  gaps: GapItem[];
  backupJobs: Array<{ slug: string; title: string; reason: string }>;
};

export function GapReportView({
  locale,
  copy,
}: {
  locale: SupportedLocale;
  copy: GapsCopy;
}) {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [report, setReport] = useState<GapsResponse | null>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!session?.user) return;
    let cancelled = false;
    apiFetch<GapsResponse>(`/api/student/gaps?locale=${locale}`)
      .then((res) => {
        if (!cancelled) setReport(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [locale, session?.user]);

  async function handleFixIt() {
    setGenerating(true);
    try {
      await apiFetch(`/api/student/roadmap?locale=${locale}`, {
        method: "POST",
      });
      router.push("/roadmap");
    } finally {
      setGenerating(false);
    }
  }

  if (!isPending && !session?.user) {
    return (
      <div className="py-10 text-center">
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center rounded-xl bg-[#0F172A] px-5 text-sm font-semibold text-white"
        >
          Sign in
        </Link>
      </div>
    );
  }

  if (!report) {
    return <div className="h-48 animate-pulse rounded-2xl bg-slate-100" />;
  }

  if (!report.dreamJob) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center">
        <h1 className="text-xl font-extrabold text-slate-900">{copy.noGoalTitle}</h1>
        <Link
          href="/jobs"
          className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-[#0F172A] px-5 text-sm font-semibold text-white"
        >
          {copy.noGoalCta}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            {copy.eyebrow}
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {copy.title}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">{copy.subtitle}</p>
        </div>

        <span className="rounded-2xl bg-slate-900 px-4 py-2 font-mono text-xl font-extrabold text-[#FACC15]">
          {report.readinessPct}%
        </span>
      </header>

      {report.lowScoreAlert && report.encouragementMessage && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
          <div className="flex items-start gap-2 font-semibold">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span>{report.encouragementMessage}</span>
          </div>
          {report.backupJobs.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="font-bold">{copy.backupTitle}</span>
              {report.backupJobs.map((job) => (
                <Link
                  key={job.slug}
                  href={`/jobs/${job.slug}`}
                  className="rounded-lg bg-white px-2.5 py-1 font-bold text-slate-900 shadow-xs hover:bg-amber-100"
                >
                  {job.title}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {report.gaps.length === 0 ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
          <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-extrabold text-emerald-950">
            {copy.allClosedTitle}
          </h2>
          <p className="mt-1 text-xs text-emerald-800">{copy.allClosedDesc}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {report.gaps.map((gap) => (
            <article
              key={gap.skillId}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-slate-900">{gap.name}</h2>
                  {gap.isCore && (
                    <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                      {copy.coreBadge}
                    </span>
                  )}
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                      gap.verificationStatus === "mentor_verified"
                        ? "bg-emerald-50 text-emerald-700"
                        : gap.verificationStatus === "ai_assessed"
                          ? "bg-indigo-50 text-indigo-700"
                          : "bg-slate-100 text-slate-600"
                    )}
                  >
                    {gap.verificationStatus === "mentor_verified" && (
                      <UserCheck className="h-3 w-3" aria-hidden="true" />
                    )}
                    {gap.verificationStatus === "ai_assessed" && (
                      <Bot className="h-3 w-3" aria-hidden="true" />
                    )}
                    {gap.verificationStatus === "mentor_verified"
                      ? copy.statusMentor
                      : gap.verificationStatus === "ai_assessed"
                        ? copy.statusAi
                        : copy.statusUntested}
                  </span>
                </div>

                <p className="font-mono text-xs font-semibold text-slate-600">
                  {copy.currentVsTargetTemplate
                    .replace("{current}", String(gap.achievedLevel))
                    .replace("{target}", String(gap.requiredLevel))}
                </p>

                {gap.recommendedCourse && (
                  <p className="text-xs text-slate-600">
                    {copy.recommendedCourseTemplate
                      .replace("{title}", gap.recommendedCourse.title)
                      .replace("{provider}", gap.recommendedCourse.provider)
                      .replace(
                        "{weeks}",
                        String(gap.recommendedCourse.durationWeeks)
                      )}
                  </p>
                )}
              </div>

              <button
                type="button"
                disabled={generating}
                onClick={handleFixIt}
                className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-4 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{generating ? copy.generatingPlan : copy.fixItBtn}</span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
