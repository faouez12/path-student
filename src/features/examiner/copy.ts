import { getTranslations } from "next-intl/server";

export type ExaminerCopy = {
  eyebrow: string;
  title: string;
  subtitle: string;
  modeExam: string;
  modeMock: string;
  skillLabel: string;
  startBtn: string;
  starting: string;
  turnBadgeTemplate: string;
  answerLabel: string;
  answerPlaceholder: string;
  sendTurnBtn: string;
  evaluating: string;
  finishBtn: string;
  finishing: string;
  turnScoreTemplate: string;
  finalBadge: string;
  finalScoreTemplate: string;
  newSessionBtn: string;
  upgradeNotice: string;
  upgradeCta: string;
};

export async function getExaminerCopy(): Promise<ExaminerCopy> {
  const t = await getTranslations("examiner");
  return {
    eyebrow: t("eyebrow"),
    title: t("title"),
    subtitle: t("subtitle"),
    modeExam: t("modeExam"),
    modeMock: t("modeMock"),
    skillLabel: t("skillLabel"),
    startBtn: t("startBtn"),
    starting: t("starting"),
    turnBadgeTemplate: t.raw("turnBadge") as string,
    answerLabel: t("answerLabel"),
    answerPlaceholder: t("answerPlaceholder"),
    sendTurnBtn: t("sendTurnBtn"),
    evaluating: t("evaluating"),
    finishBtn: t("finishBtn"),
    finishing: t("finishing"),
    turnScoreTemplate: t.raw("turnScore") as string,
    finalBadge: t("finalBadge"),
    finalScoreTemplate: t.raw("finalScore") as string,
    newSessionBtn: t("newSessionBtn"),
    upgradeNotice: t("upgradeNotice"),
    upgradeCta: t("upgradeCta"),
  };
}
