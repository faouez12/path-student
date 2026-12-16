"use client";

import {
  ArrowLeft,
  ArrowRight,
  Clock,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { ApiClientError, apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/server/i18n/locale";
import type { QuestsCopy } from "../copy";

type QuestTask = {
  id: string;
  taskType: "code_debug" | "case_study" | "short_answer" | "mcq" | "spreadsheet";
  prompt: string;
  payload: {
    snippet?: string;
    options?: Array<{ id: string; label: string }>;
  };
  timeLimitSeconds: number;
  maxScore: number;
};

type StartedAttempt = {
  attemptId: string;
  quest: {
    id: string;
    slug: string;
    title: string;
    xpReward: number;
  };
  totalTimeSeconds: number;
  maxScore: number;
  tasks: QuestTask[];
};

type GradedResponse = {
  attempt: {
    id: string;
    totalScore: number;
    maxScore: number;
    scorePct: number;
    achievedLevel: number;
    verificationStatus: string;
    xpAwarded: number;
    integrityScore: number;
    integrityFlag: string;
  };
  feedback: Array<{
    taskId: string;
    score: number;
    maxScore: number;
    feedback: string;
  }>;
  readiness: {
    readinessPct: number;
  };
};

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function TimedQuestRunner({
  questSlug,
  locale,
  copy,
}: {
  questSlug: string;
  locale: SupportedLocale;
  copy: QuestsCopy;
}) {
  const { data: session, isPending } = useSession();

  const startedKeyRef = useRef<string | null>(null);
  const [attempt, setAttempt] = useState<StartedAttempt | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [upgradeRequired, setUpgradeRequired] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [graded, setGraded] = useState<GradedResponse | null>(null);

  // Anti-cheating telemetry refs
  const telemetryRef = useRef({
    tabSwitches: 0,
    pasteCount: 0,
    focusLossMs: 0,
    hiddenAt: null as number | null,
  });

  useEffect(() => {
    if (!session?.user) return;
    if (startedKeyRef.current === `${questSlug}:${locale}`) return;
    startedKeyRef.current = `${questSlug}:${locale}`;

    apiFetch<StartedAttempt>(`/api/quests/start?locale=${locale}`, {
      method: "POST",
      body: JSON.stringify({ questSlug }),
    })
      .then((res) => {
        setAttempt(res);
        setSecondsLeft(res.totalTimeSeconds);
      })
      .catch((err) => {
        if (err instanceof ApiClientError && err.status === 402) {
          setUpgradeRequired(true);
        } else {
          setErrorMsg(
            err instanceof Error ? err.message : "Could not start quest."
          );
        }
      });
  }, [locale, questSlug, session?.user]);

  useEffect(() => {
    if (!attempt || graded) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [attempt, graded]);

  useEffect(() => {
    if (!attempt || graded) return;
    function onVisibilityChange() {
      const tel = telemetryRef.current;
      if (document.hidden) {
        tel.tabSwitches += 1;
        tel.hiddenAt = Date.now();
      } else if (tel.hiddenAt) {
        tel.focusLossMs += Date.now() - tel.hiddenAt;
        tel.hiddenAt = null;
      }
    }
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [attempt, graded]);

  async function handleSubmit() {
    if (!attempt || submitting) return;
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const formatted = attempt.tasks.map((t) => ({
        taskId: t.id,
        response: answers[t.id] ?? "",
      }));

      const res = await apiFetch<GradedResponse>(
        `/api/quests/${attempt.attemptId}/submit?locale=${locale}`,
        {
          method: "POST",
          body: JSON.stringify({
            answers: formatted,
            telemetry: {
              tabSwitches: telemetryRef.current.tabSwitches,
              pasteCount: telemetryRef.current.pasteCount,
              focusLossMs: telemetryRef.current.focusLossMs,
            },
          }),
        }
      );

      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(
          `questAttempt:${res.attempt.id}`,
          JSON.stringify(res)
        );
      }
      setGraded(res);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!isPending && !session?.user) {
    return (
      <div className="space-y-4 py-8 text-center">
        <p className="text-sm text-slate-600">{copy.subtitle}</p>
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center rounded-xl bg-[#0F172A] px-5 text-sm font-semibold text-white"
        >
          Sign in
        </Link>
      </div>
    );
  }

  if (upgradeRequired) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-amber-300 bg-amber-50 p-6 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-amber-700" aria-hidden="true" />
        <h1 className="mt-3 text-xl font-extrabold text-slate-900">
          {copy.upgradeTitle}
        </h1>
        <p className="mt-2 text-sm text-slate-700">{copy.upgradeDesc}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link
            href="/pricing"
            className="inline-flex min-h-10 items-center rounded-xl bg-[#0F172A] px-4 text-xs font-bold text-white"
          >
            {copy.upgradeCta}
          </Link>
          <Link
            href="/quests"
            className="inline-flex min-h-10 items-center rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800"
          >
            {copy.backToMap}
          </Link>
        </div>
      </div>
    );
  }

  if (errorMsg && !attempt) {
    return (
      <div className="space-y-4 py-8">
        <p className="text-sm font-medium text-rose-700">{errorMsg}</p>
        <Link
          href="/quests"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-300 px-4 text-xs font-semibold text-slate-800"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          <span>{copy.backToMap}</span>
        </Link>
      </div>
    );
  }

  if (!attempt) {
    return (
      <div className="space-y-4 py-8">
        <div className="h-8 w-56 animate-pulse rounded bg-slate-200" />
        <div className="h-48 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (graded) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-2xl border border-indigo-200 bg-slate-900 p-6 text-white">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-bold text-indigo-200">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.resultBadgeTemplate.replace(
              "{score}",
              String(graded.attempt.integrityScore)
            )}
          </span>

          <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
            {copy.resultScoreTemplate
              .replace("{score}", String(graded.attempt.totalScore))
              .replace("{max}", String(graded.attempt.maxScore))
              .replace("{pct}", String(graded.attempt.scorePct))}
          </h1>

          <p className="mt-1 font-mono text-sm text-[#FACC15]">
            {copy.resultXpTemplate
              .replace("{xp}", String(graded.attempt.xpAwarded))
              .replace("{level}", String(graded.attempt.achievedLevel))}
          </p>

          <p className="mt-2 text-xs font-semibold text-emerald-300">
            {copy.newReadinessTemplate.replace(
              "{pct}",
              String(graded.readiness.readinessPct)
            )}
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            {copy.feedbackTitle}
          </h2>
          {graded.feedback.map((item, idx) => (
            <div
              key={item.taskId}
              className="rounded-xl border border-slate-200 bg-white p-4 text-xs"
            >
              <div className="flex items-center justify-between font-bold text-slate-900">
                <span>#{idx + 1}</span>
                <span className="font-mono text-indigo-700">
                  {item.score}/{item.maxScore}
                </span>
              </div>
              <p className="mt-1.5 text-slate-600">{item.feedback}</p>
            </div>
          ))}
        </section>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/gaps"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0F172A] px-5 text-sm font-bold text-white hover:bg-slate-800"
          >
            <span>{copy.toGapsBtn}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            {copy.toDashboardBtn}
          </Link>
        </div>
      </div>
    );
  }

  const task = attempt.tasks[currentIndex];
  const isLast = currentIndex === attempt.tasks.length - 1;
  const currentAnswer = answers[task.id] ?? "";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <Link
            href="/quests"
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            <span>{copy.backToMap}</span>
          </Link>
          <h1 className="mt-1 text-xl font-extrabold text-slate-900">
            {attempt.quest.title}
          </h1>
          <p className="text-[11px] text-slate-500">{copy.integrityNote}</p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2">
          <Clock className="h-4 w-4 text-amber-600" aria-hidden="true" />
          <div className="text-end">
            <p className="text-[10px] font-semibold uppercase text-slate-500">
              {copy.timerLabel}
            </p>
            <p
              className={cn(
                "font-mono text-base font-extrabold",
                secondsLeft <= 60 ? "text-rose-600" : "text-slate-900"
              )}
            >
              {formatSeconds(secondsLeft)}
            </p>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
        >
          {errorMsg}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
          <span>
            {copy.taskProgressTemplate
              .replace("{current}", String(currentIndex + 1))
              .replace("{total}", String(attempt.tasks.length))}
          </span>
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-indigo-700">
            {copy.typeLabels[task.taskType]} · {task.maxScore} pts
          </span>
        </div>

        <h2 className="mt-4 text-base font-bold leading-relaxed text-slate-900 sm:text-lg">
          {task.prompt}
        </h2>

        {task.payload.snippet && (
          <pre
            dir="ltr"
            className="mt-4 overflow-x-auto rounded-xl bg-[#0F172A] p-4 font-mono text-xs leading-relaxed text-slate-100"
          >
            <code>{task.payload.snippet}</code>
          </pre>
        )}

        {task.taskType === "mcq" && task.payload.options ? (
          <div className="mt-5 space-y-2.5">
            {task.payload.options.map((opt) => {
              const selected = currentAnswer === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    setAnswers((prev) => ({ ...prev, [task.id]: opt.id }))
                  }
                  className={cn(
                    "flex min-h-11 w-full cursor-pointer items-center rounded-xl border px-4 py-3 text-start text-sm font-medium transition-colors",
                    selected
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        ) : (
          <textarea
            rows={5}
            value={currentAnswer}
            onPaste={() => {
              telemetryRef.current.pasteCount += 1;
            }}
            onChange={(e) =>
              setAnswers((prev) => ({ ...prev, [task.id]: e.target.value }))
            }
            placeholder={copy.answerPlaceholder}
            className="mt-5 w-full rounded-xl border border-slate-300 p-3.5 text-sm text-slate-900 placeholder:text-slate-400"
          />
        )}

        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            <span>{copy.prevBtn}</span>
          </button>

          {!isLast ? (
            <button
              type="button"
              onClick={() =>
                setCurrentIndex((i) =>
                  Math.min(attempt.tasks.length - 1, i + 1)
                )
              }
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white"
            >
              <span>{copy.nextBtn}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              <span>{submitting ? copy.submitting : copy.submitBtn}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
