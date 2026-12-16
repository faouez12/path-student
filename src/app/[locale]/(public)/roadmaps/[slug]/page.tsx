import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { RoadmapSidebarShell } from "@/components/layout/RoadmapSidebarShell";
import {
  getRoadmapCatalogEntry,
  IT_ROADMAP_CATALOG,
} from "@/features/landing/it-roadmaps-data";
import { RoadmapDetailView } from "@/features/roadmaps/components/RoadmapDetailView";
import {
  getDetailCopy,
  getRoadmapShellCopy,
} from "@/features/roadmaps/copy";
import { parseLocale } from "@/server/i18n/locale";

export function generateStaticParams() {
  return IT_ROADMAP_CATALOG.map((entry) => ({ slug: entry.slug }));
}

type RoadmapSlugPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export default async function RoadmapSlugPage({
  params,
}: RoadmapSlugPageProps) {
  const { locale: rawLocale, slug } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const entry = getRoadmapCatalogEntry(slug);
  if (!entry) {
    notFound();
  }

  const [sidebarCopy, detailCopy] = await Promise.all([
    getRoadmapShellCopy(),
    getDetailCopy(),
  ]);

  return (
    <RoadmapSidebarShell copy={sidebarCopy}>
      <RoadmapDetailView locale={locale} entry={entry} copy={detailCopy} />
    </RoadmapSidebarShell>
  );
}
