import { getTranslations } from "next-intl/server";

export type SettingsCopy = {
  eyebrow: string;
  title: string;
  subtitle: string;
  profileHeading: string;
  countryLabel: string;
  cityLabel: string;
  levelLabel: string;
  saveProfileBtn: string;
  savedNotice: string;
  jobsHeading: string;
  currentGoalTemplate: string;
  noGoalLabel: string;
  switchJobBtn: string;
  activeGoalTag: string;
  upgradeNotice: string;
  upgradeCta: string;
  levels: Record<string, string>;
};

export async function getSettingsCopy(): Promise<SettingsCopy> {
  const [t, tOnb] = await Promise.all([
    getTranslations("settings"),
    getTranslations("onboarding"),
  ]);
  return {
    eyebrow: t("eyebrow"),
    title: t("title"),
    subtitle: t("subtitle"),
    profileHeading: t("profileHeading"),
    countryLabel: t("countryLabel"),
    cityLabel: t("cityLabel"),
    levelLabel: t("levelLabel"),
    saveProfileBtn: t("saveProfileBtn"),
    savedNotice: t("savedNotice"),
    jobsHeading: t("jobsHeading"),
    currentGoalTemplate: t.raw("currentGoalLabel") as string,
    noGoalLabel: t("noGoalLabel"),
    switchJobBtn: t("switchJobBtn"),
    activeGoalTag: t("activeGoalTag"),
    upgradeNotice: t("upgradeNotice"),
    upgradeCta: t("upgradeCta"),
    levels: tOnb.raw("levels") as Record<string, string>,
  };
}
