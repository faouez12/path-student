import { getTranslations } from "next-intl/server";

export type ResultsCopy = {
  eyebrow: string;
  title: string;
  aiBadge: string;
  integrityBadgeTemplate: string;
  scoreSummaryTemplate: string;
  readinessTitleTemplate: string;
  radarHeading: string;
  feedbackHeading: string;
  fixGapsBtn: string;
  backDashboard: string;
  radarAchieved: string;
  radarRequired: string;
};

export type GapsCopy = {
  eyebrow: string;
  title: string;
  subtitle: string;
  noGoalTitle: string;
  noGoalCta: string;
  allClosedTitle: string;
  allClosedDesc: string;
  currentVsTargetTemplate: string;
  coreBadge: string;
  statusUntested: string;
  statusAi: string;
  statusMentor: string;
  recommendedCourseTemplate: string;
  fixItBtn: string;
  generatingPlan: string;
  backupTitle: string;
};

export async function getResultsCopy(): Promise<ResultsCopy> {
  const [t, tDash] = await Promise.all([
    getTranslations("results"),
    getTranslations("dashboard"),
  ]);

  return {
    eyebrow: t("eyebrow"),
    title: t("title"),
    aiBadge: t("aiBadge"),
    integrityBadgeTemplate: t.raw("integrityBadge") as string,
    scoreSummaryTemplate: t.raw("scoreSummary") as string,
    readinessTitleTemplate: t.raw("readinessTitle") as string,
    radarHeading: t("radarHeading"),
    feedbackHeading: t("feedbackHeading"),
    fixGapsBtn: t("fixGapsBtn"),
    backDashboard: t("backDashboard"),
    radarAchieved: tDash("radarAchieved"),
    radarRequired: tDash("radarRequired"),
  };
}

export async function getGapsCopy(): Promise<GapsCopy> {
  const t = await getTranslations("gaps");
  return {
    eyebrow: t("eyebrow"),
    title: t("title"),
    subtitle: t("subtitle"),
    noGoalTitle: t("noGoalTitle"),
    noGoalCta: t("noGoalCta"),
    allClosedTitle: t("allClosedTitle"),
    allClosedDesc: t("allClosedDesc"),
    currentVsTargetTemplate: t.raw("currentVsTarget") as string,
    coreBadge: t("coreBadge"),
    statusUntested: t("statusUntested"),
    statusAi: t("statusAi"),
    statusMentor: t("statusMentor"),
    recommendedCourseTemplate: t.raw("recommendedCourse") as string,
    fixItBtn: t("fixItBtn"),
    generatingPlan: t("generatingPlan"),
    backupTitle: t("backupTitle"),
  };
}
