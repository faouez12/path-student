import { setRequestLocale } from "next-intl/server";
import { TimedQuestRunner } from "@/features/quests/components/TimedQuestRunner";
import { getQuestsCopy } from "@/features/quests/copy";
import { parseLocale } from "@/server/i18n/locale";

type QuestDetailPageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function QuestRunnerPage({ params }: QuestDetailPageProps) {
  const { locale: rawLocale, id } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const copy = await getQuestsCopy();
  return <TimedQuestRunner questSlug={id} locale={locale} copy={copy} />;
}
