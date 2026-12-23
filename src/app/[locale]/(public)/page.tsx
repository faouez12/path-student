import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { LandingView } from "@/features/landing/components/LandingView";
import { getItHomeCatalog } from "@/features/landing/data";
import { parseLocale } from "@/server/i18n/locale";

export const instant = false;

type LandingPageProps = {
  params: Promise<{ locale: string }>;
};

async function LandingContent({ params }: LandingPageProps) {
  const { locale: rawLocale } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const { itJobs } = await getItHomeCatalog(locale);

  return <LandingView locale={locale} itJobs={itJobs} />;
}

export default function LandingPage({ params }: LandingPageProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#111315]" />}>
      <LandingContent params={params} />
    </Suspense>
  );
}
