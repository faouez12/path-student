import { getTranslations, setRequestLocale } from "next-intl/server";
import { StudentPortfolioView } from "@/features/portfolio/components/StudentPortfolioView";
import { parseLocale } from "@/server/i18n/locale";

type PortfolioPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function PortfolioPage({ params }: PortfolioPageProps) {
  const { locale: rawLocale } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const t = await getTranslations("portfolioHub");
  return (
    <StudentPortfolioView
      locale={locale}
      copy={{
        eyebrow: t("eyebrow"),
        title: t("title"),
        subtitle: t("subtitle"),
        authRequired: t("authRequired"),
        signInBtn: t("signInBtn"),
        exportCvBtn: t("exportCvBtn"),
        exportingCv: t("exportingCv"),
        downloadCvReady: t("downloadCvReady"),
        badgesHeading: t("badgesHeading"),
        noBadges: t("noBadges"),
        skillsHeading: t("skillsHeading"),
        mentorVerified: t("mentorVerified"),
        aiAssessed: t("aiAssessed"),
        publicSlugHeading: t("publicSlugHeading"),
        publicSlugPlaceholder: t("publicSlugPlaceholder"),
        publicToggle: t("publicToggle"),
        saveSlugBtn: t("saveSlugBtn"),
        submitProjectHeading: t("submitProjectHeading"),
        projectTitleLabel: t("projectTitleLabel"),
        projectUrlLabel: t("projectUrlLabel"),
        projectSkillLabel: t("projectSkillLabel"),
        projectNotesLabel: t("projectNotesLabel"),
        submitProjectBtn: t("submitProjectBtn"),
        projectsHeading: t("projectsHeading"),
        noProjects: t("noProjects"),
        xpLabel: t("xpLabel"),
        streakLabel: t("streakLabel"),
        verifiedProjectsLabel: t("verifiedProjectsLabel"),
      }}
    />
  );
}
