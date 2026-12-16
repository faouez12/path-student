import { getTranslations } from "next-intl/server";

export type QuestsCopy = {
  eyebrow: string;
  title: string;
  subtitle: string;
  allQuests: string;
  completedStatTemplate: string;
  newQuestBadge: string;
  durationBadgeTemplate: string;
  levelBadgeTemplate: string;
  startBtn: string;
  retestBtn: string;
  upgradeTitle: string;
  upgradeDesc: string;
  upgradeCta: string;
  backToMap: string;
  timerLabel: string;
  integrityNote: string;
  taskProgressTemplate: string;
  answerPlaceholder: string;
  prevBtn: string;
  nextBtn: string;
  submitBtn: string;
  submitting: string;
  resultBadgeTemplate: string;
  resultScoreTemplate: string;
  resultXpTemplate: string;
  newReadinessTemplate: string;
  feedbackTitle: string;
  toGapsBtn: string;
  toDashboardBtn: string;
  typeLabels: Record<
    "code_debug" | "case_study" | "short_answer" | "mcq" | "spreadsheet",
    string
  >;
};

export async function getQuestsCopy(): Promise<QuestsCopy> {
  const [t, tDemo] = await Promise.all([
    getTranslations("quests"),
    getTranslations("demo"),
  ]);

  return {
    eyebrow: t("eyebrow"),
    title: t("title"),
    subtitle: t("subtitle"),
    allQuests: t("allQuests"),
    completedStatTemplate: t.raw("completedStat") as string,
    newQuestBadge: t("newQuestBadge"),
    durationBadgeTemplate: t.raw("durationBadge") as string,
    levelBadgeTemplate: t.raw("levelBadge") as string,
    startBtn: t("startBtn"),
    retestBtn: t("retestBtn"),
    upgradeTitle: t("upgradeTitle"),
    upgradeDesc: t("upgradeDesc"),
    upgradeCta: t("upgradeCta"),
    backToMap: t("backToMap"),
    timerLabel: t("timerLabel"),
    integrityNote: t("integrityNote"),
    taskProgressTemplate: t.raw("taskProgress") as string,
    answerPlaceholder: t("answerPlaceholder"),
    prevBtn: t("prevBtn"),
    nextBtn: t("nextBtn"),
    submitBtn: t("submitBtn"),
    submitting: t("submitting"),
    resultBadgeTemplate: t.raw("resultBadge") as string,
    resultScoreTemplate: t.raw("resultScoreTitle") as string,
    resultXpTemplate: t.raw("resultXp") as string,
    newReadinessTemplate: t.raw("newReadiness") as string,
    feedbackTitle: t("feedbackTitle"),
    toGapsBtn: t("toGapsBtn"),
    toDashboardBtn: t("toDashboardBtn"),
    typeLabels: {
      code_debug: tDemo("typeLabel.code_debug"),
      case_study: tDemo("typeLabel.case_study"),
      short_answer: tDemo("typeLabel.short_answer"),
      mcq: tDemo("typeLabel.mcq"),
      spreadsheet: tDemo("typeLabel.spreadsheet"),
    },
  };
}
