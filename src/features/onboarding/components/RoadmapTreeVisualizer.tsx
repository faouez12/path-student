"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CheckCircle2, Flag, Layers, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/server/i18n/locale";
import type { RoadmapTier, TreeStageNode } from "../roadmap-blueprints";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const TIER_STYLES: Record<RoadmapTier, string> = {
  beginner: "bg-[#0F766E] text-[#F8F7F4] border-[#111315]",
  core: "bg-[#5D4C50] text-[#F8F7F4] border-[#111315]",
  intermediate: "bg-[#2C2523] text-[#F8F7F4] border-[#111315]",
  capstone: "bg-[#111315] text-[#F8F7F4] border-[#0F766E]",
};

const TIER_LABELS: Record<RoadmapTier, { fr: string; en: string; ar: string }> = {
  beginner: { fr: "Débutant", en: "Beginner", ar: "مبتدئ" },
  core: { fr: "Fondamental", en: "Core", ar: "أساسي" },
  intermediate: { fr: "Intermédiaire", en: "Intermediate", ar: "متوسط" },
  capstone: { fr: "Maîtrise", en: "Capstone", ar: "مشروع تخرج" },
};

/**
 * Full-width roadmap.sh-inspired symmetric Center-Spine + Left/Right Dotted Branch tree
 * rendered in PathStudent's Skørd palette with GSAP ScrollTrigger spine progression.
 */
export function RoadmapTreeVisualizer({
  stages,
  jobTitle,
  locale,
  requiredSkills,
}: {
  stages: TreeStageNode[];
  jobTitle: string;
  locale: SupportedLocale;
  requiredSkills: Array<{
    id: string;
    name: string;
    requiredLevel: number;
    isCore: boolean;
  }>;
}) {
  const isRtl = locale === "ar";
  const treeRef = useRef<HTMLDivElement>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    stages[0]?.id ?? null
  );

  const totalTopicsCount = useMemo(
    () =>
      stages.reduce(
        (acc, st) =>
          acc +
          (st.leftGroup?.topics.length ?? 0) +
          (st.rightGroup?.topics.length ?? 0),
        0
      ),
    [stages]
  );

  useEffect(() => {
    const root = treeRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const spineFill = root.querySelector<HTMLElement>(".roadmap-spine-fill");
      if (spineFill) {
        gsap.fromTo(
          spineFill,
          { scaleY: 0, transformOrigin: "top center" },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top 72%",
              end: "bottom 75%",
              scrub: 0.45,
            },
          }
        );
      }

      const rows = gsap.utils.toArray<HTMLElement>(".roadmap-tree-row");
      rows.forEach((row) => {
        const center = row.querySelector<HTMLElement>(".roadmap-center-node");
        const left = row.querySelector<HTMLElement>(".roadmap-branch-left");
        const right = row.querySelector<HTMLElement>(".roadmap-branch-right");

        if (center) {
          gsap.from(center, {
            opacity: 0,
            y: 22,
            scale: 0.94,
            duration: 0.55,
            ease: "power2.out",
            scrollTrigger: {
              trigger: row,
              start: "top 86%",
              once: true,
            },
          });
        }

        if (left) {
          gsap.from(left, {
            opacity: 0,
            x: isRtl ? 26 : -26,
            duration: 0.55,
            delay: 0.08,
            ease: "power2.out",
            scrollTrigger: {
              trigger: row,
              start: "top 86%",
              once: true,
            },
          });
        }

        if (right) {
          gsap.from(right, {
            opacity: 0,
            x: isRtl ? -26 : 26,
            duration: 0.55,
            delay: 0.12,
            ease: "power2.out",
            scrollTrigger: {
              trigger: row,
              start: "top 86%",
              once: true,
            },
          });
        }
      });
    }, treeRef);

    return () => ctx.revert();
  }, [stages.length, isRtl]);

  const startLabel =
    locale === "ar"
      ? `نقطة البداية · ${jobTitle}`
      : locale === "fr"
        ? `DÉPART DE ZÉRO · ${jobTitle}`
        : `START HERE · ${jobTitle}`;

  const endLabel =
    locale === "ar"
      ? "مستعد للمشروع والاختبار والتربص (70%+)"
      : locale === "fr"
        ? "PRÊT POUR LE TEST & LES STAGES (70 %+)"
        : "READY FOR DIAGNOSTIC & INTERNSHIPS (70%+)";

  const statsLabel =
    locale === "ar"
      ? `${stages.length} مراحل كبرى · ${totalTopicsCount} مهارة فرعية مفصلة`
      : locale === "fr"
        ? `${stages.length} étapes structurées · ${totalTopicsCount} sous-thèmes détaillés`
        : `${stages.length} Structured Milestones · ${totalTopicsCount} Detailed Subtopics`;

  const skillsRibbonTitle =
    locale === "ar"
      ? "المهارات الأساسية المقاسة في هذه الخريطة:"
      : locale === "fr"
        ? "Compétences clés évaluées sur cette carte :"
        : "Target skills anchored in this roadmap:";

  return (
    <div className="space-y-6">
      {/* Compact Required Skills Bar + Map Legend */}
      <div className="border border-[#111315]/20 bg-[#FFFFFF] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#111315]/10 pb-3">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#111315]">
            <Layers className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
            {skillsRibbonTitle}
          </span>
          <span className="font-mono text-[11px] font-bold uppercase text-[#0F766E]">
            {statsLabel}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {requiredSkills.map((sk) => (
            <span
              key={sk.id}
              className={cn(
                "inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-semibold",
                sk.isCore
                  ? "border-[#111315] bg-[#111315] text-[#F8F7F4]"
                  : "border-[#111315]/25 bg-white text-[#111315]"
              )}
            >
              <span>{sk.name}</span>
              <span className="font-mono text-[10px] opacity-75">
                L{sk.requiredLevel}
              </span>
            </span>
          ))}
        </div>

        {/* Color Legend matching roadmap.sh style in Skørd Palette */}
        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#111315]/10 pt-3 text-[11px] font-bold uppercase tracking-wider text-[#111315]/80">
          {(["beginner", "core", "intermediate", "capstone"] as RoadmapTier[]).map(
            (tier) => (
              <span key={tier} className="inline-flex items-center gap-2">
                <span
                  className={cn(
                    "h-3 w-5 border",
                    TIER_STYLES[tier].split(" ")[0],
                    "border-[#111315]"
                  )}
                />
                <span>{TIER_LABELS[tier][locale]}</span>
              </span>
            )
          )}
        </div>
      </div>

      {/* SYMMETRIC ROADMAP TREE CANVAS (Drafting Grid + Centered Vertical Spine) */}
      <div
        ref={treeRef}
        className="relative overflow-hidden border border-[#111315]/25 bg-[#FFFFFF] px-4 py-8 sm:px-8 sm:py-10"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(20,18,16,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,18,16,0.035) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      >
        {/* Start Capsule */}
        <div className="relative z-10 mb-8 flex justify-center">
          <div className="inline-flex items-center gap-2 border-2 border-[#111315] bg-[#F8F7F4] px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#111315] shadow-[3px_3px_0_#111315]">
            <Sparkles className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
            <span>{startLabel}</span>
          </div>
        </div>

        {/* Continuous Dotted Rail + GSAP ScrollTrigger Mauve Spine Fill */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-10 top-0 hidden w-0.5 -translate-x-1/2 border-s-2 border-dotted border-[#0F766E]/45 lg:block lg:left-1/2"
          />
          <div
            aria-hidden="true"
            className="roadmap-spine-fill pointer-events-none absolute bottom-10 top-0 hidden w-1 -translate-x-1/2 bg-[#0F766E] lg:block lg:left-1/2"
          />

          <div className="space-y-12">
            {stages.map((stage) => {
              const isSelected = selectedNodeId === stage.id;
              return (
                <div key={stage.id} className="roadmap-tree-row relative z-10 space-y-5">
                  {/* Optional Phase Section Ribbon */}
                  {stage.phaseBanner && (
                    <div className="flex justify-center">
                      <span className="border border-[#111315] bg-[#F8F7F4] px-4 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#111315] shadow-[2px_2px_0_#0F766E]">
                        {stage.phaseBanner}
                      </span>
                    </div>
                  )}

                  {/* Symmetric 12-Col Row: Left Box --- Dotted --- Center Node --- Dotted --- Right Box */}
                  <div className="grid items-center gap-4 lg:grid-cols-12 lg:gap-0">
                    {/* LEFT BRANCH GROUP */}
                    <div className="roadmap-branch-left order-2 lg:order-1 lg:col-span-4">
                      {stage.leftGroup ? (
                        <div className="border-2 border-[#111315] bg-[#F8F7F4] p-3.5 shadow-[3px_3px_0_rgba(20,18,16,0.14)]">
                          <p className="border-b border-[#111315]/15 pb-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
                            {stage.leftGroup.groupLabel}
                          </p>
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {stage.leftGroup.topics.map((topic) => (
                              <span
                                key={topic}
                                className="border border-[#111315]/30 bg-white px-2.5 py-1 text-xs font-semibold text-[#111315]"
                              >
                                {topic}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="hidden lg:block" />
                      )}
                    </div>

                    {/* CENTER SPINE NODE + HORIZONTAL DOTTED BRIDGES */}
                    <div className="roadmap-center-node order-1 flex items-center justify-center lg:order-2 lg:col-span-4">
                      <div
                        className={cn(
                          "hidden h-px flex-1 lg:block",
                          stage.leftGroup
                            ? "border-t-2 border-dotted border-[#0F766E]"
                            : "opacity-0"
                        )}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setSelectedNodeId(isSelected ? null : stage.id)
                        }
                        className={cn(
                          "w-full max-w-[290px] cursor-pointer border-2 px-4 py-3.5 text-start transition-transform hover:-translate-y-0.5 shadow-[4px_4px_0_#111315]",
                          TIER_STYLES[stage.tier]
                        )}
                      >
                        <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider opacity-85">
                          <span>0{stage.stepNumber}</span>
                          <span>{TIER_LABELS[stage.tier][locale]}</span>
                        </div>
                        <h4 className="mt-1 font-[family-name:var(--font-display)] text-base font-bold uppercase leading-snug tracking-tight">
                          {stage.coreTitle}
                        </h4>
                        <p className="mt-1.5 text-[11px] leading-relaxed opacity-90">
                          {stage.coreSummary}
                        </p>
                        {isSelected && (
                          <div className="mt-2.5 flex items-start gap-1.5 border-t border-white/25 pt-2 text-[11px] font-semibold">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <span>{stage.deliverable}</span>
                          </div>
                        )}
                      </button>

                      <div
                        className={cn(
                          "hidden h-px flex-1 lg:block",
                          stage.rightGroup
                            ? "border-t-2 border-dotted border-[#0F766E]"
                            : "opacity-0"
                        )}
                      />
                    </div>

                    {/* RIGHT BRANCH GROUP */}
                    <div className="roadmap-branch-right order-3 lg:col-span-4">
                      {stage.rightGroup ? (
                        <div className="border-2 border-[#111315] bg-[#F8F7F4] p-3.5 shadow-[3px_3px_0_rgba(20,18,16,0.14)]">
                          <p className="border-b border-[#111315]/15 pb-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
                            {stage.rightGroup.groupLabel}
                          </p>
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {stage.rightGroup.topics.map((topic) => (
                              <span
                                key={topic}
                                className="border border-[#111315]/30 bg-white px-2.5 py-1 text-xs font-semibold text-[#111315]"
                              >
                                {topic}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="hidden lg:block" />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Finish / Destination Node */}
        <div className="relative z-10 mt-10 flex justify-center">
          <div className="inline-flex items-center gap-2 border-2 border-[#111315] bg-[#111315] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#F8F7F4] shadow-[3px_3px_0_#0F766E]">
            <Flag className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
            <span>{endLabel}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
