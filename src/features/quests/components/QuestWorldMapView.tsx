"use client";

import { ArrowRight, CheckCircle2, Clock, Sparkles, Swords } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/server/i18n/locale";
import type { QuestsCopy } from "../copy";

type QuestItem = {
  id: string;
  slug: string;
  title: string;
  fieldSlug: string;
  skill: {
    slug: string;
    name: string;
  };
  targetLevel: number;
  xpReward: number;
  estimatedMinutes: number;
  isDemo: boolean;
  attemptsCount: number;
  bestScore: number | null;
};

export function QuestWorldMapView({
  locale,
  copy,
}: {
  locale: SupportedLocale;
  copy: QuestsCopy;
}) {
  const [quests, setQuests] = useState<QuestItem[] | null>(null);
  const [skillFilter, setSkillFilter] = useState<string>("all");

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ quests: QuestItem[] }>(`/api/quests?locale=${locale}`)
      .then((res) => {
        if (!cancelled) setQuests(res.quests);
      })
      .catch(() => {
        if (!cancelled) setQuests([]);
      });
    return () => {
      cancelled = true;
    };
  }, [locale]);

  const skillIslands = quests
    ? Array.from(
        new Map(quests.map((q) => [q.skill.slug, q.skill.name])).entries()
      )
    : [];

  const visibleQuests = (quests ?? []).filter((q) =>
    skillFilter === "all" ? true : q.skill.slug === skillFilter
  );

  return (
    <div className="space-y-6">
      <header className="border-b border-slate-200 pb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
          {copy.eyebrow}
        </p>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {copy.title}
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600">{copy.subtitle}</p>
      </header>

      {/* Skill Island Selector */}
      {skillIslands.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSkillFilter("all")}
            className={cn(
              "min-h-9 cursor-pointer rounded-full px-3.5 text-xs font-semibold transition-colors",
              skillFilter === "all"
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            )}
          >
            {copy.allQuests} ({quests?.length ?? 0})
          </button>
          {skillIslands.map(([slug, name]) => (
            <button
              key={slug}
              type="button"
              onClick={() => setSkillFilter(slug)}
              className={cn(
                "min-h-9 cursor-pointer rounded-full px-3.5 text-xs font-semibold transition-colors",
                skillFilter === slug
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              )}
            >
              {name}
            </button>
          ))}
        </div>
      )}

      {/* Islands Grid */}
      {!quests ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((k) => (
            <div key={k} className="h-44 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleQuests.map((quest) => {
            const done = quest.attemptsCount > 0;
            return (
              <article
                key={quest.id}
                className={cn(
                  "flex flex-col justify-between rounded-2xl border p-5 transition-shadow hover:shadow-md",
                  done
                    ? "border-emerald-200 bg-emerald-50/35"
                    : "border-slate-200 bg-white"
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                      <Swords className="h-3 w-3" aria-hidden="true" />
                      {quest.skill.name}
                    </span>
                    <span className="font-mono text-xs font-bold text-indigo-700">
                      +{quest.xpReward} XP
                    </span>
                  </div>

                  <h2 className="mt-3 text-lg font-bold text-slate-900">
                    {quest.title}
                  </h2>

                  <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-medium">
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-slate-700">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {copy.durationBadgeTemplate.replace(
                        "{min}",
                        String(quest.estimatedMinutes)
                      )}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-1 text-slate-700">
                      {copy.levelBadgeTemplate.replace(
                        "{level}",
                        String(quest.targetLevel)
                      )}
                    </span>
                  </div>

                  <div className="mt-3 text-xs">
                    {done && quest.bestScore !== null ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {copy.completedStatTemplate
                          .replace("{count}", String(quest.attemptsCount))
                          .replace("{score}", String(quest.bestScore))}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        {copy.newQuestBadge}
                      </span>
                    )}
                  </div>
                </div>

                <Link
                  href={`/quests/${quest.slug}`}
                  className="mt-5 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-4 text-xs font-bold text-white hover:bg-slate-800"
                >
                  <span>{done ? copy.retestBtn : copy.startBtn}</span>
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
