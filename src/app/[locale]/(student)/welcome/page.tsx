import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  WelcomeObserverExperience,
  type WelcomeSlide,
} from "@/features/welcome/components/WelcomeObserverExperience";
import { parseLocale } from "@/server/i18n/locale";

type WelcomePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function WelcomePage({ params }: WelcomePageProps) {
  const { locale: rawLocale } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const t = await getTranslations("welcome");
  return (
    <WelcomeObserverExperience
      locale={locale}
      copy={{
        skipBtn: t("skipBtn"),
        scrollHint: t("scrollHint"),
        enterBtn: t("enterBtn"),
        slides: t.raw("slides") as WelcomeSlide[],
      }}
    />
  );
}
