import { setRequestLocale } from "next-intl/server";
import { AttemptResultView } from "@/features/gaps/components/AttemptResultView";
import { getResultsCopy } from "@/features/gaps/copy";
import { parseLocale } from "@/server/i18n/locale";

type ResultPageProps = {
  params: Promise<{ locale: string; attemptId: string }>;
};

export default async function AttemptResultPage({ params }: ResultPageProps) {
  const { locale: rawLocale, attemptId } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const copy = await getResultsCopy();
  return <AttemptResultView attemptId={attemptId} locale={locale} copy={copy} />;
}
