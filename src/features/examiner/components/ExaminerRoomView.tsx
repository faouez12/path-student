"use client";

import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Send,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { ApiClientError, apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/server/i18n/locale";
import type { ExaminerCopy } from "../copy";

type SkillOption = {
  slug: string;
  name: string;
};

type ExaminerMessage = {
  turnNumber: number;
  prompt: string;
  answer?: string;
  scorePct?: number;
  feedback?: string;
};

type FinishedResult = {
  session: {
    id: string;
    finalScorePct: number | null;
    achievedLevel: number | null;
    summaryFeedback: string | null;
  };
};

export function ExaminerRoomView({
  locale,
  copy,
}: {
  locale: SupportedLocale;
  copy: ExaminerCopy;
}) {
  const { data: session, isPending } = useSession();

  const [mode, setMode] = useState<"skill_exam" | "mock_interview">("skill_exam");
  const [skillOptions, setSkillOptions] = useState<SkillOption[]>([]);
  const [selectedSkillSlug, setSelectedSkillSlug] = useState<string>("react-ts");
  const [dreamJobSlug, setDreamJobSlug] = useState<string | null>(null);

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [maxTurns, setMaxTurns] = useState(3);
  const [messages, setMessages] = useState<ExaminerMessage[]>([]);
  const [readyToFinish, setReadyToFinish] = useState(false);

  const [answerText, setAnswerText] = useState("");
  const [busy, setBusy] = useState(false);
  const [upgradeRequired, setUpgradeRequired] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [finished, setFinished] = useState<FinishedResult | null>(null);

  useEffect(() => {
    if (!session?.user) return;
    let cancelled = false;

    Promise.all([
      apiFetch<{ quests: Array<{ skill: SkillOption }> }>(
        `/api/quests?locale=${locale}`
      ),
      apiFetch<{ dreamJob: { slug: string } | null }>(
        `/api/student/goal?locale=${locale}`
      ),
    ])
      .then(([qRes, gRes]) => {
        if (cancelled) return;
        const unique = Array.from(
          new Map(qRes.quests.map((q) => [q.skill.slug, q.skill])).values()
        );
        setSkillOptions(unique);
        if (unique[0]) setSelectedSkillSlug(unique[0].slug);
        setDreamJobSlug(gRes.dreamJob?.slug ?? null);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [locale, session?.user]);

  async function handleStartSession() {
    setErrorMsg(null);
    setUpgradeRequired(false);
    setFinished(null);
    setBusy(true);
    try {
      const payload =
        mode === "mock_interview" && dreamJobSlug
          ? { mode, jobSlug: dreamJobSlug, skillSlug: selectedSkillSlug }
          : { mode, skillSlug: selectedSkillSlug };

      const res = await apiFetch<{
        sessionId: string;
        turnNumber: number;
        maxTurns: number;
        examinerPrompt: string;
      }>(`/api/examiner/start?locale=${locale}`, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setSessionId(res.sessionId);
      setMaxTurns(res.maxTurns);
      setReadyToFinish(false);
      setMessages([{ turnNumber: res.turnNumber, prompt: res.examinerPrompt }]);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 402) {
        setUpgradeRequired(true);
      } else {
        setErrorMsg(err instanceof Error ? err.message : "Failed to start session.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleSendTurn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!sessionId || answerText.trim().length < 5) return;

    setErrorMsg(null);
    setBusy(true);
    const submittedText = answerText.trim();

    try {
      const res = await apiFetch<{
        turnNumber: number;
        turnScorePct: number;
        feedback: string;
        nextTurn: { turnNumber: number; examinerPrompt: string } | null;
        readyToFinish: boolean;
      }>(`/api/examiner/${sessionId}/turn`, {
        method: "POST",
        body: JSON.stringify({ answer: submittedText }),
      });

      setAnswerText("");
      setMessages((prev) => {
        const updated = prev.map((m) =>
          m.turnNumber === res.turnNumber
            ? {
                ...m,
                answer: submittedText,
                scorePct: res.turnScorePct,
                feedback: res.feedback,
              }
            : m
        );
        if (res.nextTurn) {
          updated.push({
            turnNumber: res.nextTurn.turnNumber,
            prompt: res.nextTurn.examinerPrompt,
          });
        }
        return updated;
      });
      setReadyToFinish(res.readyToFinish);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to evaluate response.");
    } finally {
      setBusy(false);
    }
  }

  async function handleFinishSession() {
    if (!sessionId) return;
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await apiFetch<FinishedResult>(
        `/api/examiner/${sessionId}/finish`,
        {
          method: "POST",
        }
      );
      setFinished(res);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not finalize session.");
    } finally {
      setBusy(false);
    }
  }

  function resetRoom() {
    setSessionId(null);
    setMessages([]);
    setFinished(null);
    setReadyToFinish(false);
    setAnswerText("");
    setErrorMsg(null);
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

  const activeTurn = messages[messages.length - 1];
  const canTypeAnswer = Boolean(sessionId && !readyToFinish && !finished && !activeTurn?.answer);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="border-b border-slate-200 pb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
          {copy.eyebrow}
        </p>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {copy.title}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">{copy.subtitle}</p>
      </header>

      {upgradeRequired && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
          <div className="flex items-center gap-2 font-semibold">
            <ShieldAlert className="h-4 w-4 text-amber-700" aria-hidden="true" />
            <span>{copy.upgradeNotice}</span>
          </div>
          <Link
            href="/pricing"
            className="inline-flex min-h-9 items-center rounded-lg bg-[#0F172A] px-3.5 font-bold text-white"
          >
            {copy.upgradeCta}
          </Link>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
        >
          {errorMsg}
        </div>
      )}

      {/* Setup Card */}
      {!sessionId && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="grid gap-2 sm:grid-cols-2">
            {(
              [
                { id: "skill_exam", label: copy.modeExam },
                { id: "mock_interview", label: copy.modeMock },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMode(opt.id)}
                className={cn(
                  "min-h-11 cursor-pointer rounded-xl border px-4 text-xs font-bold transition-colors",
                  mode === opt.id
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div>
            <label
              htmlFor="examiner-skill"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              {copy.skillLabel}
            </label>
            <select
              id="examiner-skill"
              value={selectedSkillSlug}
              onChange={(e) => setSelectedSkillSlug(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
            >
              {skillOptions.length === 0 ? (
                <option value="react-ts">React / TypeScript</option>
              ) : (
                skillOptions.map((skill) => (
                  <option key={skill.slug} value={skill.slug}>
                    {skill.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleStartSession}
            className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-5 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{busy ? copy.starting : copy.startBtn}</span>
          </button>
        </div>
      )}

      {/* Conversational 3-Turn Stream */}
      {sessionId && (
        <div className="space-y-4">
          {messages.map((turn) => (
            <div
              key={turn.turnNumber}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center justify-between text-xs font-bold text-indigo-700">
                <span className="inline-flex items-center gap-1.5">
                  <Bot className="h-4 w-4" aria-hidden="true" />
                  {copy.turnBadgeTemplate
                    .replace("{current}", String(turn.turnNumber))
                    .replace("{max}", String(maxTurns))}
                </span>
                {turn.scorePct !== undefined && (
                  <span className="font-mono text-emerald-700">
                    {copy.turnScoreTemplate.replace("{pct}", String(turn.scorePct))}
                  </span>
                )}
              </div>

              <p className="text-sm font-medium leading-relaxed text-slate-900">
                {turn.prompt}
              </p>

              {turn.answer && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-800">
                  {turn.answer}
                </div>
              )}

              {turn.feedback && (
                <p className="text-xs font-medium text-indigo-800">
                  {turn.feedback}
                </p>
              )}
            </div>
          ))}

          {canTypeAnswer && (
            <form
              onSubmit={handleSendTurn}
              className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-5"
            >
              <label
                htmlFor="examiner-answer"
                className="block text-xs font-semibold text-slate-700"
              >
                {copy.answerLabel}
              </label>
              <textarea
                id="examiner-answer"
                rows={4}
                required
                minLength={5}
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder={copy.answerPlaceholder}
                className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm text-slate-900 placeholder:text-slate-400"
              />
              <button
                type="submit"
                disabled={busy || answerText.trim().length < 5}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#0F172A] px-5 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{busy ? copy.evaluating : copy.sendTurnBtn}</span>
              </button>
            </form>
          )}

          {readyToFinish && !finished && (
            <button
              type="button"
              disabled={busy}
              onClick={handleFinishSession}
              className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{busy ? copy.finishing : copy.finishBtn}</span>
            </button>
          )}

          {finished && (
            <div className="rounded-2xl border border-emerald-200 bg-slate-900 p-6 text-white">
              <span className="inline-flex rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
                {copy.finalBadge}
              </span>
              <h2 className="mt-3 text-xl font-extrabold">
                {copy.finalScoreTemplate
                  .replace("{pct}", String(finished.session.finalScorePct ?? 0))
                  .replace("{level}", String(finished.session.achievedLevel ?? 0))}
              </h2>
              {finished.session.summaryFeedback && (
                <p className="mt-2 text-xs text-slate-300">
                  {finished.session.summaryFeedback}
                </p>
              )}

              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/gaps"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#FACC15] px-4 text-xs font-bold text-[#0F172A]"
                >
                  <span>Gap Report</span>
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={resetRoom}
                  className="min-h-10 cursor-pointer rounded-xl border border-slate-700 px-4 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  {copy.newSessionBtn}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
