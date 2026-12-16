import { RoadmapSidebarShell } from "@/components/layout/RoadmapSidebarShell";
import type { ItJobCardItem } from "../data";
import { RoadmapsDirectoryView } from "@/features/roadmaps/components/RoadmapsDirectoryView";
import {
  getDirectoryCopy,
  getRoadmapShellCopy,
} from "@/features/roadmaps/copy";

type LandingViewProps = {
  locale: "fr" | "ar" | "en";
  itJobs: ItJobCardItem[];
};

/**
 * Renders the roadmap.sh/roadmaps directory sheet inside the persistent dark sidebar shell.
 */
export async function LandingView({ locale, itJobs }: LandingViewProps) {
  const [sidebarCopy, directoryCopy] = await Promise.all([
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
