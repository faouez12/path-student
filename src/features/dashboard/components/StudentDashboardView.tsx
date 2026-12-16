"use client";

import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Circle,
  Lock,
  Play,
  Sparkles,
  Swords,
  Target,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/server/i18n/locale";
import type { DashboardCopy } from "../copy";
import { type RadarPoint, SkillRadarChart } from "./SkillRadarChart";

type ReadinessResponse = {
  dreamJob: { id: string; slug: string; title: string } | null;
  readinessPct: number;
  unlocksInternshipApply: boolean;
  lowScoreAlert: boolean;
  encouragementMessage: string | null;
  radar: RadarPoint[];
  backupJobs: Array<{ slug: string; title: string; reason: string }>;
};

type QuestSummary = {
  id: string;
  slug: string;
  title: string;
  xpReward: number;
  estimatedMinutes: number;
  attemptsCount: number;
  skill: { slug: string; name: string };
};

type RoadmapSummaryItem = {
  id: string;
  academicYear: number;
  semester: number;
  status: string;
  skill: { name: string };
  course: { title: string } | null;
};

type InternshipSummary = {
  id: string;
  title: string;
  city: string;
  workMode: string;
  company: { name: string };
  matchScorePct: number | null;
};

export function StudentDashboardView({
  locale,
  copy,
}: {
  locale: SupportedLocale;
  copy: DashboardCopy;
}) {
  const { data: session, isPending } = useSession();

  const [readiness, setReadiness] = useState<ReadinessResponse | null>(null);
  const [nextQuest, setNextQuest] = useState<QuestSummary | null>(null);
  const [roadmapItems, setRoadmapItems] = useState<RoadmapSummaryItem[]>([]);
  const [internships, setInternships] = useState<InternshipSummary[]>([]);

  useEffect(() => {
    if (!session?.user) return;
    let cancelled = false;

    Promise.all([
      apiFetch<ReadinessResponse>(`/api/student/readiness?locale=${locale}`),
      apiFetch<{ quests: QuestSummary[] }>(`/api/quests?locale=${locale}`),
      apiFetch<{ items: RoadmapSummaryItem[] }>(
        `/api/student/roadmap?locale=${locale}`
      ),
      apiFetch<{ items: InternshipSummary[] }>(
        `/api/internships?locale=${locale}`
      ),
    ])
      .then(([r, q, rm, int]) => {
        if (cancelled) return;
        setReadiness(r);
        const untested =
          q.quests.find((item) => item.attemptsCount === 0) ?? q.quests[0] ?? null;
        setNextQuest(untested);
        setRoadmapItems(rm.items.slice(0, 4));
        setInternships(int.items.slice(0, 3));
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [locale, session?.user]);

  if (!isPending && !session?.user) {
    return (
      <div className="mx-auto max-w-xl py-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-900">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
          {copy.authTitle}
        </h1>
        <p className="mt-2 text-sm text-slate-600">{copy.authDesc}</p>
        <Link
          href="/login"
          className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-[#0F172A] px-5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          {copy.signInBtn}
        </Link>
      </div>
    );
  }

  if (!readiness) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
        <div className="grid gap-4 md:grid-cols-2">
          <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      </div>
    );
  }

  if (!readiness.dreamJob) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center">
        <Target className="mx-auto h-10 w-10 text-indigo-600" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
          {copy.noGoalTitle}
        </h1>
        <p className="mt-2 text-sm text-slate-600">{copy.noGoalDesc}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/onboarding"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0F172A] px-5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <span>{copy.noGoalCta}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  const gapTo70 = Math.max(0, 70 - readiness.readinessPct);

  return (
    <div className="space-y-6">
      {/* Top Progress Banner matching blueprint wireframe */}
      <section className="rounded-2xl border border-slate-200 bg-slate-900 p-5 text-white sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {copy.eyebrow}
            </p>
            <h1 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">
              {copy.goalLabel}: {readiness.dreamJob.title}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={cn(
                "rounded-full px-3 py-1 text-xs font-bold",
                readiness.unlocksInternshipApply
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "bg-indigo-500/20 text-indigo-200"
              )}
            >
              {readiness.unlocksInternshipApply
                ? copy.unlockedBadge
                : copy.lockedBadgeTemplate.replace("{gap}", String(gapTo70))}
            </span>
            <span className="font-mono text-2xl font-extrabold text-[#FACC15]">
              {readiness.readinessPct}%
            </span>
          </div>
        </div>

        <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500",
              readiness.readinessPct >= 70 ? "bg-emerald-500" : "bg-indigo-500"
            )}
            style={{ width: `${Math.min(100, readiness.readinessPct)}%` }}
          />
        </div>
      </section>

      {readiness.lowScoreAlert && readiness.encouragementMessage && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs font-medium text-amber-950">
          <p>{readiness.encouragementMessage}</p>
          {readiness.backupJobs.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {readiness.backupJobs.map((backup) => (
                <Link
                  key={backup.slug}
                  href={`/jobs/${backup.slug}`}
                  className="inline-flex rounded-lg bg-white px-2.5 py-1 font-bold text-slate-900 shadow-xs hover:bg-amber-100"
                >
                  {backup.title}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main 2x2 Cockpit Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Card 1: Next Quest */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600">
              <Swords className="h-4 w-4" aria-hidden="true" />
              <span>{copy.nextQuestTitle}</span>
            </div>

            {nextQuest ? (
              <div className="mt-4">
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                  {nextQuest.skill.name}
                </span>
                <h2 className="mt-2 text-xl font-extrabold text-slate-900">
                  {nextQuest.title}
                </h2>
                <p className="mt-1 font-mono text-xs text-slate-500">
                  ~{nextQuest.estimatedMinutes} min
                </p>

                <Link
                  href={`/quests/${nextQuest.slug}`}
                  className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0F172A] px-5 text-sm font-bold text-white hover:bg-slate-800"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {copy.startQuestTemplate.replace(
                      "{xp}",
                      String(nextQuest.xpReward)
                    )}
                  </span>
                </Link>
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-600">{copy.nextQuestEmpty}</p>
            )}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-xs text-slate-600">{copy.examinerPrompt}</span>
            <Link
              href="/examiner"
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:underline"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.examinerBtn}</span>
            </Link>
          </div>
        </section>

        {/* Card 2: Skill Radar */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
              {copy.radarTitle}
            </h2>
            <Link
              href="/gaps"
              className="text-xs font-bold text-indigo-700 hover:underline"
            >
              Gap Report
            </Link>
          </div>

          {readiness.radar.some((item) => item.achievedLevel > 0) ? (
            <div className="mt-2">
              <SkillRadarChart
                data={readiness.radar}
                achievedLabel={copy.radarAchieved}
                requiredLabel={copy.radarRequired}
              />
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-600">
              {copy.radarEmpty}
            </div>
          )}
        </section>

        {/* Card 3: Roadmap This Term */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
              {copy.roadmapTitle}
            </h2>
            <Link
              href="/roadmap"
              className="text-xs font-bold text-indigo-700 hover:underline"
            >
              {copy.roadmapAllBtn}
            </Link>
          </div>

          {roadmapItems.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-center">
              <p className="text-xs text-slate-600">{copy.roadmapEmpty}</p>
              <Link
                href="/quests"
                className="mt-3 inline-flex min-h-9 items-center rounded-lg bg-[#0F172A] px-3.5 text-xs font-semibold text-white"
              >
                {copy.roadmapFirstTestBtn}
              </Link>
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {roadmapItems.map((item) => {
                const isDone = item.status === "done";
                return (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {isDone ? (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-emerald-600"
                          aria-hidden="true"
                        />
                      ) : (
                        <Circle
                          className="h-4 w-4 shrink-0 text-indigo-500"
                          aria-hidden="true"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-bold text-slate-900">
                          {item.course?.title ?? item.skill.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Y{item.academicYear} · S{item.semester} · {item.skill.name}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] font-semibold uppercase text-slate-500">
                      {item.status}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Card 4: Internships For You */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-slate-600" aria-hidden="true" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                {copy.internshipsTitle}
              </h2>
            </div>
            <Link
              href="/internships"
              className="text-xs font-bold text-indigo-700 hover:underline"
            >
              {copy.internshipsAllBtn}
            </Link>
          </div>

          {internships.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-center text-xs text-slate-600">
              {copy.internshipsEmpty}
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {internships.map((offer) => (
                <li
                  key={offer.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">{offer.title}</p>
                    <p className="text-[11px] text-slate-500">
                      {offer.company.name} · {offer.city} · {offer.workMode}
                    </p>
                  </div>
                  {offer.matchScorePct !== null && (
                    <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-indigo-700">
                      {copy.internshipsMatchTemplate.replace(
                        "{pct}",
                        String(offer.matchScorePct)
                      )}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
