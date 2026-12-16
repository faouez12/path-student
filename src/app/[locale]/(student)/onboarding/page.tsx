import { setRequestLocale } from "next-intl/server";
import { OnboardingWizard } from "@/features/onboarding/components/OnboardingWizard";
import { getOnboardingCopy } from "@/features/onboarding/copy";
import { parseLocale } from "@/server/i18n/locale";

type OnboardingPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function OnboardingPage({ params }: OnboardingPageProps) {
  const { locale: rawLocale } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const copy = await getOnboardingCopy();
  return <OnboardingWizard locale={locale} copy={copy} />;
}
