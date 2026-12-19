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
      <header className="bg-[#957D83] p-6 text-[#F6F2E5] sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/roadmaps"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F6F2E5]/85 hover:text-[#F6F2E5]"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            <span>{copy.viewerBack}</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSaved((s) => !s)}
              aria-label="Bookmark"
              className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#F6F2E5]/30 text-[#F6F2E5] hover:bg-black/20"
            >
              <Bookmark
                className={cn("h-4 w-4", saved && "fill-[#F6F2E5]")}
              />
            </button>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share"
              className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#F6F2E5]/30 text-[#F6F2E5] hover:bg-black/20"
            >
              {copiedLink ? (
                <Check className="h-4 w-4" />
              ) : (
                <Share2 className="h-4 w-4" />
              )}
            </button>
            <span className="border border-[#F6F2E5]/35 bg-[#141210] px-3 py-1.5 font-mono text-xs font-bold">
              {progressPct}% {progressPct >= 70 ? `· ${copy.unlockedBadge}` : ""}
            </span>
          </div>
        </div>

        <h1 className="mt-5 font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-[0.95] tracking-[-0.025em] sm:text-6xl">
          {title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#F6F2E5]/85 sm:text-base">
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
                  ? "border-[#F6F2E5]/60 bg-[#141210]/30 text-[#F6F2E5]"
                  : "border-[#F6F2E5]/20 bg-transparent text-[#F6F2E5]/60"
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
            "scroll-mt-8 grid gap-6 border bg-[#FCF9F0] p-5 transition-all duration-300 sm:p-7 lg:grid-cols-12",
            pulseVideo
              ? "border-[#957D83] ring-2 ring-[#957D83]/45"
              : "border-[#141210]/15"
          )}
        >
          <div className="lg:col-span-7">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#957D83]">
                {copy.drawerVideoHeading} · {activeNode.durationLabel}
              </p>
              <button
                type="button"
                onClick={() => setActiveNode(null)}
                className="inline-flex cursor-pointer items-center gap-1 border border-[#141210]/20 bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#141210] hover:bg-[#141210] hover:text-[#F6F2E5]"
              >
                <X className="h-3 w-3" aria-hidden="true" />
                <span>Close Video</span>
              </button>
            </div>
            <div className="aspect-video w-full overflow-hidden border border-[#141210] bg-[#141210]">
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
              <span className="inline-flex items-center gap-1.5 border border-[#141210]/20 bg-[#F6F2E5] px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-[#141210]">
                <Play className="h-3 w-3 fill-current text-[#957D83]" aria-hidden="true" />
                {activeNode.durationLabel}
              </span>
              <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold uppercase leading-[1.0] tracking-[-0.02em] text-[#141210]">
                {activeNode.title}
              </h2>

              <div className="mt-4 border-t border-[#141210]/15 pt-4">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#957D83]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.drawerWhyHeading}</span>
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#141210]/75">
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
                    ? "border-[#957D83] bg-[#957D83] text-[#F6F2E5]"
                    : "border-[#141210] bg-white text-[#141210] hover:bg-[#141210] hover:text-[#F6F2E5]"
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
                className="flex min-h-11 items-center justify-center gap-2 bg-[#141210] px-4 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] transition-colors hover:bg-[#957D83]"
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
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#141210]/15 pb-3">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#957D83]">
            {copy.clickNodeHint}
          </p>
          <ul className="flex flex-wrap gap-4 text-[11px] font-semibold text-[#141210]/75">
            <li className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#141210]" />
              <span>{copy.legendFreeVideo}</span>
            </li>
            <li className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#957D83]" />
              <span>{copy.legendAiCheck}</span>
            </li>
          </ul>
        </div>

        <div className="relative space-y-10 before:hidden lg:before:absolute lg:before:top-0 lg:before:bottom-0 lg:before:left-1/2 lg:before:block lg:before:w-px lg:before:-translate-x-1/2 lg:before:bg-[#141210]/20">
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
                    <span className="bg-[#957D83] px-4 py-1 text-[11px] font-bold uppercase tracking-wider text-[#F6F2E5]">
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
                            "border border-[#141210]/15 bg-[#FCF9F0] p-3"
                        )}
                      >
                        {group.groupLabel && (
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#957D83]">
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
                                  ? "border-[#141210] bg-[#957D83] text-[#F6F2E5]"
                                  : done
                                    ? "border-[#957D83] bg-[#957D83]/15 text-[#141210]"
                                    : "border-[#141210]/20 bg-[#FCF9F0] text-[#141210] hover:border-[#141210]"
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
                    <div className="hidden h-px flex-1 border-t border-dashed border-[#141210]/30 lg:block" />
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
                          ? "border-[#141210] bg-[#957D83] text-[#F6F2E5]"
                          : coreDone
                            ? "border-[#957D83] bg-[#141210]/85 text-[#F6F2E5]"
                            : "border-[#141210] bg-[#141210] text-[#F6F2E5] hover:bg-[#957D83]"
                      )}
                    >
                      <span className="font-mono opacity-65">0{stageIdx + 1}</span>
                      <span>{coreTitle}</span>
                      {coreDone && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>
                    <div className="hidden h-px flex-1 border-t border-dashed border-[#141210]/30 lg:block" />
                  </div>

                  {/* RIGHT BRANCHES */}
                  <div className="order-3 space-y-2.5 lg:col-span-4 lg:ps-4">
                    {rightBranches.map((group, gIdx) => (
                      <div
                        key={gIdx}
                        className={cn(
                          "space-y-2",
                          group.groupLabel &&
                            "border border-[#141210]/15 bg-[#FCF9F0] p-3"
                        )}
                      >
                        {group.groupLabel && (
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#957D83]">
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
                                  ? "border-[#141210] bg-[#957D83] text-[#F6F2E5]"
                                  : done
                                    ? "border-[#957D83] bg-[#957D83]/15 text-[#141210]"
                                    : "border-[#141210]/20 bg-[#FCF9F0] text-[#141210] hover:border-[#141210]"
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
        <section className="border-t border-[#141210]/15 pt-6">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#957D83]">
            {copy.relatedBackups}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {relatedEntries.map((rel) => (
              <Link
                key={rel.slug}
                href={`/roadmaps/${rel.slug}`}
                className="border border-[#141210]/20 bg-[#FCF9F0] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#141210] hover:border-[#141210] hover:bg-[#141210] hover:text-[#F6F2E5]"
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
