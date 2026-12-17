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
  domainTitle: string;
  domainSubtitle: string;
  domainJobsCountTemplate: string;
  domainChooseBtn: string;
  jobStepTitle: string;
  jobStepSubtitle: string;
  jobSelectBtn: string;
  searchJobsPlaceholder: string;
  dreamJobTagline: string;
  dreamJobReplayBtn: string;
  customGoalToggleBtn: string;
  customGoalPlaceholder: string;
  customGoalGenerateBtn: string;
  customGoalGenerating: string;
  pageLabelTemplate: string;
  noJobsMatch: string;
  blueprintTitle: string;
  blueprintSkillsHeading: string;
  blueprintPathHeading: string;
  blueprintTimelineNote: string;
  blueprintTargetLevelTemplate: string;
  blueprintCoreTag: string;
  beginTestBtn: string;
  loadingTest: string;
  quizTitle: string;
  quizSubtitle: string;
  quizSelectedHint: string;
  quizGeminiBadge: string;
  quizFallbackBadge: string;
  quizProgressTemplate: string;
  quizSubmit: string;
  submitting: string;
  resultsTitleTemplate: string;
  resultsXpTemplate: string;
  resultsGapsHeading: string;
  resultsFormationsHeading: string;
  resultsWatchInline: string;
  resultsOpenExternal: string;
  resultsFreeTag: string;
  resultsPaidTagTemplate: string;
  enterWelcomeBtn: string;
  goDashboardBtn: string;
  settingsHint: string;
  settingsLink: string;
  backBtn: string;
  nextStepBtn: string;
  saving: string;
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
    domainTitle: t("domainTitle"),
    domainSubtitle: t("domainSubtitle"),
    domainJobsCountTemplate: t.raw("domainJobsCount") as string,
    domainChooseBtn: t("domainChooseBtn"),
    jobStepTitle: t("jobStepTitle"),
    jobStepSubtitle: t("jobStepSubtitle"),
    jobSelectBtn: t("jobSelectBtn"),
    searchJobsPlaceholder: t("searchJobsPlaceholder"),
    dreamJobTagline: t("dreamJobTagline"),
    dreamJobReplayBtn: t("dreamJobReplayBtn"),
    customGoalToggleBtn: t("customGoalToggleBtn"),
    customGoalPlaceholder: t("customGoalPlaceholder"),
    customGoalGenerateBtn: t("customGoalGenerateBtn"),
    customGoalGenerating: t("customGoalGenerating"),
    pageLabelTemplate: t.raw("pageLabel") as string,
    noJobsMatch: t("noJobsMatch"),
    blueprintTitle: t("blueprintTitle"),
    blueprintSkillsHeading: t("blueprintSkillsHeading"),
    blueprintPathHeading: t("blueprintPathHeading"),
    blueprintTimelineNote: t("blueprintTimelineNote"),
    blueprintTargetLevelTemplate: t.raw("blueprintTargetLevel") as string,
    blueprintCoreTag: t("blueprintCoreTag"),
    beginTestBtn: t("beginTestBtn"),
    loadingTest: t("loadingTest"),
    quizTitle: t("quizTitle"),
    quizSubtitle: t("quizSubtitle"),
    quizSelectedHint: t("quizSelectedHint"),
    quizGeminiBadge: t("quizGeminiBadge"),
    quizFallbackBadge: t("quizFallbackBadge"),
    quizProgressTemplate: t.raw("quizProgress") as string,
    quizSubmit: t("quizSubmit"),
    submitting: t("submitting"),
    resultsTitleTemplate: t.raw("resultsTitle") as string,
    resultsXpTemplate: t.raw("resultsXp") as string,
    resultsGapsHeading: t("resultsGapsHeading"),
    resultsFormationsHeading: t("resultsFormationsHeading"),
    resultsWatchInline: t("resultsWatchInline"),
    resultsOpenExternal: t("resultsOpenExternal"),
    resultsFreeTag: t("resultsFreeTag"),
    resultsPaidTagTemplate: t.raw("resultsPaidTag") as string,
    enterWelcomeBtn: t("enterWelcomeBtn"),
    goDashboardBtn: t("goDashboardBtn"),
    settingsHint: t("settingsHint"),
    settingsLink: t("settingsLink"),
    backBtn: t("backBtn"),
    nextStepBtn: t("nextStepBtn"),
    saving: t("saving"),
  };
}
