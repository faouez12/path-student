"use client";

import gsap from "gsap";
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Circle,
  Compass,
  Flame,
  Lock,
  Map as MapIcon,
  Play,
  Sparkles,
  Swords,
  Target,
  TrendingUp,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { ApiClientError, apiFetch } from "@/lib/api";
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

type PortfolioSummary = {
  student: { xp: number; streakDays: number };
  badges: Array<{ code: string; label: string }>;
};

/**
 * Skørd Asymmetric 12-Column Bento Career Readiness Dashboard.
 */
export function StudentDashboardView({
  locale,
  copy,
}: {
  locale: SupportedLocale;
  copy: DashboardCopy;
}) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const bentoRef = useRef<HTMLDivElement>(null);

  const [readiness, setReadiness] = useState<ReadinessResponse | null>(null);
  const [nextQuest, setNextQuest] = useState<QuestSummary | null>(null);
  const [roadmapItems, setRoadmapItems] = useState<RoadmapSummaryItem[]>([]);
  const [internships, setInternships] = useState<InternshipSummary[]>([]);
  const [portfolioStats, setPortfolioStats] = useState<PortfolioSummary | null>(null);

  useEffect(() => {
    if (!session?.user) return;
    let cancelled = false;

    Promise.all([
      apiFetch<ReadinessResponse>(`/api/student/readiness?locale=${locale}`),
      apiFetch<{ quests: QuestSummary[] }>(`/api/quests?locale=${locale}`),
      apiFetch<{ items: RoadmapSummaryItem[] }>(
        `/api/student/roadmap?locale=${locale}`
      ).catch(() => ({ items: [] })),
      apiFetch<{ internships: InternshipSummary[] }>(
        `/api/internships?locale=${locale}`
      ).catch(() => ({ internships: [] })),
      apiFetch<PortfolioSummary>(`/api/student/portfolio?locale=${locale}`).catch(
        () => null
      ),
    ])
      .then(([r, q, rm, int, port]) => {
        if (cancelled) return;
        setReadiness(r);
        const untested =
          q.quests.find((item) => item.attemptsCount === 0) ?? q.quests[0] ?? null;
        setNextQuest(untested);
        setRoadmapItems(rm.items.slice(0, 5));
        setInternships(int.internships.slice(0, 4));
        setPortfolioStats(port);
      })
      .catch((err) => {
        if (err instanceof ApiClientError && err.status === 401) {
          router.push("/login");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [locale, router, session?.user]);

  useEffect(() => {
    if (!readiness || !bentoRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.from(".bento-tile", {
        opacity: 0,
        y: 18,
        duration: 0.48,
        stagger: 0.06,
        ease: "power2.out",
        clearProps: "transform",
      });
    }, bentoRef);
    return () => ctx.revert();
  }, [readiness]);

  if (!isPending && !session?.user) {
    return (
      <div className="mx-auto max-w-xl border border-[#111315]/15 bg-[#FFFFFF] p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center bg-[#111315] text-[#F8F7F4]">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-bold uppercase text-[#111315]">
          {copy.authTitle}
        </h1>
        <p className="mt-2 text-sm text-[#111315]/75">{copy.authDesc}</p>
        <Link
          href="/login"
          className="mt-6 inline-flex min-h-11 items-center bg-[#111315] px-6 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E]"
        >
          {copy.signInBtn}
        </Link>
      </div>
    );
  }

  if (!readiness) {
    return (
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="h-44 animate-pulse border border-[#111315]/10 bg-[#FFFFFF] lg:col-span-8" />
        <div className="h-44 animate-pulse border border-[#111315]/10 bg-[#0F766E]/20 lg:col-span-4" />
        <div className="h-72 animate-pulse border border-[#111315]/10 bg-[#FFFFFF] lg:col-span-7" />
        <div className="h-72 animate-pulse border border-[#111315]/10 bg-[#FFFFFF] lg:col-span-5" />
      </div>
    );
  }

  if (!readiness.dreamJob) {
    return (
      <div className="mx-auto max-w-2xl border border-[#111315]/20 bg-[#FFFFFF] p-8 text-center">
        <Target className="mx-auto h-10 w-10 text-[#0F766E]" aria-hidden="true" />
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-bold uppercase text-[#111315]">
          {copy.noGoalTitle}
        </h1>
        <p className="mt-2 text-sm text-[#111315]/75">{copy.noGoalDesc}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/onboarding"
            className="inline-flex min-h-11 items-center gap-2 bg-[#111315] px-6 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E]"
          >
            <span>{copy.noGoalCta}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  const gapTo70 = Math.max(0, 70 - readiness.readinessPct);
  const masteredCount = readiness.radar.filter(
    (item) => item.achievedLevel >= item.requiredLevel
  ).length;
  const totalRadarCount = readiness.radar.length;

  return (
    <div ref={bentoRef} className="space-y-5">
      {/* ROW 1: NORTH-STAR CHARCOAL HERO (8 COLS) + MAUVE VELOCITY & ROADMAP CARD (4 COLS) */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="bento-tile flex flex-col justify-between bg-[#111315] p-6 text-[#F8F7F4] sm:p-8 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">
                {copy.eyebrow}
              </p>
              <h1 className="mt-1.5 font-[family-name:var(--font-display)] text-3xl font-bold uppercase leading-[0.98] tracking-[-0.01em] sm:text-4xl">
                {copy.goalLabel}: {readiness.dreamJob.title}
              </h1>
            </div>

            <div className="text-end">
              <span className="font-mono text-4xl font-extrabold text-[#0F766E] sm:text-5xl">
                {readiness.readinessPct}%
              </span>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-[#F8F7F4]/65">
                {readiness.readinessPct >= 70
                  ? copy.unlockedBadge
                  : copy.lockedBadgeTemplate.replace("{gap}", String(gapTo70))}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div className="h-3 w-full overflow-hidden bg-white/10">
              <div
                className={cn(
                  "h-full transition-all duration-700",
                  readiness.readinessPct >= 70 ? "bg-[#F8F7F4]" : "bg-[#0F766E]"
                )}
                style={{ width: `${Math.min(100, readiness.readinessPct)}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                <span className="inline-flex items-center gap-1.5 border border-white/15 bg-white/5 px-3 py-1.5 text-[#F8F7F4]">
                  <Sparkles className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  {portfolioStats?.student.xp ?? 0} XP
                </span>
                <span className="inline-flex items-center gap-1.5 border border-white/15 bg-white/5 px-3 py-1.5 text-[#F8F7F4]">
                  <Flame className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  {portfolioStats?.student.streakDays ?? 0}d Streak
                </span>
                <span className="inline-flex items-center gap-1.5 border border-white/15 bg-white/5 px-3 py-1.5 text-[#F8F7F4]">
                  <Award className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  {masteredCount}/{totalRadarCount} Skills
                </span>
              </div>

              <Link
                href={`/jobs/${readiness.dreamJob.slug}`}
                className="inline-flex min-h-10 items-center gap-2 bg-[#0F766E] px-4 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] transition-colors hover:bg-[#F8F7F4] hover:text-[#111315]"
              >
                <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{readiness.dreamJob.title} Tree</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="bento-tile flex flex-col justify-between bg-[#0F766E] p-6 text-[#F8F7F4] lg:col-span-4">
          <div>
            <div className="flex items-center justify-between font-mono text-[11px] font-bold uppercase tracking-wider text-[#F8F7F4]/85">
              <span>{copy.readinessLabel}</span>
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            </div>
            <p className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold uppercase leading-tight">
              {masteredCount}/{totalRadarCount}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#F8F7F4]/85">
              {readiness.lowScoreAlert && readiness.encouragementMessage
                ? readiness.encouragementMessage
                : copy.examinerPrompt}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              href="/gaps"
              className="inline-flex min-h-9 flex-1 items-center justify-center border border-[#F8F7F4]/45 bg-black/20 px-3 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#111315]"
            >
              Gap Report
            </Link>
            <Link
              href="/portfolio"
              className="inline-flex min-h-9 flex-1 items-center justify-center bg-[#111315] px-3 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#F8F7F4] hover:text-[#111315]"
            >
              Portfolio
            </Link>
          </div>
        </section>
      </div>

      {/* BACKUP ROLES BANNER IF LOW SCORE ALERT */}
      {readiness.lowScoreAlert && readiness.backupJobs.length > 0 && (
        <div className="bento-tile border border-[#0F766E] bg-[#FFFFFF] p-4 text-xs text-[#111315]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold uppercase tracking-wider text-[#0F766E]">
              Recommended Faster Entry Paths:
            </span>
            <div className="flex flex-wrap gap-2">
              {readiness.backupJobs.map((backup) => (
                <Link
                  key={backup.slug}
                  href={`/jobs/${backup.slug}`}
                  className="inline-flex items-center gap-1 border border-[#111315]/20 bg-white px-3 py-1 font-bold text-[#111315] hover:border-[#111315]"
                >
                  <Compass className="h-3 w-3 text-[#0F766E]" aria-hidden="true" />
                  <span>{backup.title}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ROW 2: SKILL RADAR MATRIX (7 COLS) + PRACTICE ARENA (5 COLS) */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="bento-tile border border-[#111315]/15 bg-[#FFFFFF] p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2 border-b border-[#111315]/10 pb-3">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#111315]">
              {copy.radarTitle}
            </h2>
            <Link
              href="/gaps"
              className="text-xs font-bold uppercase tracking-wider text-[#0F766E] hover:text-[#111315]"
            >
              Gap Report →
            </Link>
          </div>

          {readiness.radar.some((item) => item.achievedLevel > 0) ? (
            <div className="mt-3 grid items-center gap-4 md:grid-cols-12">
              <div className="md:col-span-7">
                <SkillRadarChart
                  data={readiness.radar}
                  achievedLabel={copy.radarAchieved}
                  requiredLabel={copy.radarRequired}
                />
              </div>
              <div className="space-y-2.5 md:col-span-5">
                {readiness.radar.slice(0, 5).map((item) => {
                  const pct = Math.min(
                    100,
                    Math.round((item.achievedLevel / Math.max(1, item.requiredLevel)) * 100)
                  );
                  return (
                    <div key={item.skillId} className="space-y-1 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-bold text-[#111315]">
                          {item.name}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-[#0F766E]">
                          {item.achievedLevel}/{item.requiredLevel}
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-[#111315]/10">
                        <div
                          className="h-full bg-[#0F766E]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mt-6 border border-dashed border-[#0F766E] bg-white p-6 text-center text-xs text-[#111315]/70">
              {copy.radarEmpty}
            </div>
          )}
        </section>

        <section className="bento-tile flex flex-col justify-between border border-[#111315]/15 bg-[#FFFFFF] p-6 lg:col-span-5">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E]">
              <Swords className="h-4 w-4" aria-hidden="true" />
              <span>{copy.nextQuestTitle}</span>
            </div>

            {nextQuest ? (
              <div className="mt-4">
                <span className="border border-[#111315]/20 bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#111315]">
                  {nextQuest.skill.name}
                </span>
                <h2 className="mt-2.5 font-[family-name:var(--font-display)] text-2xl font-bold uppercase leading-tight text-[#111315]">
                  {nextQuest.title}
                </h2>
                <p className="mt-1 font-mono text-xs text-[#111315]/65">
                  ~{nextQuest.estimatedMinutes} min · +{nextQuest.xpReward} XP
                </p>

                <Link
                  href={`/quests/${nextQuest.slug}`}
                  className="mt-5 inline-flex min-h-11 items-center gap-2 bg-[#111315] px-5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] transition-colors hover:bg-[#0F766E]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>
                    {copy.startQuestTemplate.replace(
                      "{xp}",
                      String(nextQuest.xpReward)
                    )}
                  </span>
                </Link>
              </div>
            ) : (
              <p className="mt-4 text-sm text-[#111315]/70">{copy.nextQuestEmpty}</p>
            )}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-[#111315]/15 pt-4">
            <span className="text-xs text-[#111315]/70">{copy.examinerPrompt}</span>
            <Link
              href="/examiner"
              className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#0F766E] hover:text-[#111315]"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.examinerBtn}</span>
            </Link>
          </div>
        </section>
      </div>

      {/* ROW 3: FORMATIONS ROADMAP (6 COLS) + MATCHED TUNISIAN INTERNSHIPS (6 COLS) */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="bento-tile border border-[#111315]/15 bg-[#FFFFFF] p-6 lg:col-span-6">
          <div className="flex items-center justify-between gap-2 border-b border-[#111315]/10 pb-3">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#111315]">
              {copy.roadmapTitle}
            </h2>
            <Link
              href="/roadmaps"
              className="text-xs font-bold uppercase tracking-wider text-[#0F766E] hover:text-[#111315]"
            >
              {copy.roadmapAllBtn}
            </Link>
          </div>

          {roadmapItems.length === 0 ? (
            <div className="mt-4 border border-dashed border-[#0F766E] bg-white p-5 text-center">
              <p className="text-xs text-[#111315]/70">{copy.roadmapEmpty}</p>
              <Link
                href="/quests"
                className="mt-3 inline-flex min-h-9 items-center bg-[#111315] px-4 text-xs font-bold uppercase text-[#F8F7F4]"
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
                    className="flex items-center justify-between gap-3 border border-[#111315]/15 bg-white px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {isDone ? (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-[#0F766E]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Circle
                          className="h-4 w-4 shrink-0 text-[#111315]/45"
                          aria-hidden="true"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#111315]">
                          {item.course?.title ?? item.skill.name}
                        </p>
                        <p className="text-[11px] text-[#111315]/60">
                          Y{item.academicYear} · S{item.semester} · {item.skill.name}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 bg-[#0F766E]/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#111315]">
                      {item.status}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="bento-tile border border-[#111315]/15 bg-[#FFFFFF] p-6 lg:col-span-6">
          <div className="flex items-center justify-between gap-2 border-b border-[#111315]/10 pb-3">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#111315]">
                {copy.internshipsTitle}
              </h2>
            </div>
            <Link
              href="/internships"
              className="text-xs font-bold uppercase tracking-wider text-[#0F766E] hover:text-[#111315]"
            >
              {copy.internshipsAllBtn}
            </Link>
          </div>

          {internships.length === 0 ? (
            <div className="mt-4 border border-dashed border-[#0F766E] bg-white p-5 text-center text-xs text-[#111315]/70">
              {copy.internshipsEmpty}
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {internships.map((offer) => (
                <li key={offer.id}>
                  <Link
                    href="/internships"
                    className="flex items-center justify-between gap-3 border border-[#111315]/15 bg-white px-3.5 py-2.5 text-xs transition-colors hover:border-[#111315]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold text-[#111315]">
                        {offer.title}
                      </p>
                      <p className="text-[11px] text-[#111315]/60">
                        {offer.company.name} · {offer.city} · {offer.workMode}
                      </p>
                    </div>
                    {offer.matchScorePct !== null && (
                      <span className="shrink-0 bg-[#111315] px-2.5 py-1 font-mono text-[11px] font-bold text-[#F8F7F4]">
                        {copy.internshipsMatchTemplate.replace(
                          "{pct}",
                          String(offer.matchScorePct)
                        )}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
