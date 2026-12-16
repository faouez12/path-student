import { setRequestLocale } from "next-intl/server";
import { QuestWorldMapView } from "@/features/quests/components/QuestWorldMapView";
import { getQuestsCopy } from "@/features/quests/copy";
import { parseLocale } from "@/server/i18n/locale";

type QuestsPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function QuestsWorldMapPage({ params }: QuestsPageProps) {
  const { locale: rawLocale } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const copy = await getQuestsCopy();
  return <QuestWorldMapView locale={locale} copy={copy} />;
}
