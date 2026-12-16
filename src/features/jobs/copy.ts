import { getTranslations } from "next-intl/server";

export type JobsCopy = {
  eyebrow: string;
  title: string;
  subtitle: string;
  currentGoalTemplate: string;
  searchPlaceholder: string;
  allFields: string;
  allModes: string;
  allLevels: string;
  workModes: Record<"onsite" | "hybrid" | "remote", string>;
  difficulties: Record<"beginner" | "intermediate" | "advanced", string>;
  salaryUnit: string;
  demandLabel: string;
  skillsCountTemplate: string;
  viewDetailBtn: string;
  setGoalBtn: string;
  activeGoalBadge: string;
  upgradeNotice: string;
  upgradeCta: string;
  emptyTitle: string;
  resetFilters: string;
  detailBack: string;
  dailyTasksTitle: string;
  requiredSkillsTitle: string;
  coreSkillBadge: string;
  targetLevelTemplate: string;
  backupJobsTitle: string;
  backupJobsSubtitle: string;
  startQuestBtn: string;
  signInToLock: string;
};

export async function getJobsCopy(): Promise<JobsCopy> {
  const t = await getTranslations("jobs");
  return {
    eyebrow: t("eyebrow"),
    title: t("title"),
    subtitle: t("subtitle"),
    currentGoalTemplate: t.raw("currentGoalBanner") as string,
    searchPlaceholder: t("searchPlaceholder"),
    allFields: t("allFields"),
    allModes: t("allModes"),
    allLevels: t("allLevels"),
    workModes: {
      onsite: t("workModes.onsite"),
      hybrid: t("workModes.hybrid"),
      remote: t("workModes.remote"),
    },
    difficulties: {
      beginner: t("difficulties.beginner"),
      intermediate: t("difficulties.intermediate"),
      advanced: t("difficulties.advanced"),
    },
    salaryUnit: t("salaryUnit"),
    demandLabel: t("demandLabel"),
    skillsCountTemplate: t.raw("skillsCount") as string,
    viewDetailBtn: t("viewDetailBtn"),
    setGoalBtn: t("setGoalBtn"),
    activeGoalBadge: t("activeGoalBadge"),
    upgradeNotice: t("upgradeNotice"),
    upgradeCta: t("upgradeCta"),
    emptyTitle: t("emptyTitle"),
    resetFilters: t("resetFilters"),
    detailBack: t("detailBack"),
    dailyTasksTitle: t("dailyTasksTitle"),
    requiredSkillsTitle: t("requiredSkillsTitle"),
    coreSkillBadge: t("coreSkillBadge"),
    targetLevelTemplate: t.raw("targetLevelLabel") as string,
    backupJobsTitle: t("backupJobsTitle"),
    backupJobsSubtitle: t("backupJobsSubtitle"),
    startQuestBtn: t("startQuestBtn"),
    signInToLock: t("signInToLock"),
  };
}
