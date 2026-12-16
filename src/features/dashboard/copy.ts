import { getTranslations } from "next-intl/server";

export type DashboardCopy = {
  eyebrow: string;
  noGoalTitle: string;
  noGoalDesc: string;
  noGoalCta: string;
  goalLabel: string;
  readinessLabel: string;
  unlockedBadge: string;
  lockedBadgeTemplate: string;
  nextQuestTitle: string;
  nextQuestEmpty: string;
  startQuestTemplate: string;
  radarTitle: string;
  radarAchieved: string;
  radarRequired: string;
  radarEmpty: string;
  roadmapTitle: string;
  roadmapEmpty: string;
  roadmapFirstTestBtn: string;
  roadmapAllBtn: string;
  internshipsTitle: string;
  internshipsEmpty: string;
  internshipsMatchTemplate: string;
  internshipsAllBtn: string;
  examinerPrompt: string;
  examinerBtn: string;
  authTitle: string;
  authDesc: string;
  signInBtn: string;
};

export async function getDashboardCopy(): Promise<DashboardCopy> {
  const t = await getTranslations("dashboard");
  return {
    eyebrow: t("eyebrow"),
    noGoalTitle: t("noGoalTitle"),
    noGoalDesc: t("noGoalDesc"),
    noGoalCta: t("noGoalCta"),
    goalLabel: t("goalLabel"),
    readinessLabel: t("readinessLabel"),
    unlockedBadge: t("unlockedBadge"),
    lockedBadgeTemplate: t.raw("lockedBadge") as string,
    nextQuestTitle: t("nextQuestTitle"),
    nextQuestEmpty: t("nextQuestEmpty"),
    startQuestTemplate: t.raw("startQuestBtn") as string,
    radarTitle: t("radarTitle"),
    radarAchieved: t("radarAchieved"),
    radarRequired: t("radarRequired"),
    radarEmpty: t("radarEmpty"),
    roadmapTitle: t("roadmapTitle"),
    roadmapEmpty: t("roadmapEmpty"),
    roadmapFirstTestBtn: t("roadmapFirstTestBtn"),
    roadmapAllBtn: t("roadmapAllBtn"),
    internshipsTitle: t("internshipsTitle"),
    internshipsEmpty: t("internshipsEmpty"),
    internshipsMatchTemplate: t.raw("internshipsMatch") as string,
    internshipsAllBtn: t("internshipsAllBtn"),
    examinerPrompt: t("examinerPrompt"),
    examinerBtn: t("examinerBtn"),
    authTitle: t("authTitle"),
    authDesc: t("authDesc"),
    signInBtn: t("signInBtn"),
  };
}
