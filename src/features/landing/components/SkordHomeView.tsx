"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  SkordNavbar,
  type SkordNavbarCopy,
} from "@/components/layout/SkordNavbar";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { ItJobCardItem } from "../data";
import {
  buildStreamingEmbedUrl,
  IT_ROADMAP_CATALOG,
} from "../it-roadmaps-data";
import type { SkordHomeCopy } from "../skord-copy";

gsap.registerPlugin(ScrollTrigger);

export function SkordHomeView({
  locale,
  navbarCopy,
  copy,
  itJobs,
}: {
  locale: "fr" | "ar" | "en";
  navbarCopy: SkordNavbarCopy;
  copy: SkordHomeCopy;
  itJobs: ItJobCardItem[];
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  const previewRoadmaps = IT_ROADMAP_CATALOG.filter((r) => r.kind === "role").slice(
    0,
    5
  );
  const [activeMapSlug, setActiveMapSlug] = useState(
    previewRoadmaps[0]?.slug ?? "frontend-developer"
  );
  const activeRoadmap =
    previewRoadmaps.find((r) => r.slug === activeMapSlug) ?? previewRoadmaps[0];
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);

  const roadmapNodes = activeRoadmap
    ? activeRoadmap.stages.slice(0, 4).flatMap((st) => [
        {
          id: st.id,
          title: st.coreTitle[locale] ?? st.coreTitle.en,
          summary: st.coreSummary[locale] ?? st.coreSummary.en,
          youtubeId: st.coreYoutubeId,
          duration: st.coreDurationLabel,
        },
        ...st.branches.flatMap((b) =>
          b.topics.slice(0, 1).map((t) => ({
            id: t.id,
            title: t.title[locale] ?? t.title.en,
            summary: t.summary[locale] ?? t.summary.en,
            youtubeId: t.youtubeId,
            duration: t.durationLabel,
          }))
        ),
      ])
    : [];

  const activeVideoNode =
    roadmapNodes.find((n) => n.id === selectedVideoId) ??
    roadmapNodes[0] ?? {
      id: "default",
      title: activeRoadmap?.title[locale] ?? "Frontend Developer",
      summary: activeRoadmap?.subtitle[locale] ?? "",
      youtubeId: activeRoadmap?.featuredYoutubeId ?? "zJSY8tbf_ys",
      duration: "freeCodeCamp",
    };

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to("[data-skord-hero-bg]", {
        yPercent: 18,
        ease: "none",
        scrollTrigger: {
          trigger: "[data-skord-hero]",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.from("[data-skord-hero-fade]", {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform",
      });

      gsap.utils.toArray<HTMLElement>("[data-skord-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 36,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        });
      });

      gsap.from("[data-skord-stat]", {
        y: 32,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: "[data-skord-stats-grid]",
          start: "top 82%",
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const featuredRoles = itJobs.slice(0, 3);

  return (
    <div ref={rootRef} className="min-h-screen bg-[#F6F2E5] text-[#141210]">
      <SkordNavbar copy={navbarCopy} />

      {/* 1. FULLSCREEN ARCHITECTURAL HERO */}
      <section
        data-skord-hero
        className="relative flex min-h-screen flex-col justify-end overflow-hidden bg-[#141210] px-5 pb-12 pt-28 text-[#F6F2E5] sm:px-10 sm:pb-16 lg:px-14"
      >
        <div
          data-skord-hero-bg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 scale-110 bg-cover bg-center opacity-75"
          style={{ backgroundImage: "url('/images/skord-hero.jpg')" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/40 to-black/30"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1440px]">
          <div
            data-skord-hero-fade
            className="flex flex-wrap items-center gap-3 text-xs font-medium uppercase tracking-[0.12em] text-[#F6F2E5]/85"
          >
            <span>{copy.heroTag1}</span>
            <span className="h-1 w-1 rounded-full bg-[#F6F2E5]/60" />
            <span>{copy.heroTag2}</span>
            <span className="h-1 w-1 rounded-full bg-[#F6F2E5]/60" />
            <span>{copy.heroTag3}</span>
          </div>

          <h1
            data-skord-hero-fade
            className="mt-5 max-w-5xl font-[family-name:var(--font-display)] text-[clamp(2.85rem,7.2vw,6.75rem)] font-bold uppercase leading-[0.94] tracking-[-0.03em] text-[#F6F2E5]"
          >
            {copy.heroTitle}
          </h1>

          <div
            data-skord-hero-fade
            className="mt-8 flex flex-col justify-between gap-6 border-t border-[#F6F2E5]/20 pt-6 lg:flex-row lg:items-end"
          >
            <p className="max-w-xl text-sm leading-relaxed text-[#F6F2E5]/85 sm:text-base">
              {copy.heroBody}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/tracks/it"
                className="inline-flex min-h-12 items-center gap-2 bg-[#F6F2E5] px-6 text-xs font-bold uppercase tracking-[0.08em] text-[#141210] transition-colors hover:bg-[#957D83] hover:text-[#F6F2E5]"
              >
                <span>{copy.heroAltCta}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/signup"
                className="inline-flex min-h-12 items-center gap-2 border border-[#F6F2E5]/45 bg-black/35 px-6 text-xs font-bold uppercase tracking-[0.08em] text-[#F6F2E5] backdrop-blur-md transition-colors hover:bg-[#F6F2E5] hover:text-[#141210]"
              >
                <span>{navbarCopy.links.signup}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. MAUVE ARCHITECTURAL STATEMENT BAND */}
      <section className="bg-[#957D83] px-5 py-20 text-[#F6F2E5] sm:px-10 sm:py-28 lg:px-14">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-col justify-between gap-4 border-b border-[#F6F2E5]/30 pb-6 sm:flex-row sm:items-center">
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#F6F2E5]/80">
              {copy.statementEyebrow}
            </p>
            <Link
              href="/fields"
              className="inline-flex min-h-10 items-center gap-1.5 border border-[#F6F2E5]/50 px-4 text-xs font-bold uppercase tracking-[0.08em] text-[#F6F2E5] transition-colors hover:bg-[#F6F2E5] hover:text-[#141210]"
            >
              <span>{copy.statementCta}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <h2
            data-skord-reveal
            className="mt-12 font-[family-name:var(--font-display)] text-[clamp(2.4rem,6.3vw,5.75rem)] font-bold uppercase leading-[0.95] tracking-[-0.025em] text-[#F6F2E5]"
          >
            {copy.statementHeadline}
          </h2>

          {/* 3. FOUR EDITORIAL METRICS */}
          <div
            data-skord-stats-grid
            className="mt-16 grid gap-px border border-[#F6F2E5]/35 bg-[#F6F2E5]/35 sm:grid-cols-2 lg:grid-cols-4"
          >
            {[
              { val: copy.stat1Value, label: copy.stat1Label },
              { val: copy.stat2Value, label: copy.stat2Label },
              { val: copy.stat3Value, label: copy.stat3Label },
              { val: copy.stat4Value, label: copy.stat4Label },
            ].map((stat) => (
              <div
                key={stat.val + stat.label}
                data-skord-stat
                className="flex flex-col justify-between bg-[#957D83] p-6 sm:p-8"
              >
                <span className="font-[family-name:var(--font-display)] text-6xl font-bold leading-none tracking-[-0.03em] text-[#F6F2E5] sm:text-7xl">
                  {stat.val}
                </span>
                <p className="mt-8 text-xs leading-relaxed text-[#F6F2E5]/85 sm:text-sm">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <p
            data-skord-reveal
            className="mt-16 max-w-5xl font-[family-name:var(--font-display)] text-[clamp(1.75rem,4vw,3.5rem)] font-bold uppercase leading-[1.02] tracking-[-0.02em] text-[#F6F2E5]/95"
          >
            {copy.manifesto}
          </p>
        </div>
      </section>

      {/* 4. WHAT WE BUILD — TWO DISCIPLINE SHOWCASE CARDS ON BONE CREAM */}
      <section className="bg-[#F6F2E5] px-5 py-20 text-[#141210] sm:px-10 sm:py-28 lg:px-14">
        <div className="mx-auto max-w-[1440px]">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#957D83]">
            {copy.tracksEyebrow}
          </p>
          <h2
            data-skord-reveal
            className="mt-3 max-w-4xl font-[family-name:var(--font-display)] text-[clamp(2.25rem,5vw,4.5rem)] font-bold uppercase leading-[0.96] tracking-[-0.025em] text-[#141210]"
          >
            {copy.tracksTitle}
          </h2>

          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            {/* Track Card 1: IT & Software */}
            <Link href="/tracks/it" data-skord-reveal className="group block">
              <div className="relative aspect-[4/3] overflow-hidden bg-[#141210]">
                <div
                  className="h-full w-full bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                  style={{ backgroundImage: "url('/images/skord-it-studio.jpg')" }}
                />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/72 px-6 py-4 text-[#F6F2E5] backdrop-blur-md">
                  <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase tracking-[-0.01em] sm:text-3xl">
                    {copy.trackItTitle}
                  </h3>
                  <span className="font-mono text-xs uppercase text-[#F6F2E5]/80">
                    {copy.trackItSub}
                  </span>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#141210]/75 sm:text-base">
                {copy.trackItDesc}
              </p>
            </Link>

            {/* Track Card 2: Management & Economics */}
            <Link href="/tracks/management" data-skord-reveal className="group block">
              <div className="relative aspect-[4/3] overflow-hidden bg-[#957D83]">
                <div
                  className="h-full w-full bg-cover bg-center opacity-55 mix-blend-multiply transition-transform duration-700 group-hover:scale-105"
                  style={{ backgroundImage: "url('/images/skord-hero.jpg')" }}
                />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/72 px-6 py-4 text-[#F6F2E5] backdrop-blur-md">
                  <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase tracking-[-0.01em] sm:text-3xl">
                    {copy.trackBizTitle}
                  </h3>
                  <span className="font-mono text-xs uppercase text-[#F6F2E5]/80">
                    {copy.trackBizSub}
                  </span>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#141210]/75 sm:text-base">
                {copy.trackBizDesc}
              </p>
            </Link>
          </div>

          <div className="mt-10 border-t border-[#141210]/15 pt-6">
            <Link
              href="/fields"
              className="inline-flex min-h-11 items-center gap-2 border border-[#141210] px-5 text-xs font-bold uppercase tracking-[0.08em] text-[#141210] transition-colors hover:bg-[#141210] hover:text-[#F6F2E5]"
            >
              <span>{copy.tracksCta}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* 4.5 INTERACTIVE ROADMAP & IN-PAGE FREECODECAMP VIDEO STUDIO */}
          {activeRoadmap && (
            <div
              data-skord-reveal
              className="mt-20 border border-[#141210]/20 bg-[#FCF9F0] p-6 sm:p-8"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-[#141210]/15 pb-5 lg:flex-row lg:items-end">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#957D83]">
                    {copy.trackItSub} · freeCodeCamp
                  </p>
                  <h3 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold uppercase leading-[0.98] tracking-[-0.02em] text-[#141210] sm:text-5xl">
                    {activeRoadmap.title[locale] ?? activeRoadmap.title.en}
                  </h3>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {previewRoadmaps.map((map) => {
                    const active = map.slug === activeRoadmap.slug;
                    return (
                      <button
                        key={map.slug}
                        type="button"
                        onClick={() => {
                          setActiveMapSlug(map.slug);
                          setSelectedVideoId(null);
                        }}
                        className={cn(
                          "cursor-pointer border px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors",
                          active
                            ? "border-[#141210] bg-[#141210] text-[#F6F2E5]"
                            : "border-[#141210]/20 bg-[#F6F2E5] text-[#141210] hover:border-[#141210]"
                        )}
                      >
                        {map.title[locale] ?? map.title.en}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-12">
                <div className="space-y-2 lg:col-span-5">
                  {roadmapNodes.slice(0, 6).map((node, idx) => {
                    const isPlaying = activeVideoNode.id === node.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedVideoId(node.id)}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between gap-3 border px-4 py-3 text-start text-xs font-semibold transition-colors",
                          isPlaying
                            ? "border-[#141210] bg-[#957D83] text-[#F6F2E5]"
                            : "border-[#141210]/15 bg-[#F6F2E5] text-[#141210] hover:border-[#141210]"
                        )}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
                          <span className="truncate">
                            0{idx + 1} · {node.title}
                          </span>
                        </span>
                        <span className="shrink-0 font-mono text-[10px] opacity-75">
                          {node.duration}
                        </span>
                      </button>
                    );
                  })}

                  <Link
                    href={`/roadmaps/${activeRoadmap.slug}`}
                    className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 bg-[#141210] px-4 text-xs font-bold uppercase tracking-[0.08em] text-[#F6F2E5] transition-colors hover:bg-[#957D83]"
                  >
                    <span>{copy.heroAltCta}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>

                <div className="lg:col-span-7">
                  <div className="aspect-video w-full overflow-hidden border border-[#141210] bg-[#141210]">
                    <iframe
                      key={activeVideoNode.youtubeId}
                      src={buildStreamingEmbedUrl(activeVideoNode.youtubeId)}
                      title={activeVideoNode.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full"
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold uppercase text-[#141210]">
                      {activeVideoNode.title}
                    </span>
                    <span className="font-mono text-[#957D83]">
                      {activeVideoNode.duration}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#141210]/70">
                    {activeVideoNode.summary}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 5. SELECTED ROLES IN SKØRD 3-COLUMN KEY/VALUE FORMAT */}
          {featuredRoles.length > 0 && (
            <div className="mt-20 grid gap-6 lg:grid-cols-3">
              {featuredRoles.map((job, idx) => (
                <Link
                  key={job.slug}
                  href={`/jobs/${job.slug}`}
                  data-skord-reveal
                  className="group flex flex-col justify-between border border-[#141210]/15 bg-[#FCF9F0] p-6 transition-colors hover:border-[#141210]"
                >
                  <div>
                    <div
                      className="flex aspect-[16/9] items-end justify-between p-4 text-[#F6F2E5]"
                      style={{
                        backgroundColor: idx === 1 ? "#957D83" : "#141210",
                      }}
                    >
                      <span className="font-mono text-xs uppercase text-[#F6F2E5]/75">
                        0{idx + 1} / IT
                      </span>
                      <span className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase">
                        {job.demandScore}%
                      </span>
                    </div>

                    <p className="mt-5 text-sm leading-relaxed text-[#141210]/75">
                      {job.summary}
                    </p>
                    <h3 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold uppercase tracking-[-0.01em] text-[#141210] group-hover:text-[#957D83]">
                      {job.title}
                    </h3>
                  </div>

                  <dl className="mt-6 space-y-2 border-t border-[#141210]/15 pt-4 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-[#141210]/55">{copy.rolesClientLabel}</dt>
                      <dd className="font-semibold">IT & Software</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#141210]/55">{copy.rolesTypeLabel}</dt>
                      <dd className="font-semibold uppercase">{job.workMode}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#141210]/55">{copy.rolesSalaryLabel}</dt>
                      <dd className="font-mono font-semibold">
                        {job.salaryMinTnd}–{job.salaryMaxTnd} TND
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#141210]/55">{copy.rolesDemandLabel}</dt>
                      <dd className="font-mono font-semibold">{job.demandScore}%</dd>
                    </div>
                  </dl>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. PARTNER VERIFICATION QUOTE HIGHLIGHT */}
      <section className="border-y border-[#141210]/15 bg-[#957D83] px-5 py-20 text-[#F6F2E5] sm:px-10 lg:px-14">
        <div className="mx-auto grid max-w-[1440px] gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-2 lg:col-span-4">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#F6F2E5]/75">
              {copy.trustLabel1}
            </p>
            <p className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase tracking-[-0.02em]">
              {copy.trustLabel2}
            </p>
          </div>
          <div data-skord-reveal className="lg:col-span-8">
            <blockquote className="font-[family-name:var(--font-display)] text-[clamp(1.65rem,3.4vw,3rem)] font-bold uppercase leading-[1.06] tracking-[-0.02em]">
              “{copy.trustQuote}”
            </blockquote>
            <Link
              href="/partners"
              className="mt-6 inline-flex min-h-10 items-center gap-2 border border-[#F6F2E5]/55 px-5 text-xs font-bold uppercase tracking-[0.08em] text-[#F6F2E5] transition-colors hover:bg-[#F6F2E5] hover:text-[#141210]"
            >
              <span>{copy.trustCta}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. TND PRICING & EDITORIAL SUMMARY */}
      <section className="bg-[#F6F2E5] px-5 py-20 text-[#141210] sm:px-10 lg:px-14">
        <div className="mx-auto max-w-[1440px]">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#957D83]">
            {copy.plansEyebrow}
          </p>
          <h2
            data-skord-reveal
            className="mt-3 max-w-4xl font-[family-name:var(--font-display)] text-[clamp(2rem,4.5vw,3.75rem)] font-bold uppercase leading-[0.98] tracking-[-0.025em]"
          >
            {copy.plansTitle}
          </h2>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <article className="flex flex-col justify-between border border-[#141210]/15 bg-[#FCF9F0] p-7">
              <div>
                <p className="font-mono text-xs uppercase text-[#957D83]">
                  {copy.plan1Meta}
                </p>
                <h3 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold uppercase">
                  {copy.plan1Title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#141210]/75">
                  {copy.plan1Desc}
                </p>
              </div>
              <Link
                href="/pricing"
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-[#141210] underline underline-offset-4 hover:text-[#957D83]"
              >
                <span>{copy.plansCta}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </article>

            <article className="flex flex-col justify-between border border-[#141210] bg-[#141210] p-7 text-[#F6F2E5]">
              <div>
                <p className="font-mono text-xs uppercase text-[#957D83]">
                  {copy.plan2Meta}
                </p>
                <h3 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold uppercase">
                  {copy.plan2Title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#F6F2E5]/80">
                  {copy.plan2Desc}
                </p>
              </div>
              <Link
                href="/signup"
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-[#F6F2E5] underline underline-offset-4 hover:text-[#957D83]"
              >
                <span>{navbarCopy.links.login} / Sign up</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* 8. MONUMENTAL SKØRD CLOSING FOOTER BAND */}
      <footer className="bg-[#957D83] px-5 pb-10 pt-20 text-[#F6F2E5] sm:px-10 lg:px-14">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-wrap items-center gap-4 font-[family-name:var(--font-display)] text-[clamp(2.5rem,7vw,6.25rem)] font-bold uppercase leading-[0.94] tracking-[-0.03em]">
            <span>{copy.closingLeft}</span>
            <Link
              href="/signup"
              className="inline-flex min-h-12 items-center border border-[#F6F2E5] bg-[#141210] px-6 py-3 font-[family-name:var(--font-sans)] text-xs font-bold uppercase tracking-[0.1em] text-[#F6F2E5] transition-colors hover:bg-[#F6F2E5] hover:text-[#141210]"
            >
              {navbarCopy.links.signup}
            </Link>
            <span>{copy.closingRight}</span>
          </div>

          <p className="mt-8 max-w-xl text-sm text-[#F6F2E5]/85">
            {copy.closingDesc}
          </p>

          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[#F6F2E5]/30 pt-6 text-xs uppercase tracking-[0.08em]">
            <span>© 2026 PathStudent · Tunisia & Remote</span>
            <nav className="flex flex-wrap gap-5 font-semibold">
              <Link href="/tracks/it" className="hover:underline">
                {navbarCopy.tracks.it}
              </Link>
              <Link href="/fields" className="hover:underline">
                {navbarCopy.links.fields}
              </Link>
              <Link href="/pricing" className="hover:underline">
                {navbarCopy.links.pricing}
              </Link>
              <Link href="/partners" className="hover:underline">
                {navbarCopy.links.partners}
              </Link>
              <Link href="/signup" className="hover:underline">
                {navbarCopy.links.signup}
              </Link>
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}
