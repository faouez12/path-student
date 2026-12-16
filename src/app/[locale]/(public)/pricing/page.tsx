import { setRequestLocale } from "next-intl/server";
import { RoadmapSidebarShell } from "@/components/layout/RoadmapSidebarShell";
import { PricingView } from "@/features/public-pages/components/PricingView";
import { getPricingCopy } from "@/features/public-pages/copy";
import { getRoadmapShellCopy } from "@/features/roadmaps/copy";
import { parseLocale } from "@/server/i18n/locale";

type PricingPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function PricingPage({ params }: PricingPageProps) {
  const { locale: rawLocale } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const [sidebarCopy, pricingCopy] = await Promise.all([
    getRoadmapShellCopy(),
    getPricingCopy(),
  ]);

  return (
    <RoadmapSidebarShell copy={sidebarCopy}>
      <PricingView copy={pricingCopy} />
    </RoadmapSidebarShell>
  );
}
