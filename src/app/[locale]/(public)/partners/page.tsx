import { setRequestLocale } from "next-intl/server";
import { RoadmapSidebarShell } from "@/components/layout/RoadmapSidebarShell";
import { PartnersView } from "@/features/public-pages/components/PartnersView";
import { getPartnersCopy } from "@/features/public-pages/copy";
import { getPublicPartnerCompanies } from "@/features/public-pages/data";
import { getRoadmapShellCopy } from "@/features/roadmaps/copy";
import { parseLocale } from "@/server/i18n/locale";

export const instant = false;

type PartnersPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function PartnersPage({ params }: PartnersPageProps) {
  const { locale: rawLocale } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const [sidebarCopy, partnersCopy, companies] = await Promise.all([
    getRoadmapShellCopy(),
    getPartnersCopy(),
    getPublicPartnerCompanies(),
  ]);

  return (
    <RoadmapSidebarShell copy={sidebarCopy}>
      <PartnersView companies={companies} copy={partnersCopy} />
    </RoadmapSidebarShell>
  );
}
