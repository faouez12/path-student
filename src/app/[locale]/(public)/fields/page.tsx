import { setRequestLocale } from "next-intl/server";
import { RoadmapSidebarShell } from "@/components/layout/RoadmapSidebarShell";
import { FieldsExplorerView } from "@/features/public-pages/components/FieldsExplorerView";
import { getFieldsCopy } from "@/features/public-pages/copy";
import { getPublicFieldsAndJobs } from "@/features/public-pages/data";
import { getRoadmapShellCopy } from "@/features/roadmaps/copy";
import { parseLocale } from "@/server/i18n/locale";

type FieldsPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function FieldsPage({ params }: FieldsPageProps) {
  const { locale: rawLocale } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const [sidebarCopy, fieldsCopy, catalog] = await Promise.all([
    getRoadmapShellCopy(),
    getFieldsCopy(),
    getPublicFieldsAndJobs(locale),
  ]);

  return (
    <RoadmapSidebarShell copy={sidebarCopy}>
      <FieldsExplorerView
        fields={catalog.fields}
        jobs={catalog.jobs}
        copy={fieldsCopy}
      />
    </RoadmapSidebarShell>
  );
}
