"use client";

import { ArrowUpRight, Clock, Layers } from "lucide-react";
import { useState } from "react";
import {
  getRoadmapsByDomain,
  getUnifiedRoadmapEntry,
  type RoadmapDomain,
} from "@/features/roadmaps/catalog";
import type { PublicJobSummary } from "@/features/public-pages/data";
import {
  type DetailCopy,
  RoadmapDetailView,
} from "@/features/roadmaps/components/RoadmapDetailView";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/server/i18n/locale";

const TRACK_LABELS: Record<
  string,
  {
    title: { fr: string; en: string; ar: string };
    subtitle: { fr: string; en: string; ar: string };
    comingSoonNote: { fr: string; en: string; ar: string };
  }
> = {
  it: {
    title: {
      fr: "Filière Informatique & Logiciel",
      en: "IT & Software Engineering Track",
      ar: "مسار تكنولوجيا المعلومات والبرمجة",
    },
    subtitle: {
      fr: "Explorez directement nos roadmaps A–Z et regardez les cours vidéo freeCodeCamp sur la même page.",
      en: "Explore structured A–Z roadmaps directly and stream freeCodeCamp lessons right on the page.",
      ar: "تصفّح خرائط الطريق التفاعلية وشاهد دروس الفيديو المدمجة مباشرة في نفس الصفحة.",
    },
    comingSoonNote: { fr: "", en: "", ar: "" },
  },
  management: {
    title: {
      fr: "Filière Management & Gestion",
      en: "Management & Operations Track",
      ar: "مسار الإدارة وتسيير المشاريع",
    },
    subtitle: {
      fr: "Explorez nos roadmaps A–Z en gestion de projet, marketing digital, produit et supply chain avec cours vidéo Simplilearn intégrés.",
      en: "Explore structured A–Z roadmaps in project management, digital marketing, product, and operations with embedded Simplilearn video courses.",
      ar: "تصفّح خرائط طريق إدارة المشاريع والتسويق الرقمي وإدارة المنتجات مع دروس Simplilearn المدمجة مباشرة.",
    },
    comingSoonNote: { fr: "", en: "", ar: "" },
  },
  economics: {
    title: {
      fr: "Filière Économie & Finance",
      en: "Economics & Financial Analysis Track",
      ar: "مسار الاقتصاد والتحليل المالي",
    },
    subtitle: {
      fr: "Explorez nos roadmaps A–Z en finance, comptabilité et macro/microéconomie avec cours vidéo complets (Tony Bell, Jacob Clifford, freeCodeCamp & Simplilearn).",
      en: "Explore structured A–Z roadmaps in corporate finance, accounting, and macro/microeconomics with full embedded video courses.",
      ar: "تصفّح خرائط طريق المالية والمحاسبة والاقتصاد الجزئي والكلي مع دورات فيديو كاملة ومدمجة.",
    },
    comingSoonNote: { fr: "", en: "", ar: "" },
  },
  accounting: {
    title: {
      fr: "Filière Comptabilité & Audit",
      en: "Accounting & Audit Track",
      ar: "مسار المحاسبة والتدقيق",
    },
    subtitle: {
      fr: "Audit financier, comptabilité générale et fiscalité.",
      en: "Financial audit, corporate accounting, and compliance tracks.",
      ar: "التدقيق المالي والمحاسبة العامة والجباية.",
    },
    comingSoonNote: {
      fr: "Cette filière est en cours de préparation et sera mise à jour prochainement.",
      en: "This specialty track is scheduled and will be updated soon.",
      ar: "هذا التخصص قيد التحضير وسيتم تحديثه قريباً.",
    },
  },
};

export function TrackLandingView({
  trackSlug,
  locale,
  jobs,
  detailCopy,
}: {
  trackSlug: string;
  locale: SupportedLocale;
  jobs: PublicJobSummary[];
  detailCopy: DetailCopy;
}) {
  const domainKey: RoadmapDomain | null =
    trackSlug === "it"
      ? "it"
      : trackSlug === "management"
        ? "management"
        : trackSlug === "economics" || trackSlug === "accounting"
          ? "economics"
          : null;

  const domainCatalog = domainKey ? getRoadmapsByDomain(domainKey) : [];
  const defaultSlug =
    trackSlug === "accounting"
      ? "accountant-financial-reporting"
      : domainCatalog[0]?.slug ?? "";

  const [selectedSlug, setSelectedSlug] = useState(defaultSlug);

  const trackMeta = TRACK_LABELS[trackSlug] ?? TRACK_LABELS.management;

  if (domainKey && domainCatalog.length > 0) {
    const activeEntry =
      domainCatalog.find((e) => e.slug === selectedSlug) ??
      getUnifiedRoadmapEntry(selectedSlug) ??
      domainCatalog[0];

    return (
      <div className="space-y-8">
        <div className="border-b border-[#141210]/15 pb-6">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#957D83]">
            {trackMeta.title[locale]}
          </p>
          <p className="mt-1 max-w-3xl text-sm text-[#141210]/75">
            {trackMeta.subtitle[locale]}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {domainCatalog.map((entry) => {
              const active = entry.slug === activeEntry.slug;
              return (
                <button
                  key={entry.slug}
                  type="button"
                  onClick={() => setSelectedSlug(entry.slug)}
                  className={cn(
                    "cursor-pointer border px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-colors",
                    active
                      ? "border-[#141210] bg-[#141210] text-[#F6F2E5]"
                      : "border-[#141210]/20 bg-[#FCF9F0] text-[#141210] hover:border-[#141210]"
                  )}
                >
                  {entry.title[locale] ?? entry.title.en}
                </button>
              );
            })}
          </div>
        </div>

        <RoadmapDetailView
          key={activeEntry.slug}
          locale={locale}
          entry={activeEntry}
          copy={detailCopy}
        />
      </div>
    );
  }

  // Non-IT tracks (Management, Economics, Accounting)
  return (
    <div className="space-y-8">
      <header className="bg-[#957D83] p-6 text-[#F6F2E5] sm:p-10">
        <div className="inline-flex items-center gap-2 border border-[#F6F2E5]/35 bg-[#141210]/25 px-3 py-1 text-xs font-bold uppercase tracking-wider">
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{trackSlug.toUpperCase()}</span>
        </div>
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-[0.95] tracking-[-0.025em] sm:text-6xl">
          {trackMeta.title[locale]}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#F6F2E5]/90 sm:text-base">
          {trackMeta.subtitle[locale]}
        </p>
      </header>

      {/* Honest Update Notice Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#141210]/20 bg-[#FCF9F0] p-5">
        <div className="flex items-start gap-3">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#957D83]" aria-hidden="true" />
          <p className="text-sm font-semibold text-[#141210]">
            {trackMeta.comingSoonNote[locale]}
          </p>
        </div>
        <Link
          href="/tracks/it"
          className="inline-flex min-h-10 items-center gap-1.5 bg-[#141210] px-4 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] hover:bg-[#957D83]"
        >
          <span>IT Roadmaps</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Track Career Previews */}
      {jobs.length > 0 && (
        <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <Link
              key={job.slug}
              href={`/jobs/${job.slug}`}
              className="flex flex-col justify-between border border-[#141210]/15 bg-[#FCF9F0] p-5 transition-colors hover:border-[#141210]"
            >
              <div>
                <span className="font-mono text-xs font-bold text-[#957D83]">
                  {job.salaryMinTnd}–{job.salaryMaxTnd} TND
                </span>
                <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#141210]">
                  {job.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#141210]/70">
                  {job.summary}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#141210]">
                <span>Explore role</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </section>
      )}
    </div>
  );
}
