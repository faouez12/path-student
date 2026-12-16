import type { QuestTelemetry } from "@/server/db/schema";

export type IntegrityFlag = "clean" | "review_recommended" | "high_risk";

export type IntegrityReport = {
  integrityScore: number;
  integrityFlag: IntegrityFlag;
  telemetry: QuestTelemetry;
};

/**
 * Computes an anti-cheat integrity score (0..100) from browser telemetry signals.
 */
export function computeIntegrityScore(
  rawTelemetry?: Partial<QuestTelemetry> | null
): IntegrityReport {
  const telemetry: QuestTelemetry = {
    tabSwitches: Math.max(0, Math.floor(rawTelemetry?.tabSwitches ?? 0)),
    pasteCount: Math.max(0, Math.floor(rawTelemetry?.pasteCount ?? 0)),
    focusLossMs: Math.max(0, Math.floor(rawTelemetry?.focusLossMs ?? 0)),
  };

  // Allow 1 accidental tab switch without penalty; penalize repeated switches & pastes
  const tabPenalty = Math.max(0, telemetry.tabSwitches - 1) * 12;
  const pastePenalty = telemetry.pasteCount * 15;
  const focusPenalty = Math.floor(telemetry.focusLossMs / 30_000) * 5;

  const integrityScore = Math.max(
    0,
    Math.min(100, 100 - tabPenalty - pastePenalty - focusPenalty)
  );

  const integrityFlag: IntegrityFlag =
    integrityScore >= 75
      ? "clean"
      : integrityScore >= 50
      ? "review_recommended"
      : "high_risk";

  return { integrityScore, integrityFlag, telemetry };
}
