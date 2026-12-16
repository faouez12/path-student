import { getTranslations } from "next-intl/server";

export type OnboardingCopy = {
  eyebrow: string;
  title: string;
  subtitle: string;
  authRequiredTitle: string;
  authRequiredDesc: string;
  signInBtn: string;
  signUpBtn: string;
  stepLabels: string[];
  step1Title: string;
  countryLabel: string;
  cityLabel: string;
  cityPlaceholder: string;
  levelLabel: string;
  levels: Record<string, string>;
  nextStepBtn: string;
  saving: string;
  modeQuiz: string;
  modeField: string;
  modeCv: string;
  quizProgressTemplate: string;
  quizSubmit: string;
  fieldTitle: string;
  fieldActive: string;
  fieldSoon: string;
  cvTitle: string;
  cvSubtitle: string;
  cvFileLabel: string;
  cvTextLabel: string;
  cvTextPlaceholder: string;
  cvAnalyzeBtn: string;
  cvExtractedTitle: string;
  step3Title: string;
  step3Subtitle: string;
  fitBadgeTemplate: string;
  demandBadgeTemplate: string;
  lockGoalBtn: string;
  lockedSuccess: string;
  goDashboardBtn: string;
  browseJobsBtn: string;
  backBtn: string;
};

export async function getOnboardingCopy(): Promise<OnboardingCopy> {
  const t = await getTranslations("onboarding");
  return {
    eyebrow: t("eyebrow"),
    title: t("title"),
    subtitle: t("subtitle"),
    authRequiredTitle: t("authRequiredTitle"),
    authRequiredDesc: t("authRequiredDesc"),
    signInBtn: t("signInBtn"),
    signUpBtn: t("signUpBtn"),
    stepLabels: t.raw("stepLabels") as string[],
    step1Title: t("step1Title"),
    countryLabel: t("countryLabel"),
    cityLabel: t("cityLabel"),
    cityPlaceholder: t("cityPlaceholder"),
    levelLabel: t("levelLabel"),
    levels: t.raw("levels") as Record<string, string>,
    nextStepBtn: t("nextStepBtn"),
    saving: t("saving"),
    modeQuiz: t("modeQuiz"),
    modeField: t("modeField"),
    modeCv: t("modeCv"),
    quizProgressTemplate: t.raw("quizProgress") as string,
    quizSubmit: t("quizSubmit"),
    fieldTitle: t("fieldTitle"),
    fieldActive: t("fieldActive"),
    fieldSoon: t("fieldSoon"),
    cvTitle: t("cvTitle"),
    cvSubtitle: t("cvSubtitle"),
    cvFileLabel: t("cvFileLabel"),
    cvTextLabel: t("cvTextLabel"),
    cvTextPlaceholder: t("cvTextPlaceholder"),
    cvAnalyzeBtn: t("cvAnalyzeBtn"),
    cvExtractedTitle: t("cvExtractedTitle"),
    step3Title: t("step3Title"),
    step3Subtitle: t("step3Subtitle"),
    fitBadgeTemplate: t.raw("fitBadge") as string,
    demandBadgeTemplate: t.raw("demandBadge") as string,
    lockGoalBtn: t("lockGoalBtn"),
    lockedSuccess: t("lockedSuccess"),
    goDashboardBtn: t("goDashboardBtn"),
    browseJobsBtn: t("browseJobsBtn"),
    backBtn: t("backBtn"),
  };
}
