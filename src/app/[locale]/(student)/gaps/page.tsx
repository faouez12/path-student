import { setRequestLocale } from "next-intl/server";
import { GapReportView } from "@/features/gaps/components/GapReportView";
import { getGapsCopy } from "@/features/gaps/copy";
import { parseLocale } from "@/server/i18n/locale";

type GapsPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function GapsReportPage({ params }: GapsPageProps) {
  const { locale: rawLocale } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const copy = await getGapsCopy();
  return <GapReportView locale={locale} copy={copy} />;
}
