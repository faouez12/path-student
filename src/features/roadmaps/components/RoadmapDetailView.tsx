"use client";

import {
  Bell,
  Bookmark,
  Check,
  Download,
  Play,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import {
  buildStreamingEmbedUrl,
  getRoadmapCatalogEntry,
  type RoadmapCatalogEntry,
  type RoadmapTopicNode,
} from "@/features/landing/it-roadmaps-data";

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

type ActiveDrawerNode = {
  id: string;
  title: string;
  summary: string;
  durationLabel: string;
  youtubeId: string;
  kind: RoadmapTopicNode["kind"];
};

/**
 * Exact roadmap.sh individual roadmap page:
 * Top action bar, 4-stage milestone bar, symmetric Left+Right center-spine flowchart,
 * left course & related roadmaps cards, floating AI Tutor pill, and in-page freeCodeCamp video drawer.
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
  const [activeTab, setActiveTab] = useState<"map" | "ai">("map");
  const [saved, setSaved] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [drawerNode, setDrawerNode] = useState<ActiveDrawerNode | null>(null);

  const totalNodes = useMemo(
    () =>
      entry.stages.reduce(
        (sum, st) =>
          sum +
          1 +
          st.branches.reduce((bSum, b) => bSum + b.topics.length, 0),
        0
      ),
    [entry.stages]
  );

  const progressPct = useMemo(() => {
    if (totalNodes === 0) return 0;
    return Math.round((completedIds.length / totalNodes) * 100);
  }, [completedIds.length, totalNodes]);

  const title = entry.title[locale] ?? entry.title.en;
  const subtitle = entry.subtitle[locale] ?? entry.subtitle.en;
  const featuredCourseLabel =
    entry.featuredCourseLabel[locale] ?? entry.featuredCourseLabel.en;

  const relatedEntries = entry.relatedSlugs
    .map((slug) => getRoadmapCatalogEntry(slug))
    .filter((item): item is RoadmapCatalogEntry => Boolean(item));

  function toggleCompleted(id: string) {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleShare() {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    }
  }

  const milestones = [
    { label: copy.stage1, active: progressPct >= 0 },
    { label: copy.stage2, active: progressPct >= 35 },
    { label: copy.stage3, active: progressPct >= 70 },
    { label: copy.stage4, active: progressPct === 100 },
  ];

  return (
    <div className="p-3 sm:p-5 lg:p-6">
      <div className="relative overflow-hidden rounded-2xl bg-white text-[#0F172A] shadow-2xl">
        {/* Top White Utility Row matching screenshot 2 */}
        <div className="mx-auto max-w-5xl px-5 pt-6 sm:px-10 sm:pt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/roadmaps"
              className="text-xs font-medium text-slate-500 transition-colors hover:text-slate-900"
            >
              {copy.viewerBack}
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSaved((s) => !s)}
                aria-label="Bookmark"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <Bookmark
                  className={cn("h-3.5 w-3.5", saved && "fill-slate-900 text-slate-900")}
                />
              </button>

              <span className="hidden h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-700 sm:inline-flex">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span>freeCodeCamp</span>
              </span>

              <span className="hidden h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-500 sm:inline-flex">
                <Bell className="h-3.5 w-3.5" />
              </span>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-[#FACC15] px-3 text-xs font-semibold text-[#0F172A] hover:bg-[#EAB308]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{copy.viewerDownload}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                aria-label="Share"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md bg-[#FACC15] text-[#0F172A] hover:bg-[#EAB308]"
              >
                {copiedLink ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Share2 className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Big Bold Title & Subtitle */}
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
            {title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-500">{subtitle}</p>

          {/* Tabs: Roadmap | AI Tutor  + Personalize */}
          <div className="mt-6 flex items-center justify-between border-b border-slate-200">
            <div className="flex items-center gap-5 text-xs font-semibold sm:text-sm">
              <button
                type="button"
                onClick={() => setActiveTab("map")}
                className={cn(
                  "cursor-pointer border-b-2 pb-2.5 transition-colors",
                  activeTab === "map"
                    ? "border-slate-950 text-slate-950"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                )}
              >
                {copy.viewerTabMap}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("ai")}
                className={cn(
                  "flex cursor-pointer items-center gap-1.5 border-b-2 pb-2.5 transition-colors",
                  activeTab === "ai"
                    ? "border-slate-950 text-slate-950"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                )}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{copy.viewerTabAi}</span>
              </button>
            </div>

            <div className="flex items-center gap-2 pb-2 text-xs text-slate-500">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="font-mono font-semibold text-slate-800">
                {progressPct}%
              </span>
              {progressPct >= 70 && (
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  {copy.unlockedBadge}
                </span>
              )}
            </div>
          </div>

          {/* 4-Stage Milestone Strip (Getting Started | Halfway | Almost There | Complete) */}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {milestones.map((m, idx) => (
              <div
                key={m.label}
                className={cn(
                  "flex items-center gap-2 rounded-md border px-3 py-1.5 text-[11px] font-semibold transition-colors",
                  m.active
                    ? idx >= 2 && progressPct >= 70
                      ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                      : "border-indigo-200 bg-indigo-50 text-indigo-800"
                    : "border-slate-200 bg-slate-50 text-slate-400"
                )}
              >
                <span className="font-mono">0{idx + 1}</span>
                <span className="truncate">{m.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Main Flowchart Body */}
        <div className="mx-auto max-w-5xl px-5 py-8 sm:px-10 sm:py-10">
          {activeTab === "map" ? (
            <div className="relative space-y-10 pb-14">
              {/* Top Floating Side Boxes matching screenshot 2 (Left Course Card + Right Detail Info Card) */}
              <div className="grid items-start gap-6 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-4">
                  {/* Recommended Course Box with Indigo Button */}
                  <div className="rounded-lg border-2 border-[#0F172A] bg-white p-4">
                    <p className="text-xs font-bold text-slate-900">
                      {copy.courseBoxTitle}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setDrawerNode({
                          id: `${entry.slug}-featured`,
                          title: featuredCourseLabel,
                          summary: subtitle,
                          durationLabel: "freeCodeCamp · Full Course",
                          youtubeId: entry.featuredYoutubeId,
                          kind: "video",
                        })
                      }
                      className="mt-3 flex h-10 w-full cursor-pointer items-center justify-center rounded-md bg-[#4F46E5] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#4338CA]"
                    >
                      {copy.courseBoxBtn}
                    </button>
                  </div>

                  {/* Related Roadmaps Card linking directly to their own pages */}
                  {relatedEntries.length > 0 && (
                    <div className="rounded-lg border-2 border-[#0F172A] bg-white p-4">
                      <p className="text-xs font-bold text-slate-900">
                        {copy.relatedBackups}
                      </p>
                      <ul className="mt-2.5 space-y-1.5">
                        {relatedEntries.map((rel) => (
                          <li key={rel.slug}>
                            <Link
                              href={`/roadmaps/${rel.slug}`}
                              className="flex items-center gap-2 text-xs font-medium text-slate-700 hover:text-indigo-700 hover:underline"
                            >
                              <span className="h-2 w-2 rounded-full bg-slate-700" />
                              <span>{rel.title[locale] ?? rel.title.en}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Center Spine Intro Anchor */}
                <div className="flex flex-col items-center justify-center pt-4 lg:col-span-4">
                  <div className="h-8 border-s-2 border-dotted border-blue-500" />
                  <span className="my-2 text-lg font-extrabold text-slate-900">
                    {title}
                  </span>
                  <div className="h-6 border-s-2 border-blue-500" />
                </div>

                {/* Right Guide Card */}
                <div className="lg:col-span-4">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <ul className="space-y-2 text-xs font-medium text-slate-700">
                      <li className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
                        <span>{copy.legendFreeVideo}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                        <span>{copy.legendAiCheck}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                        <span>{copy.legendMentor}</span>
                      </li>
                    </ul>
                    <p className="mt-3 border-t border-slate-200 pt-2.5 text-[11px] text-slate-500">
                      {copy.clickNodeHint}
                    </p>
                  </div>
                </div>
              </div>

              {/* Symmetric 3-Column Flowchart Spine (Left Branches <-- Center Yellow Node --> Right Branches) */}
              <div className="relative space-y-8 before:hidden lg:before:absolute lg:before:top-0 lg:before:bottom-0 lg:before:left-1/2 lg:before:block lg:before:w-[2px] lg:before:-translate-x-1/2 lg:before:bg-blue-500">
                {entry.stages.map((stage) => {
                  const coreDone = completedIds.includes(stage.id);
                  const coreTitle = stage.coreTitle[locale] ?? stage.coreTitle.en;
                  const coreSummary =
                    stage.coreSummary[locale] ?? stage.coreSummary.en;

                  const leftBranches = stage.branches.filter(
                    (b) => b.side === "left"
                  );
                  const rightBranches = stage.branches.filter(
                    (b) => b.side === "right"
                  );

                  return (
                    <div key={stage.id} className="relative z-10 space-y-3">
                      {stage.bannerLabel && (
                        <div className="flex justify-center">
                          <span className="rounded-md bg-[#4F46E5] px-4 py-1.5 text-xs font-bold text-white shadow-sm">
                            {stage.bannerLabel[locale] ?? stage.bannerLabel.en}
                          </span>
                        </div>
                      )}

                      <div className="grid items-center gap-4 lg:grid-cols-12">
                        {/* LEFT BRANCHES */}
                        <div className="order-2 space-y-2 lg:order-1 lg:col-span-4 lg:pe-4">
                          {leftBranches.map((group, gIdx) => (
                            <div
                              key={gIdx}
                              className={cn(
                                "space-y-2",
                                group.groupLabel &&
                                  "rounded-lg border border-slate-800 bg-white p-3"
                              )}
                            >
                              {group.groupLabel && (
                                <p className="text-center text-xs font-bold text-slate-800">
                                  {group.groupLabel[locale] ?? group.groupLabel.en}
                                </p>
                              )}
                              {group.topics.map((topic) => {
                                const done = completedIds.includes(topic.id);
                                const tTitle = topic.title[locale] ?? topic.title.en;
                                const tSummary =
                                  topic.summary[locale] ?? topic.summary.en;
                                return (
                                  <button
                                    key={topic.id}
                                    type="button"
                                    onClick={() =>
                                      setDrawerNode({
                                        id: topic.id,
                                        title: tTitle,
                                        summary: tSummary,
                                        durationLabel: topic.durationLabel,
                                        youtubeId: topic.youtubeId,
                                        kind: topic.kind,
                                      })
                                    }
                                    className={cn(
                                      "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border-2 border-[#0F172A] px-3 py-2 text-start text-xs font-semibold transition-transform hover:-translate-y-0.5",
                                      done
                                        ? "bg-emerald-100 text-slate-900"
                                        : "bg-[#FDE68A] text-slate-900 hover:bg-[#FCD34D]"
                                    )}
                                  >
                                    <span className="flex items-center gap-2">
                                      <Play className="h-3 w-3 shrink-0 fill-current" />
                                      <span>{tTitle}</span>
                                    </span>
                                    {done ? (
                                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                                    ) : (
                                      <span
                                        className={cn(
                                          "h-2 w-2 shrink-0 rounded-full",
                                          topic.kind === "mentor_project"
                                            ? "bg-emerald-600"
                                            : topic.kind === "ai_check"
                                            ? "bg-amber-500"
                                            : "bg-indigo-600"
                                        )}
                                      />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          ))}
                        </div>

                        {/* CENTER SPINE NODE (Bright Yellow Box matching roadmap.sh) */}
                        <div className="order-1 flex items-center justify-center lg:order-2 lg:col-span-4">
                          <div className="hidden h-[2px] flex-1 border-t-2 border-dashed border-blue-500 lg:block" />
                          <button
                            type="button"
                            onClick={() =>
                              setDrawerNode({
                                id: stage.id,
                                title: coreTitle,
                                summary: coreSummary,
                                durationLabel: stage.coreDurationLabel,
                                youtubeId: stage.coreYoutubeId,
                                kind: "video",
                              })
                            }
                            className={cn(
                              "flex min-w-[190px] cursor-pointer items-center justify-center gap-2 rounded-md border-2 border-[#0F172A] px-4 py-2.5 text-sm font-bold shadow-[2px_2px_0px_#0F172A] transition-transform hover:-translate-y-0.5",
                              coreDone
                                ? "bg-emerald-300 text-slate-950"
                                : "bg-[#FEF08A] text-slate-950 hover:bg-[#FDE047]"
                            )}
                          >
                            <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
                            <span>{coreTitle}</span>
                            {coreDone && <Check className="h-4 w-4 text-emerald-900" />}
                          </button>
                          <div className="hidden h-[2px] flex-1 border-t-2 border-dashed border-blue-500 lg:block" />
                        </div>

                        {/* RIGHT BRANCHES */}
                        <div className="order-3 space-y-2 lg:col-span-4 lg:ps-4">
                          {rightBranches.map((group, gIdx) => (
                            <div
                              key={gIdx}
                              className={cn(
                                "space-y-2",
                                group.groupLabel &&
                                  "rounded-lg border border-slate-800 bg-white p-3"
                              )}
                            >
                              {group.groupLabel && (
                                <p className="text-center text-xs font-bold text-slate-800">
                                  {group.groupLabel[locale] ?? group.groupLabel.en}
                                </p>
                              )}
                              {group.topics.map((topic) => {
                                const done = completedIds.includes(topic.id);
                                const tTitle = topic.title[locale] ?? topic.title.en;
                                const tSummary =
                                  topic.summary[locale] ?? topic.summary.en;
                                return (
                                  <button
                                    key={topic.id}
                                    type="button"
                                    onClick={() =>
                                      setDrawerNode({
                                        id: topic.id,
                                        title: tTitle,
                                        summary: tSummary,
                                        durationLabel: topic.durationLabel,
                                        youtubeId: topic.youtubeId,
                                        kind: topic.kind,
                                      })
                                    }
                                    className={cn(
                                      "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border-2 border-[#0F172A] px-3 py-2 text-start text-xs font-semibold transition-transform hover:-translate-y-0.5",
                                      done
                                        ? "bg-emerald-100 text-slate-900"
                                        : "bg-[#FDE68A] text-slate-900 hover:bg-[#FCD34D]"
                                    )}
                                  >
                                    <span className="flex items-center gap-2">
                                      <Play className="h-3 w-3 shrink-0 fill-current" />
                                      <span>{tTitle}</span>
                                    </span>
                                    {done ? (
                                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                                    ) : (
                                      <span
                                        className={cn(
                                          "h-2 w-2 shrink-0 rounded-full",
                                          topic.kind === "mentor_project"
                                            ? "bg-emerald-600"
                                            : topic.kind === "ai_check"
                                            ? "bg-amber-500"
                                            : "bg-indigo-600"
                                        )}
                                      />
                                    )}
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

              {/* Floating Bottom Black AI Tutor Pill matching screenshot 2 */}
              <div className="sticky bottom-5 z-30 flex justify-center pt-2">
                <Link
                  href="/demo"
                  className="inline-flex items-center gap-2 rounded-full bg-[#18181B] px-5 py-2.5 text-xs font-semibold text-white shadow-xl transition-transform hover:-translate-y-0.5 sm:text-sm"
                >
                  <Sparkles className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
                  <span>{copy.aiFloatingPrompt}</span>
                </Link>
              </div>
            </div>
          ) : (
            /* AI Tutor Tab inside the Roadmap */
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-6 sm:p-8">
              <div className="flex items-center gap-2 text-indigo-700">
                <Sparkles className="h-5 w-5" />
                <span className="text-sm font-bold">{copy.viewerTabAi}</span>
              </div>
              <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                {title}
              </h2>
              <p className="mt-2 max-w-xl text-sm text-slate-600">
                {copy.aiFloatingPrompt}
              </p>
              <Link
                href="/demo"
                className="mt-5 inline-flex h-11 items-center rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {copy.drawerStartQuest}
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* In-Page Streaming Video Side Drawer (youtube-nocookie.com — streams inside your site) */}
      {drawerNode && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={drawerNode.title}
            className="flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto bg-white p-6 text-[#0F172A] shadow-2xl"
          >
            <div>
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <span className="font-mono text-xs font-semibold text-indigo-600">
                    {drawerNode.durationLabel}
                  </span>
                  <h3 className="mt-1 text-xl font-extrabold text-[#0F172A]">
                    {drawerNode.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerNode(null)}
                  aria-label="Close drawer"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {copy.drawerVideoHeading}
                </p>
                <div className="aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-black">
                  <iframe
                    src={buildStreamingEmbedUrl(drawerNode.youtubeId)}
                    title={drawerNode.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full"
                  />
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span>{copy.drawerWhyHeading}</span>
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {drawerNode.summary}
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-2.5 border-t border-slate-200 pt-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => toggleCompleted(drawerNode.id)}
                className={cn(
                  "flex h-11 cursor-pointer items-center justify-center rounded-xl border text-xs font-bold transition-colors",
                  completedIds.includes(drawerNode.id)
                    ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                    : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                )}
              >
                {completedIds.includes(drawerNode.id)
                  ? copy.drawerMarkedDone
                  : copy.drawerMarkDone}
              </button>

              <Link
                href="/demo"
                className="flex h-11 items-center justify-center rounded-xl bg-indigo-600 text-xs font-bold text-white transition-colors hover:bg-indigo-700"
              >
                {copy.drawerStartQuest}
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
