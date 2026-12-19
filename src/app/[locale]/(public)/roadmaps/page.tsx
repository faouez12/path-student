import { setRequestLocale } from "next-intl/server";
import { RoadmapSidebarShell } from "@/components/layout/RoadmapSidebarShell";
import { getItHomeCatalog } from "@/features/landing/data";
import { RoadmapsDirectoryView } from "@/features/roadmaps/components/RoadmapsDirectoryView";
import {
  getDirectoryCopy,
  getRoadmapShellCopy,
} from "@/features/roadmaps/copy";
import { parseLocale } from "@/server/i18n/locale";

type RoadmapsPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function RoadmapsDirectoryPage({
  params,
}: RoadmapsPageProps) {
  const { locale: rawLocale } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const [{ itJobs }, sidebarCopy, directoryCopy] = await Promise.all([
    getItHomeCatalog(locale),
    getRoadmapShellCopy(),
    getDirectoryCopy(),
  ]);

  return (
    <RoadmapSidebarShell copy={sidebarCopy}>
      <RoadmapsDirectoryView
        locale={locale}
        itJobs={itJobs}
        copy={directoryCopy}
      />
    </RoadmapSidebarShell>
  );
}
