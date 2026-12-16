"use client";

import {
  CheckCircle2,
  Clock,
  RefreshCw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

type DemoTask = {
  id: string;
  taskType: "code_debug" | "case_study" | "short_answer" | "mcq" | "spreadsheet";
  prompt: string;
  payload: {
    snippet?: string;
    options?: Array<{ id: string; label: string }>;
    maxLength?: number;
  };
  timeLimitSeconds: number;
  maxScore: number;
  sortOrder: number;
};

type DemoQuestPayload = {
  locale: string;
  quest: {
    id: string;
    slug: string;
    fieldSlug: string;
    title: string;
    estimatedMinutes: number;
    xpReward: number;
    tasks: DemoTask[];
  };
};

type DemoSubmitResponse = {
  previewToken: string;
  questSlug: string;
  totalScore: number;
  maxScore: number;
  readinessEstimatePct: number;
  breakdown: Array<{
    taskId: string;
    score: number;
    maxScore: number;
    passed: boolean;
  }>;
  signUpRequiredForFullReport: boolean;
};

export type DemoCopy = {
  backToMaps: string;
  eyebrow: string;
  loading: string;
  errorLoad: string;
  retry: string;
  fieldIt: string;
  fieldManagement: string;
  fieldEconomics: string;
  questionProgressTemplate: string;
  typeLabels: Record<DemoTask["taskType"], string>;
  answerPlaceholder: string;
  prevBtn: string;
  nextBtn: string;
  submitBtn: string;
  submitting: string;
  resultTitle: string;
  resultScoreTemplate: string;
  resultLowNote: string;
  resultHighNote: string;
  questionResultPass: string;
  questionResultFail: string;
  saveCta: string;
  retakeBtn: string;
  exploreBtn: string;
};

/**
 * Interactive 5-question visitor demo quest wired to GET & POST /api/demo/quest.
 */
export function DemoQuestRunner({
  locale,
  copy,
}: {
  locale: "fr" | "ar" | "en";
  copy: DemoCopy;
}) {
  const [fieldSlug, setFieldSlug] = useState<"it" | "management" | "economics">("it");
  const [questData, setQuestData] = useState<DemoQuestPayload["quest"] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<DemoSubmitResponse | null>(null);

  const loading = questData === null && error === null;

  useEffect(() => {
    let cancelled = false;
    apiFetch<DemoQuestPayload>(
      `/api/demo/quest?field=${fieldSlug}&locale=${locale}`
    )
      .then((res) => {
        if (!cancelled) {
          setQuestData(res.quest);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : copy.errorLoad);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [copy.errorLoad, fieldSlug, locale, reloadNonce]);

  function resetDemoState(nextField: "it" | "management" | "economics") {
    setQuestData(null);
    setError(null);
    setResult(null);
    setStepIdx(0);
    setAnswers({});
    setFieldSlug(nextField);
    setReloadNonce((n) => n + 1);
  }

  async function handleSubmit() {
    if (!questData) return;
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        questSlug: questData.slug,
        locale,
        answers: questData.tasks.map((t) => ({
          taskId: t.id,
          response: answers[t.id] ?? "",
        })),
      };
      const res = await apiFetch<DemoSubmitResponse>("/api/demo/quest", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem("demoPreviewToken", res.previewToken);
      }
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.errorLoad);
    } finally {
      setSubmitting(false);
    }
  }

  const tasks = questData?.tasks ?? [];
  const currentTask = tasks[stepIdx];
  const currentAnswer = currentTask ? answers[currentTask.id] ?? "" : "";
  const isLastStep = stepIdx >= tasks.length - 1;

  return (
    <div className="p-3 sm:p-5 lg:p-6">
      <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl bg-white p-6 text-slate-900 shadow-2xl sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
          <Link
            href="/roadmaps"
            className="text-xs font-semibold text-slate-500 transition-colors hover:text-slate-900"
          >
            {copy.backToMaps}
          </Link>

          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {(
              [
                { id: "it", label: copy.fieldIt },
                { id: "management", label: copy.fieldManagement },
                { id: "economics", label: copy.fieldEconomics },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => resetDemoState(f.id)}
                className={cn(
                  "cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition-colors",
                  fieldSlug === f.id
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-900"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-slate-500">
            {copy.loading}
          </div>
        ) : error ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => resetDemoState(fieldSlug)}
              className="mt-4 inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{copy.retry}</span>
            </button>
          </div>
        ) : result ? (
          /* Result View */
          <div className="py-6">
            <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-indigo-600">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{copy.eyebrow}</span>
                </p>
                <h1 className="mt-1 text-2xl font-extrabold text-slate-950 sm:text-3xl">
                  {copy.resultTitle}
                </h1>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-end">
                <p
                  className={cn(
                    "font-mono text-3xl font-extrabold",
                    result.readinessEstimatePct >= 70
                      ? "text-emerald-600"
                      : result.readinessEstimatePct >= 50
                      ? "text-amber-600"
                      : "text-sky-600"
                  )}
                >
                  {result.readinessEstimatePct}%
                </p>
                <p className="font-mono text-xs text-slate-500">
                  {copy.resultScoreTemplate
                    .replace("{score}", String(result.totalScore))
                    .replace("{max}", String(result.maxScore))}
                </p>
              </div>
            </div>

            <div className="mt-5 h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  result.readinessEstimatePct >= 70
                    ? "bg-emerald-500"
                    : result.readinessEstimatePct >= 50
                    ? "bg-amber-500"
                    : "bg-sky-500"
                )}
                style={{ width: `${result.readinessEstimatePct}%` }}
              />
            </div>

            <p className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              {result.readinessEstimatePct < 55
                ? copy.resultLowNote
                : copy.resultHighNote}
            </p>

            {/* Per-Question Breakdown */}
            <div className="mt-6 grid gap-2.5 sm:grid-cols-5">
              {result.breakdown.map((b, idx) => (
                <div
                  key={b.taskId}
                  className={cn(
                    "rounded-xl border p-3 text-center text-xs",
                    b.passed
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-slate-200 bg-slate-50 text-slate-600"
                  )}
                >
                  <div className="flex items-center justify-center gap-1 font-bold">
                    {b.passed ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 text-slate-400" />
                    )}
                    <span>Q{idx + 1}</span>
                  </div>
                  <p className="mt-1 font-mono text-[11px]">
                    {b.score}/{b.maxScore}
                  </p>
                  <p className="mt-0.5 text-[10px] font-semibold">
                    {b.passed ? copy.questionResultPass : copy.questionResultFail}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/signup"
                className="inline-flex h-12 items-center justify-center rounded-xl bg-indigo-600 px-6 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
              >
                {copy.saveCta}
              </Link>
              <button
                type="button"
                onClick={() => resetDemoState(fieldSlug)}
                className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {copy.retakeBtn}
              </button>
              <Link
                href="/roadmaps"
                className="inline-flex h-11 items-center justify-center px-3 text-xs font-semibold text-indigo-600 hover:underline"
              >
                {copy.exploreBtn}
              </Link>
            </div>
          </div>
        ) : questData && currentTask ? (
          /* Question Step Card */
          <div className="pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-indigo-600">
                  {copy.eyebrow}
                </p>
                <h1 className="mt-1 text-xl font-extrabold text-slate-950 sm:text-2xl">
                  {questData.title}
                </h1>
              </div>

              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="rounded-md bg-slate-100 px-2.5 py-1 font-semibold text-slate-700">
                  {copy.questionProgressTemplate
                    .replace("{current}", String(stepIdx + 1))
                    .replace("{total}", String(tasks.length))}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2.5 py-1 font-semibold text-amber-800">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{currentTask.timeLimitSeconds}s</span>
                </span>
              </div>
            </div>

            {/* Step Progress Track */}
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-200"
                style={{
                  width: `${Math.round(((stepIdx + 1) / tasks.length) * 100)}%`,
                }}
              />
            </div>

            {/* Question Prompt Card */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/60 p-5 sm:p-7">
              <span className="inline-block rounded-full bg-indigo-100 px-3 py-0.5 text-[11px] font-bold text-indigo-700">
                {copy.typeLabels[currentTask.taskType]}
              </span>

              <h2 className="mt-3 text-base font-bold leading-relaxed text-slate-900 sm:text-lg">
                {currentTask.prompt}
              </h2>

              {currentTask.payload.snippet && (
                <pre className="mt-4 overflow-x-auto rounded-xl bg-[#0F172A] p-4 font-mono text-xs leading-relaxed text-slate-100">
                  <code>{currentTask.payload.snippet}</code>
                </pre>
              )}

              {/* Option buttons for MCQ / Case Study OR Textarea for Open/Debug */}
              {Array.isArray(currentTask.payload.options) ? (
                <div className="mt-5 space-y-2.5">
                  {currentTask.payload.options.map((opt) => {
                    const selected = currentAnswer === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [currentTask.id]: opt.id,
                          }))
                        }
                        className={cn(
                          "flex w-full cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-start text-sm font-medium transition-colors",
                          selected
                            ? "border-indigo-600 bg-indigo-50 text-indigo-950"
                            : "border-slate-200 bg-white text-slate-800 hover:border-slate-300"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-bold uppercase",
                            selected
                              ? "border-indigo-600 bg-indigo-600 text-white"
                              : "border-slate-300 text-slate-500"
                          )}
                        >
                          {opt.id}
                        </span>
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <textarea
                  rows={4}
                  value={currentAnswer}
                  onChange={(e) =>
                    setAnswers((prev) => ({
                      ...prev,
                      [currentTask.id]: e.target.value,
                    }))
                  }
                  placeholder={copy.answerPlaceholder}
                  className="mt-5 w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
                />
              )}
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={stepIdx === 0}
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="inline-flex h-11 cursor-pointer items-center rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {copy.prevBtn}
              </button>

              {isLastStep ? (
                <button
                  type="button"
                  disabled={submitting || currentAnswer.trim().length === 0}
                  onClick={() => void handleSubmit()}
                  className="inline-flex h-11 cursor-pointer items-center rounded-xl bg-indigo-600 px-6 text-sm font-bold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? copy.submitting : copy.submitBtn}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={currentAnswer.trim().length === 0}
                  onClick={() =>
                    setStepIdx((i) => Math.min(tasks.length - 1, i + 1))
                  }
                  className="inline-flex h-11 cursor-pointer items-center rounded-xl bg-indigo-600 px-6 text-sm font-bold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {copy.nextBtn}
                </button>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
