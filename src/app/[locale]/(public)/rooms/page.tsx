import { setRequestLocale } from "next-intl/server";
import { RoadmapSidebarShell } from "@/components/layout/RoadmapSidebarShell";
import { getRoadmapShellCopy } from "@/features/roadmaps/copy";
import { RoomsLobbyView } from "@/features/rooms/components/RoomsLobbyView";
import { parseLocale } from "@/server/i18n/locale";

type RoomsPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function RoomsLobbyPage({ params }: RoomsPageProps) {
  const { locale: rawLocale } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const sidebarCopy = await getRoadmapShellCopy();
  return (
    <RoadmapSidebarShell copy={sidebarCopy}>
      <RoomsLobbyView />
    </RoadmapSidebarShell>
  );
}
