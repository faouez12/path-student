"use client";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  ExternalLink,
  HelpCircle,
  Lock,
  Play,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { DiagnosticQuestion } from "@/app/api/student/diagnostic/route";
import {
  buildStreamingEmbedUrl,
  getRoadmapCatalogEntry,
} from "@/features/landing/it-roadmaps-data";
import { Link, useRouter } from "@/i18n/navigation";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/server/i18n/locale";
import type { OnboardingCopy } from "../copy";

type FieldSummary = {
  id: string;
  slug: string;
  name: string;
  description: string;
  jobCount: number;
};

type DomainJob = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  salaryMinTnd: number;
  salaryMaxTnd: number;
  demandScore: number;
  workMode: "onsite" | "hybrid" | "remote";
  difficulty: "beginner" | "intermediate" | "advanced";
};

type JobDetail = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  dailyTasks: string[];
  salaryMinTnd: number;
  salaryMaxTnd: number;
  demandScore: number;
  skills: Array<{
    id: string;
    slug: string;
    name: string;
    description: string;
    requiredLevel: number;
    weight: number;
    isCore: boolean;
  }>;
};

type DiagnosticResult = {
  xpAwarded: number;
  readiness: {
    readinessPct: number;
    gaps: Array<{
      skillId: string;
      slug: string;
      name: string;
      requiredLevel: number;
      achievedLevel: number;
    }>;
  };
  roadmapItems: Array<{
    id: string;
    academicYear: number;
    semester: number;
    skill: { name: string };
    course: {
      id: string;
      title: string;
      provider: string;
      url: string;
      embedUrl: string | null;
      durationWeeks: number;
      isFree: boolean;
      priceTnd: number;
    } | null;
  }>;
};

/**
 * 5-Screen Skørd Student Journey:
 * 1) Pick 1 of 3 Domains (IT, Management, Economics)
 * 2) Pick 1 Dream Job inside that domain (more added anytime in Settings)
 * 3) View Dynamic Job Skills & Visual Path + "Begin Assessment Test"
 * 4) Dynamic Gemini Level-Calibration Quiz (with mandatory "I don't know")
 * 5) Readiness %, Ranked Gaps & Proposed freeCodeCamp / Partner Formations
 */
export function OnboardingWizard({
  locale,
  copy,
}: {
  locale: SupportedLocale;
  copy: OnboardingCopy;
}) {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [fieldsList, setFieldsList] = useState<FieldSummary[]>([]);
  const [selectedField, setSelectedField] = useState<FieldSummary | null>(null);

  const [domainJobs, setDomainJobs] = useState<DomainJob[]>([]);
  const [selectedJobDetail, setSelectedJobDetail] = useState<JobDetail | null>(null);

  const [poweredBy, setPoweredBy] = useState<string>("structured_fallback");
  const [questions, setQuestions] = useState<DiagnosticQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const [diagnosticResult, setDiagnosticResult] = useState<DiagnosticResult | null>(
    null
  );
  const [inlineEmbedId, setInlineEmbedId] = useState<string | null>(null);

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ fields: FieldSummary[] }>(`/api/fields?locale=${locale}`)
      .then((res) => {
        if (!cancelled) setFieldsList(res.fields.slice(0, 3));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [locale]);

  if (!isPending && !session?.user) {
    return (
      <div className="mx-auto max-w-xl border border-[#141210]/15 bg-[#FCF9F0] p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center bg-[#141210] text-[#F6F2E5]">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-bold uppercase text-[#141210]">
          {copy.authRequiredTitle}
        </h1>
        <p className="mt-2 text-sm text-[#141210]/75">{copy.authRequiredDesc}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/signup"
            className="inline-flex min-h-11 items-center bg-[#141210] px-5 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] hover:bg-[#957D83]"
          >
            {copy.signUpBtn}
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center border border-[#141210] bg-white px-5 text-xs font-bold uppercase tracking-wider text-[#141210]"
          >
            {copy.signInBtn}
          </Link>
        </div>
      </div>
    );
  }

  async function handleChooseDomain(field: FieldSummary) {
    setErrorMsg(null);
    setBusy(true);
    setSelectedField(field);
    try {
      await apiFetch(`/api/student/onboarding?locale=${locale}`, {
        method: "PATCH",
        body: JSON.stringify({
          preferredLocale: locale,
          fieldSlug: field.slug,
        }),
      });
      const jobsRes = await apiFetch<{ jobs: DomainJob[] }>(
        `/api/jobs?locale=${locale}&field=${field.slug}`
      );
      setDomainJobs(jobsRes.jobs);
      setStep(2);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not load domain jobs.");
    } finally {
      setBusy(false);
    }
  }

  async function handleChooseJob(jobSlug: string) {
    setErrorMsg(null);
    setBusy(true);
    try {
      await apiFetch(`/api/student/goal?locale=${locale}`, {
        method: "POST",
        body: JSON.stringify({ jobSlug }),
      });
      const detailRes = await apiFetch<{ job: JobDetail }>(
        `/api/jobs/${jobSlug}?locale=${locale}`
      );
      setSelectedJobDetail(detailRes.job);
      setStep(3);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not select target role."
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleBeginTest() {
    if (!selectedJobDetail) return;
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await apiFetch<{
        poweredBy: string;
        questions: DiagnosticQuestion[];
      }>(`/api/student/diagnostic?jobSlug=${selectedJobDetail.slug}&locale=${locale}`);
      setPoweredBy(res.poweredBy);
      setQuestions(res.questions);
      setQIndex(0);
      setAnswers({});
      setStep(4);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not generate diagnostic test."
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmitQuiz() {
    if (!selectedJobDetail) return;
    setErrorMsg(null);
    setBusy(true);
    try {
      const payload = questions.map((q) => ({
        skillSlug: q.skillSlug,
        selectedLevel: answers[q.skillSlug] ?? 0,
      }));
      const res = await apiFetch<DiagnosticResult>(
        `/api/student/diagnostic?locale=${locale}`,
        {
          method: "POST",
          body: JSON.stringify({
            jobSlug: selectedJobDetail.slug,
            answers: payload,
          }),
        }
      );
      setDiagnosticResult(res);
      setStep(5);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not save quiz results."
      );
    } finally {
      setBusy(false);
    }
  }

  const matchedItRoadmap = selectedJobDetail
    ? getRoadmapCatalogEntry(selectedJobDetail.slug)
    : undefined;
  const currentQ = questions[qIndex];
  const allAnswered =
    questions.length > 0 &&
    questions.every((q) => answers[q.skillSlug] !== undefined);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Header & 5-Step Progress Rail */}
      <header className="border-b border-[#141210]/15 pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#957D83]">
          {copy.eyebrow}
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-[0.96] tracking-[-0.02em] text-[#141210] sm:text-5xl">
          {copy.title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#141210]/75">{copy.subtitle}</p>

        <ol className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {copy.stepLabels.map((label, idx) => {
            const num = (idx + 1) as 1 | 2 | 3 | 4 | 5;
            const active = step === num;
            const done = step > num;
            return (
              <li
                key={label}
                className={cn(
                  "border px-3 py-2 text-xs font-bold uppercase tracking-wider",
                  active
                    ? "border-[#141210] bg-[#141210] text-[#F6F2E5]"
                    : done
                      ? "border-[#957D83] bg-[#957D83] text-[#F6F2E5]"
                      : "border-[#141210]/15 bg-[#FCF9F0] text-[#141210]/55"
                )}
              >
                {label}
              </li>
            );
          })}
        </ol>
      </header>

      {errorMsg && (
        <div
          role="alert"
          className="border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800"
        >
          {errorMsg}
        </div>
      )}

      {/* SCREEN 1: 3 DOMAIN CARDS (IT, MANAGEMENT, ECONOMICS) */}
      {step === 1 && (
        <section className="space-y-6">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase text-[#141210]">
              {copy.domainTitle}
            </h2>
            <p className="mt-1 text-sm text-[#141210]/70">{copy.domainSubtitle}</p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {fieldsList.map((field, idx) => (
              <button
                key={field.slug}
                type="button"
                disabled={busy}
                onClick={() => handleChooseDomain(field)}
                className="group flex cursor-pointer flex-col justify-between border border-[#141210]/20 bg-[#FCF9F0] p-6 text-start transition-colors hover:border-[#141210] hover:bg-white disabled:opacity-60"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold uppercase text-[#957D83]">
                      0{idx + 1} / {field.slug}
                    </span>
                    <Compass className="h-4 w-4 text-[#957D83]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-bold uppercase tracking-[-0.01em] text-[#141210]">
                    {field.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#141210]/75 sm:text-sm">
                    {field.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#141210]/15 pt-4 text-xs font-bold uppercase tracking-wider text-[#141210]">
                  <span>
                    {copy.domainJobsCountTemplate.replace(
                      "{count}",
                      String(field.jobCount)
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1 group-hover:text-[#957D83]">
                    {copy.domainChooseBtn}
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* SCREEN 2: JOBS INSIDE CHOSEN DOMAIN */}
      {step === 2 && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="font-mono text-xs font-bold uppercase text-[#957D83]">
                {selectedField?.name}
              </span>
              <h2 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold uppercase text-[#141210]">
                {copy.jobStepTitle}
              </h2>
              <p className="mt-1 text-sm text-[#141210]/70">
                {copy.jobStepSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 border border-[#141210]/25 bg-white px-4 text-xs font-bold uppercase tracking-wider text-[#141210]"
            >
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
              <span>{copy.backBtn}</span>
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {domainJobs.map((job) => (
              <article
                key={job.slug}
                className="flex flex-col justify-between border border-[#141210]/15 bg-[#FCF9F0] p-5 transition-colors hover:border-[#141210]"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-bold text-[#957D83]">
                      {job.salaryMinTnd}–{job.salaryMaxTnd} TND
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#141210]/75">
                      <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                      {job.demandScore}%
                    </span>
                  </div>
                  <h3 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#141210]">
                    {job.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#141210]/75">
                    {job.summary}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleChooseJob(job.slug)}
                  className="mt-5 inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 bg-[#141210] px-4 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] hover:bg-[#957D83] disabled:opacity-60"
                >
                  <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{busy ? copy.saving : copy.jobSelectBtn}</span>
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* SCREEN 3: DYNAMIC JOB ROADMAP + REQUIRED SKILLS + "BEGIN TEST" */}
      {step === 3 && selectedJobDetail && (
        <section className="space-y-8">
          <div className="bg-[#957D83] p-6 text-[#F6F2E5] sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#F6F2E5]/85">
                {selectedField?.name} · {selectedJobDetail.salaryMinTnd}–
                {selectedJobDetail.salaryMaxTnd} TND
              </span>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex cursor-pointer items-center gap-1 border border-[#F6F2E5]/40 px-3 py-1 text-xs font-bold uppercase text-[#F6F2E5] hover:bg-black/20"
              >
                <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                <span>{copy.backBtn}</span>
              </button>
            </div>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold uppercase sm:text-5xl">
              {selectedJobDetail.title}
            </h2>
            <p className="mt-2 max-w-3xl text-sm text-[#F6F2E5]/90">
              {copy.blueprintTitle} — {selectedJobDetail.summary}
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Required Skills List */}
            <div className="border border-[#141210]/15 bg-[#FCF9F0] p-6 lg:col-span-5">
              <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#141210]">
                {copy.blueprintSkillsHeading}
              </h3>
              <ul className="mt-4 space-y-3">
                {selectedJobDetail.skills.map((skill) => (
                  <li
                    key={skill.id}
                    className="flex items-center justify-between gap-3 border-b border-[#141210]/10 pb-2.5 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#141210]">{skill.name}</p>
                      <p className="text-[11px] text-[#141210]/60">
                        {copy.blueprintTargetLevelTemplate.replace(
                          "{level}",
                          String(skill.requiredLevel)
                        )}
                      </p>
                    </div>
                    {skill.isCore && (
                      <span className="bg-[#957D83] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#F6F2E5]">
                        {copy.blueprintCoreTag}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Dynamic Visual Path Changing Per Job */}
            <div className="border border-[#141210]/15 bg-white p-6 lg:col-span-7">
              <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#141210]">
                {copy.blueprintPathHeading}
              </h3>

              <div className="mt-5 space-y-4">
                {matchedItRoadmap
                  ? matchedItRoadmap.stages.slice(0, 4).map((stage, idx) => (
                      <div
                        key={stage.id}
                        className="flex items-start gap-4 border border-[#141210]/15 bg-[#FCF9F0] p-4"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#141210] font-mono text-xs font-bold text-[#F6F2E5]">
                          0{idx + 1}
                        </span>
                        <div>
                          <h4 className="font-bold text-[#141210] text-sm">
                            {stage.coreTitle[locale] ?? stage.coreTitle.en}
                          </h4>
                          <p className="mt-1 text-xs text-[#141210]/70">
                            {stage.coreSummary[locale] ?? stage.coreSummary.en}
                          </p>
                        </div>
                      </div>
                    ))
                  : selectedJobDetail.skills.slice(0, 5).map((skill, idx) => (
                      <div
                        key={skill.id}
                        className="flex items-start gap-4 border border-[#141210]/15 bg-[#FCF9F0] p-4"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#141210] font-mono text-xs font-bold text-[#F6F2E5]">
                          0{idx + 1}
                        </span>
                        <div>
                          <h4 className="font-bold text-[#141210] text-sm">
                            {skill.name}
                          </h4>
                          <p className="mt-1 text-xs text-[#141210]/70">
                            {skill.description}
                          </p>
                        </div>
                      </div>
                    ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#141210]/15 pt-6">
            <p className="text-xs text-[#141210]/70">
              {copy.settingsHint}{" "}
              <Link
                href="/settings"
                className="font-bold text-[#141210] underline underline-offset-4"
              >
                {copy.settingsLink}
              </Link>
            </p>

            <button
              type="button"
              disabled={busy}
              onClick={handleBeginTest}
              className="inline-flex min-h-12 cursor-pointer items-center gap-2 bg-[#141210] px-7 text-xs font-bold uppercase tracking-[0.1em] text-[#F6F2E5] hover:bg-[#957D83] disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{busy ? copy.loadingTest : copy.beginTestBtn}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* SCREEN 4: DYNAMIC GEMINI CALIBRATION QUIZ (WITH "I DON'T KNOW") */}
      {step === 4 && currentQ && (
        <section className="mx-auto max-w-3xl space-y-6 border border-[#141210]/15 bg-[#FCF9F0] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#141210]/15 pb-4">
            <span className="inline-flex items-center gap-1.5 bg-[#957D83] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#F6F2E5]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {poweredBy === "gemini"
                ? copy.quizGeminiBadge
                : copy.quizFallbackBadge}
            </span>
            <span className="font-mono text-xs font-bold text-[#141210]">
              {copy.quizProgressTemplate
                .replace("{current}", String(qIndex + 1))
                .replace("{total}", String(questions.length))}
            </span>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#957D83]">
              {currentQ.skillName}
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#141210] sm:text-3xl">
              {currentQ.prompt}
            </h2>
            <p className="mt-2 text-xs text-[#141210]/70">{copy.quizSubtitle}</p>
          </div>

          <div className="space-y-2.5">
            {currentQ.options.map((opt) => {
              const selected = answers[currentQ.skillSlug] === opt.level;
              const isIdk = opt.level === 0;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setAnswers((prev) => ({
                      ...prev,
                      [currentQ.skillSlug]: opt.level,
                    }));
                    if (qIndex < questions.length - 1) {
                      setQIndex((i) => i + 1);
                    }
                  }}
                  className={cn(
                    "flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 border px-4 py-3 text-start text-sm font-semibold transition-colors",
                    selected
                      ? "border-[#141210] bg-[#141210] text-[#F6F2E5]"
                      : isIdk
                        ? "border-dashed border-[#957D83] bg-white text-[#957D83] hover:bg-[#957D83]/10"
                        : "border-[#141210]/20 bg-white text-[#141210] hover:border-[#141210]"
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    {isIdk && <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />}
                    <span>{opt.label}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-3">
            <button
              type="button"
              onClick={() =>
                qIndex > 0 ? setQIndex((i) => i - 1) : setStep(3)
              }
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 border border-[#141210]/25 bg-white px-4 text-xs font-bold uppercase text-[#141210]"
            >
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
              <span>{copy.backBtn}</span>
            </button>

            {qIndex < questions.length - 1 ? (
              <button
                type="button"
                disabled={answers[currentQ.skillSlug] === undefined}
                onClick={() => setQIndex((i) => i + 1)}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 bg-[#141210] px-5 text-xs font-bold uppercase text-[#F6F2E5] disabled:opacity-45"
              >
                <span>{copy.nextStepBtn}</span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                disabled={busy || !allAnswered}
                onClick={handleSubmitQuiz}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 bg-[#141210] px-6 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] hover:bg-[#957D83] disabled:opacity-50"
              >
                <span>{busy ? copy.submitting : copy.quizSubmit}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </button>
            )}
          </div>
        </section>
      )}

      {/* SCREEN 5: READINESS RESULT + PROPOSED FORMATIONS (freeCodeCamp & External) */}
      {step === 5 && diagnosticResult && (
        <section className="space-y-8">
          <div className="bg-[#141210] p-6 text-[#F6F2E5] sm:p-8">
            <span className="inline-flex items-center gap-1.5 bg-[#957D83] px-3 py-1 font-mono text-xs font-bold uppercase">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.resultsXpTemplate.replace(
                "{xp}",
                String(diagnosticResult.xpAwarded)
              )}
            </span>
            <h2 className="mt-4 font-[family-name:var(--font-display)] text-4xl font-bold uppercase sm:text-5xl">
              {copy.resultsTitleTemplate.replace(
                "{pct}",
                String(diagnosticResult.readiness.readinessPct)
              )}
            </h2>
            <div className="mt-4 h-2.5 w-full overflow-hidden bg-white/15">
              <div
                className="h-full bg-[#957D83] transition-all duration-700"
                style={{
                  width: `${Math.min(100, diagnosticResult.readiness.readinessPct)}%`,
                }}
              />
            </div>
          </div>

          {inlineEmbedId && (
            <div className="border border-[#141210] bg-[#141210] p-2">
              <div className="aspect-video w-full">
                <iframe
                  src={buildStreamingEmbedUrl(inlineEmbedId)}
                  title="freeCodeCamp Lesson Preview"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            </div>
          )}

          {/* Proposed Formations */}
          <div className="space-y-4">
            <h3 className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase text-[#141210]">
              {copy.resultsFormationsHeading}
            </h3>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {diagnosticResult.roadmapItems
                .filter((item) => item.course)
                .map((item) => {
                  const course = item.course!;
                  return (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between border border-[#141210]/15 bg-[#FCF9F0] p-5"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="font-bold uppercase text-[#957D83]">
                            {course.provider} · {course.durationWeeks}w
                          </span>
                          <span className="font-bold text-[#141210]">
                            {course.isFree
                              ? copy.resultsFreeTag
                              : copy.resultsPaidTagTemplate.replace(
                                  "{price}",
                                  String(course.priceTnd)
                                )}
                          </span>
                        </div>
                        <h4 className="mt-2 font-bold text-[#141210] text-sm">
                          {course.title}
                        </h4>
                        <p className="mt-1 text-xs text-[#141210]/65">
                          {item.skill.name} · Y{item.academicYear} S{item.semester}
                        </p>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-2">
                        {course.embedUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              const match = course.embedUrl?.match(/embed\/([A-Za-z0-9_-]+)/);
                              if (match?.[1]) setInlineEmbedId(match[1]);
                            }}
                            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 bg-[#957D83] px-3 text-xs font-bold uppercase text-[#F6F2E5]"
                          >
                            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                            <span>{copy.resultsWatchInline}</span>
                          </button>
                        )}
                        <a
                          href={`/api/courses/${course.id}/redirect?screen=onboarding`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-9 items-center gap-1.5 border border-[#141210] bg-white px-3 text-xs font-bold uppercase text-[#141210] hover:bg-[#141210] hover:text-[#F6F2E5]"
                        >
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{copy.resultsOpenExternal}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </div>
                    </article>
                  );
                })}
            </div>
          </div>

          <div className="flex justify-end border-t border-[#141210]/15 pt-6">
            <button
              type="button"
              onClick={() => router.push("/dashboard")}
              className="inline-flex min-h-12 cursor-pointer items-center gap-2 bg-[#141210] px-7 text-xs font-bold uppercase tracking-[0.1em] text-[#F6F2E5] hover:bg-[#957D83]"
            >
              <span>{copy.goDashboardBtn}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
