import { setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { AboutOrganimoView } from "@/features/about/components/AboutOrganimoView";
import { parseLocale } from "@/server/i18n/locale";

export const instant = false;

type AboutPageProps = {
  params: Promise<{ locale: string }>;
};

async function AboutPageContent({ params }: AboutPageProps) {
  const { locale: rawLocale } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  return <AboutOrganimoView locale={locale} />;
}

export default function AboutPage(props: AboutPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[100svh] w-full items-center justify-center bg-[#0b0f12] text-xs font-semibold uppercase tracking-[0.24em] text-[#99f6e4]">
          Skill Bridge
        </div>
      }
    >
      <AboutPageContent {...props} />
    </Suspense>
  );
}
