import { setRequestLocale } from "next-intl/server";
import { StudentSettingsView } from "@/features/settings/components/StudentSettingsView";
import { getSettingsCopy } from "@/features/settings/copy";
import { parseLocale } from "@/server/i18n/locale";

export const instant = false;

type SettingsPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function StudentSettingsPage({ params }: SettingsPageProps) {
  const { locale: rawLocale } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const copy = await getSettingsCopy();
  return <StudentSettingsView locale={locale} copy={copy} />;
}
