import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { RoadmapSidebarShell } from "@/components/layout/RoadmapSidebarShell";
import { getPublicFieldsAndJobs } from "@/features/public-pages/data";
import {
  getDetailCopy,
  getRoadmapShellCopy,
} from "@/features/roadmaps/copy";
import { TrackLandingView } from "@/features/tracks/components/TrackLandingView";
import { parseLocale } from "@/server/i18n/locale";

const VALID_TRACKS = new Set(["it", "management", "economics", "accounting"]);

type TrackPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export function generateStaticParams() {
  return ["it", "management", "economics", "accounting"].map((slug) => ({
    slug,
  }));
}

export default async function TrackPage({ params }: TrackPageProps) {
  const { locale: rawLocale, slug } = await params;
  if (!VALID_TRACKS.has(slug)) {
    notFound();
  }

  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const [sidebarCopy, detailCopy, catalog] = await Promise.all([
    getRoadmapShellCopy(),
    getDetailCopy(),
    getPublicFieldsAndJobs(locale),
  ]);

  const trackJobs = catalog.jobs.filter((j) => j.fieldSlug === slug);

  return (
    <RoadmapSidebarShell copy={sidebarCopy}>
      <TrackLandingView
        trackSlug={slug}
        locale={locale}
        jobs={trackJobs}
        detailCopy={detailCopy}
      />
    </RoadmapSidebarShell>
  );
}
