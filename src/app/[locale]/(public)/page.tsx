import { setRequestLocale } from "next-intl/server";
import { LandingView } from "@/features/landing/components/LandingView";
import { getItHomeCatalog } from "@/features/landing/data";
import { parseLocale } from "@/server/i18n/locale";

export const instant = false;

type LandingPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function LandingPage({ params }: LandingPageProps) {
  const { locale: rawLocale } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const { itJobs } = await getItHomeCatalog(locale);

  return <LandingView locale={locale} itJobs={itJobs} />;
}
