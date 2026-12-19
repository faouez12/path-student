"use client";

import {
  ArrowLeft,
  Bookmark,
  Check,
  Play,
  Share2,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import {
  buildStreamingEmbedUrl,
  type RoadmapCatalogEntry,
  type RoadmapTopicNode,
} from "@/features/landing/it-roadmaps-data";
import { getUnifiedRoadmapEntry } from "@/features/roadmaps/catalog";

export type DetailCopy = {
  viewerBack: string;
  viewerDownload: string;
  viewerTabMap: string;
  viewerTabAi: string;
  personalize: string;
  stage1: string;
  stage2: string;
  stage3: string;
  stage4: string;
  courseBoxTitle: string;
  courseBoxBtn: string;
  relatedBackups: string;
  legendFreeVideo: string;
  legendAiCheck: string;
  legendMentor: string;
  clickNodeHint: string;
  drawerVideoHeading: string;
  drawerWhyHeading: string;
  drawerMarkDone: string;
  drawerMarkedDone: string;
  drawerStartQuest: string;
  aiFloatingPrompt: string;
  unlockedBadge: string;
};

type ActiveVideoNode = {
  id: string;
  title: string;
  summary: string;
  durationLabel: string;
  youtubeId: string;
  kind: RoadmapTopicNode["kind"];
};

/**
 * Skørd-styled Interactive Roadmap + Embedded freeCodeCamp Video Theater:
 * Preloads the main course stream directly on screen and swaps live when any roadmap node is clicked.
 */
export function RoadmapDetailView({
  locale,
  entry,
  copy,
}: {
  locale: "fr" | "ar" | "en";
  entry: RoadmapCatalogEntry;
  copy: DetailCopy;
}) {
  const title = entry.title[locale] ?? entry.title.en;
  const subtitle = entry.subtitle[locale] ?? entry.subtitle.en;

  const [saved, setSaved] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [pulseVideo, setPulseVideo] = useState(false);
  const videoTheaterRef = useRef<HTMLElement | null>(null);
  // Start CLEAN: NO video player visible until the user clicks a roadmap title/node!
  const [activeNode, setActiveNode] = useState<ActiveVideoNode | null>(null);

  function selectVideoNode(node: ActiveVideoNode) {
    setActiveNode(node);
    setPulseVideo(true);
    window.setTimeout(() => setPulseVideo(false), 650);
    window.setTimeout(() => {
      videoTheaterRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 40);
  }

  const totalNodes = useMemo(
    () =>
      entry.stages.reduce(
        (sum, st) =>
          sum + 1 + st.branches.reduce((bSum, b) => bSum + b.topics.length, 0),
        0
      ),
    [entry.stages]
  );

  const progressPct = useMemo(() => {
    if (totalNodes === 0) return 0;
    return Math.round((completedIds.length / totalNodes) * 100);
  }, [completedIds.length, totalNodes]);

  const milestones = [
    { label: copy.stage1, active: true },
    { label: copy.stage2, active: progressPct >= 25 },
    { label: copy.stage3, active: progressPct >= 55 },
    { label: copy.stage4, active: progressPct >= 85 },
  ];

  const relatedEntries = useMemo(
    () =>
      entry.relatedSlugs
        .map((s) => getUnifiedRoadmapEntry(s))
        .filter((e): e is RoadmapCatalogEntry => Boolean(e)),
    [entry.relatedSlugs]
  );

  function toggleCompleted(id: string) {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleShare() {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  }

  return (
    <div className="space-y-8">
      {/* Top Mauve Skørd Hero Header */}
      <header className="bg-[#0F766E] p-6 text-[#F8F7F4] sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/roadmaps"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4]/85 hover:text-[#F8F7F4]"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            <span>{copy.viewerBack}</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSaved((s) => !s)}
              aria-label="Bookmark"
              className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#F8F7F4]/30 text-[#F8F7F4] hover:bg-black/20"
            >
              <Bookmark
                className={cn("h-4 w-4", saved && "fill-[#F8F7F4]")}
              />
            </button>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share"
              className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#F8F7F4]/30 text-[#F8F7F4] hover:bg-black/20"
            >
              {copiedLink ? (
                <Check className="h-4 w-4" />
              ) : (
                <Share2 className="h-4 w-4" />
              )}
            </button>
            <span className="border border-[#F8F7F4]/35 bg-[#111315] px-3 py-1.5 font-mono text-xs font-bold">
              {progressPct}% {progressPct >= 70 ? `· ${copy.unlockedBadge}` : ""}
            </span>
          </div>
        </div>

        <h1 className="mt-5 font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-[0.95] tracking-[-0.025em] sm:text-6xl">
          {title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#F8F7F4]/85 sm:text-base">
          {subtitle}
        </p>

        {/* 4-Stage Milestone Strip */}
        <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {milestones.map((m, idx) => (
            <div
              key={m.label}
              className={cn(
                "flex items-center gap-2 border px-3 py-2 text-xs font-semibold",
                m.active
                  ? "border-[#F8F7F4]/60 bg-[#111315]/30 text-[#F8F7F4]"
                  : "border-[#F8F7F4]/20 bg-transparent text-[#F8F7F4]/60"
              )}
            >
              <span className="font-mono">0{idx + 1}</span>
              <span className="truncate">{m.label}</span>
            </div>
          ))}
        </div>
      </header>

      {/* VIDEO THEATER — Hidden on Load; Smoothly Appears & Scrolls When Any Title Is Clicked */}
      {activeNode && (
        <section
          ref={videoTheaterRef}
          className={cn(
            "scroll-mt-8 grid gap-6 border bg-[#FFFFFF] p-5 transition-all duration-300 sm:p-7 lg:grid-cols-12",
            pulseVideo
              ? "border-[#0F766E] ring-2 ring-[#0F766E]/45"
              : "border-[#111315]/15"
          )}
        >
          <div className="lg:col-span-7">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F766E]">
                {copy.drawerVideoHeading} · {activeNode.durationLabel}
              </p>
              <button
                type="button"
                onClick={() => setActiveNode(null)}
                className="inline-flex cursor-pointer items-center gap-1 border border-[#111315]/20 bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#111315] hover:bg-[#111315] hover:text-[#F8F7F4]"
              >
                <X className="h-3 w-3" aria-hidden="true" />
                <span>Close Video</span>
              </button>
            </div>
            <div className="aspect-video w-full overflow-hidden border border-[#111315] bg-[#111315]">
              <iframe
                key={activeNode.youtubeId}
                src={buildStreamingEmbedUrl(activeNode.youtubeId)}
                title={activeNode.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1.5 border border-[#111315]/20 bg-[#F8F7F4] px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-[#111315]">
                <Play className="h-3 w-3 fill-current text-[#0F766E]" aria-hidden="true" />
                {activeNode.durationLabel}
              </span>
              <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold uppercase leading-[1.0] tracking-[-0.02em] text-[#111315]">
                {activeNode.title}
              </h2>

              <div className="mt-4 border-t border-[#111315]/15 pt-4">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.drawerWhyHeading}</span>
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#111315]/75">
                  {activeNode.summary}
                </p>
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => toggleCompleted(activeNode.id)}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center justify-center gap-2 border text-xs font-bold uppercase tracking-wider transition-colors",
                  completedIds.includes(activeNode.id)
                    ? "border-[#0F766E] bg-[#0F766E] text-[#F8F7F4]"
                    : "border-[#111315] bg-white text-[#111315] hover:bg-[#111315] hover:text-[#F8F7F4]"
                )}
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>
                  {completedIds.includes(activeNode.id)
                    ? copy.drawerMarkedDone
                    : copy.drawerMarkDone}
                </span>
              </button>

              <Link
                href="/internships"
                className="flex min-h-11 items-center justify-center gap-2 bg-[#111315] px-4 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] transition-colors hover:bg-[#0F766E]"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Find Matches</span>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* INTERACTIVE SYMMETRIC ROADMAP SPINE (Click any node to stream its freeCodeCamp video!) */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#111315]/15 pb-3">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0F766E]">
            {copy.clickNodeHint}
          </p>
          <ul className="flex flex-wrap gap-4 text-[11px] font-semibold text-[#111315]/75">
            <li className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#111315]" />
              <span>{copy.legendFreeVideo}</span>
            </li>
            <li className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#0F766E]" />
              <span>{copy.legendAiCheck}</span>
            </li>
          </ul>
        </div>

        <div className="relative space-y-10 before:hidden lg:before:absolute lg:before:top-0 lg:before:bottom-0 lg:before:left-1/2 lg:before:block lg:before:w-px lg:before:-translate-x-1/2 lg:before:bg-[#111315]/20">
          {entry.stages.map((stage, stageIdx) => {
            const coreDone = completedIds.includes(stage.id);
            const coreActive = activeNode?.id === stage.id;
            const coreTitle = stage.coreTitle[locale] ?? stage.coreTitle.en;
            const coreSummary = stage.coreSummary[locale] ?? stage.coreSummary.en;

            const leftBranches = stage.branches.filter((b) => b.side === "left");
            const rightBranches = stage.branches.filter((b) => b.side === "right");

            return (
              <div key={stage.id} className="relative z-10 space-y-4">
                {stage.bannerLabel && (
                  <div className="flex justify-center">
                    <span className="bg-[#0F766E] px-4 py-1 text-[11px] font-bold uppercase tracking-wider text-[#F8F7F4]">
                      {stage.bannerLabel[locale] ?? stage.bannerLabel.en}
                    </span>
                  </div>
                )}

                <div className="grid items-center gap-4 lg:grid-cols-12">
                  {/* LEFT BRANCHES */}
                  <div className="order-2 space-y-2.5 lg:order-1 lg:col-span-4 lg:pe-4">
                    {leftBranches.map((group, gIdx) => (
                      <div
                        key={gIdx}
                        className={cn(
                          "space-y-2",
                          group.groupLabel &&
                            "border border-[#111315]/15 bg-[#FFFFFF] p-3"
                        )}
                      >
                        {group.groupLabel && (
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
                            {group.groupLabel[locale] ?? group.groupLabel.en}
                          </p>
                        )}
                        {group.topics.map((topic) => {
                          const done = completedIds.includes(topic.id);
                          const isSelected = activeNode?.id === topic.id;
                          const tTitle = topic.title[locale] ?? topic.title.en;
                          const tSummary =
                            topic.summary[locale] ?? topic.summary.en;
                          return (
                            <button
                              key={topic.id}
                              type="button"
                              onClick={() =>
                                selectVideoNode({
                                  id: topic.id,
                                  title: tTitle,
                                  summary: tSummary,
                                  durationLabel: topic.durationLabel,
                                  youtubeId: topic.youtubeId,
                                  kind: topic.kind,
                                })
                              }
                              className={cn(
                                "flex w-full cursor-pointer items-center justify-between gap-2 border px-3.5 py-2.5 text-start text-xs font-semibold transition-colors",
                                isSelected
                                  ? "border-[#111315] bg-[#0F766E] text-[#F8F7F4]"
                                  : done
                                    ? "border-[#0F766E] bg-[#0F766E]/15 text-[#111315]"
                                    : "border-[#111315]/20 bg-[#FFFFFF] text-[#111315] hover:border-[#111315]"
                              )}
                            >
                              <span className="flex items-center gap-2">
                                <Play className="h-3 w-3 shrink-0 fill-current" />
                                <span>{tTitle}</span>
                              </span>
                              {done && <Check className="h-3.5 w-3.5 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>

                  {/* CENTER SPINE NODE */}
                  <div className="order-1 flex items-center justify-center lg:order-2 lg:col-span-4">
                    <div className="hidden h-px flex-1 border-t border-dashed border-[#111315]/30 lg:block" />
                    <button
                      type="button"
                      onClick={() =>
                        selectVideoNode({
                          id: stage.id,
                          title: coreTitle,
                          summary: coreSummary,
                          durationLabel: stage.coreDurationLabel,
                          youtubeId: stage.coreYoutubeId,
                          kind: "video",
                        })
                      }
                      className={cn(
                        "flex min-w-[200px] cursor-pointer items-center justify-center gap-2 border px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors",
                        coreActive
                          ? "border-[#111315] bg-[#0F766E] text-[#F8F7F4]"
                          : coreDone
                            ? "border-[#0F766E] bg-[#111315]/85 text-[#F8F7F4]"
                            : "border-[#111315] bg-[#111315] text-[#F8F7F4] hover:bg-[#0F766E]"
                      )}
                    >
                      <span className="font-mono opacity-65">0{stageIdx + 1}</span>
                      <span>{coreTitle}</span>
                      {coreDone && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>
                    <div className="hidden h-px flex-1 border-t border-dashed border-[#111315]/30 lg:block" />
                  </div>

                  {/* RIGHT BRANCHES */}
                  <div className="order-3 space-y-2.5 lg:col-span-4 lg:ps-4">
                    {rightBranches.map((group, gIdx) => (
                      <div
                        key={gIdx}
                        className={cn(
                          "space-y-2",
                          group.groupLabel &&
                            "border border-[#111315]/15 bg-[#FFFFFF] p-3"
                        )}
                      >
                        {group.groupLabel && (
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
                            {group.groupLabel[locale] ?? group.groupLabel.en}
                          </p>
                        )}
                        {group.topics.map((topic) => {
                          const done = completedIds.includes(topic.id);
                          const isSelected = activeNode?.id === topic.id;
                          const tTitle = topic.title[locale] ?? topic.title.en;
                          const tSummary =
                            topic.summary[locale] ?? topic.summary.en;
                          return (
                            <button
                              key={topic.id}
                              type="button"
                              onClick={() =>
                                selectVideoNode({
                                  id: topic.id,
                                  title: tTitle,
                                  summary: tSummary,
                                  durationLabel: topic.durationLabel,
                                  youtubeId: topic.youtubeId,
                                  kind: topic.kind,
                                })
                              }
                              className={cn(
                                "flex w-full cursor-pointer items-center justify-between gap-2 border px-3.5 py-2.5 text-start text-xs font-semibold transition-colors",
                                isSelected
                                  ? "border-[#111315] bg-[#0F766E] text-[#F8F7F4]"
                                  : done
                                    ? "border-[#0F766E] bg-[#0F766E]/15 text-[#111315]"
                                    : "border-[#111315]/20 bg-[#FFFFFF] text-[#111315] hover:border-[#111315]"
                              )}
                            >
                              <span className="flex items-center gap-2">
                                <Play className="h-3 w-3 shrink-0 fill-current" />
                                <span>{tTitle}</span>
                              </span>
                              {done && <Check className="h-3.5 w-3.5 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Related Backup Roadmaps */}
      {relatedEntries.length > 0 && (
        <section className="border-t border-[#111315]/15 pt-6">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0F766E]">
            {copy.relatedBackups}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {relatedEntries.map((rel) => (
              <Link
                key={rel.slug}
                href={`/roadmaps/${rel.slug}`}
                className="border border-[#111315]/20 bg-[#FFFFFF] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#111315] hover:border-[#111315] hover:bg-[#111315] hover:text-[#F8F7F4]"
              >
                {rel.title[locale] ?? rel.title.en}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
