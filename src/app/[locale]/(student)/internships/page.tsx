import { getTranslations, setRequestLocale } from "next-intl/server";
import { InternshipsHubView } from "@/features/internships/components/InternshipsHubView";
import { parseLocale } from "@/server/i18n/locale";

export const instant = false;

type InternshipsPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function InternshipsPage({ params }: InternshipsPageProps) {
  const { locale: rawLocale } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const t = await getTranslations("internshipsHub");
  return (
    <InternshipsHubView
      locale={locale}
      copy={{
        eyebrow: t("eyebrow"),
        title: t("title"),
        subtitle: t("subtitle"),
        searchPlaceholder: t("searchPlaceholder"),
        allModes: t("allModes"),
        paidOnly: t("paidOnly"),
        matchLabel: t("matchLabel"),
        minReadinessTemplate: t.raw("minReadiness") as string,
        applyBtn: t("applyBtn"),
        appliedTag: t("appliedTag"),
        applying: t("applying"),
        readinessLockedTemplate: t.raw("readinessLocked") as string,
        upgradeNeeded: t("upgradeNeeded"),
        signInPrompt: t("signInPrompt"),
        applicationsHeading: t("applicationsHeading"),
        noApplications: t("noApplications"),
        emptyOffers: t("emptyOffers"),
        paidLabelTemplate: t.raw("paidLabel") as string,
        unpaidLabel: t("unpaidLabel"),
        durationMonthsTemplate: t.raw("durationMonths") as string,
      }}
    />
  );
}
