"use client";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  FileUp,
  Lock,
  Sparkles,
  Target,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/server/i18n/locale";
import type { OnboardingCopy } from "../copy";

type QuizQuestion = {
  id: string;
  prompt: string;
  options: Array<{ id: string; label: string }>;
};

type SuggestedJob = {
  id: string;
  slug: string;
  title: string;
  salaryMinTnd: number;
  salaryMaxTnd: number;
  demandScore: number;
};

type FieldOption = {
  id: string;
  slug: string;
  name: string;
};

type OnboardingGetResponse = {
  profile: {
    country: string;
    city: string | null;
    academicLevel: string;
    fieldId: string | null;
  } | null;
  fields: FieldOption[];
};

type Step2Mode = "quiz" | "field" | "cv";

const LEVEL_KEYS = [
  "bac",
  "l1",
  "l2",
  "l3",
  "master_1",
  "master_2",
  "eng_1",
  "eng_2",
  "eng_3",
  "graduate",
] as const;

export function OnboardingWizard({
  locale,
  copy,
}: {
  locale: SupportedLocale;
  copy: OnboardingCopy;
}) {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [step2Mode, setStep2Mode] = useState<Step2Mode>("quiz");

  // Step 1 fields (strict max 3 fields)
  const [country, setCountry] = useState("TN");
  const [city, setCity] = useState("Tunis");
  const [academicLevel, setAcademicLevel] = useState("l2");

  // Remote options loaded on session ready
  const [activeFields, setActiveFields] = useState<FieldOption[]>([]);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});

  // CV Import mode state
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvText, setCvText] = useState("");
  const [extractedSkills, setExtractedSkills] = useState<
    Array<{ slug: string; nameFr: string; nameEn: string }>
  >([]);

  // Step 3 output state
  const [fitPct, setFitPct] = useState<number | null>(null);
  const [suggestedJobs, setSuggestedJobs] = useState<SuggestedJob[]>([]);
  const [lockedJobSlug, setLockedJobSlug] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!session?.user) return;
    let cancelled = false;

    Promise.all([
      apiFetch<OnboardingGetResponse>(`/api/student/onboarding?locale=${locale}`),
      apiFetch<{ questions: QuizQuestion[] }>(
        `/api/student/onboarding/quiz?locale=${locale}`
      ),
    ])
      .then(([onboardingRes, quizRes]) => {
        if (cancelled) return;
        setActiveFields(onboardingRes.fields);
        if (onboardingRes.profile) {
          setCountry(onboardingRes.profile.country || "TN");
          if (onboardingRes.profile.city) setCity(onboardingRes.profile.city);
          if (onboardingRes.profile.academicLevel) {
            setAcademicLevel(onboardingRes.profile.academicLevel);
          }
        }
        setQuizQuestions(quizRes.questions);
      })
      .catch(() => {
        // Handled cleanly if unauthenticated or transient
      });

    return () => {
      cancelled = true;
    };
  }, [locale, session?.user]);

  if (!isPending && !session?.user) {
    return (
      <div className="mx-auto max-w-xl py-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-900">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
          {copy.authRequiredTitle}
        </h1>
        <p className="mt-2 text-sm text-slate-600">{copy.authRequiredDesc}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/signup"
            className="inline-flex min-h-11 items-center rounded-xl bg-[#0F172A] px-5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            {copy.signUpBtn}
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
          >
            {copy.signInBtn}
          </Link>
        </div>
      </div>
    );
  }

  async function handleStep1Submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);
    setBusy(true);
    try {
      await apiFetch(`/api/student/onboarding?locale=${locale}`, {
        method: "PATCH",
        body: JSON.stringify({
          preferredLocale: locale,
          country: country.trim().toUpperCase(),
          city: city.trim() || undefined,
          academicLevel,
        }),
      });
      setStep(2);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save profile.");
    } finally {
      setBusy(false);
    }
  }

  async function handleQuizSubmit() {
    setErrorMsg(null);
    setBusy(true);
    try {
      const answers = quizQuestions
        .map((q) => ({
          questionId: q.id,
          optionId: quizAnswers[q.id],
        }))
        .filter((a) => Boolean(a.optionId));

      const res = await apiFetch<{
        fieldFitPct: number;
        suggestedJobs: SuggestedJob[];
      }>(`/api/student/onboarding/quiz?locale=${locale}`, {
        method: "POST",
        body: JSON.stringify({ answers }),
      });

      setFitPct(res.fieldFitPct);
      setSuggestedJobs(res.suggestedJobs);
      setStep(3);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to analyze quiz.");
    } finally {
      setBusy(false);
    }
  }

  async function handlePickFieldDirect(fieldSlug: string) {
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await apiFetch<{ suggestedJobs: SuggestedJob[] }>(
        `/api/student/onboarding?locale=${locale}`,
        {
          method: "PATCH",
          body: JSON.stringify({ fieldSlug }),
        }
      );
      setFitPct(null);
      setSuggestedJobs(res.suggestedJobs);
      setStep(3);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to select field.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCvImport(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);
    setBusy(true);
    try {
      let data: {
        detectedFieldSlug: string;
        extractedSkills: Array<{ slug: string; nameFr: string; nameEn: string }>;
      };

      if (cvFile) {
        const formData = new FormData();
        formData.append("file", cvFile);
        const response = await fetch(`/api/student/cv/import?locale=${locale}`, {
          method: "POST",
          credentials: "include",
          body: formData,
        });
        const json = await response.json();
        if (!response.ok) {
          throw new Error(json?.error?.message ?? "CV import failed");
        }
        data = json;
      } else {
        data = await apiFetch(`/api/student/cv/import?locale=${locale}`, {
          method: "POST",
          body: JSON.stringify({ text: cvText }),
        });
      }

      setExtractedSkills(data.extractedSkills ?? []);
      const jobsRes = await apiFetch<{ jobs: SuggestedJob[] }>(
        `/api/jobs?locale=${locale}&field=${data.detectedFieldSlug || "it"}`
      );
      setSuggestedJobs(jobsRes.jobs.slice(0, 3));
      setStep(3);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "CV import error.");
    } finally {
      setBusy(false);
    }
  }

  async function handleLockGoal(jobSlug: string) {
    setErrorMsg(null);
    setBusy(true);
    try {
      await apiFetch(`/api/student/goal?locale=${locale}`, {
        method: "POST",
        body: JSON.stringify({ jobSlug }),
      });
      setLockedJobSlug(jobSlug);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not lock Dream Job.");
    } finally {
      setBusy(false);
    }
  }

  const currentQuestion = quizQuestions[quizIndex];
  const quizComplete =
    quizQuestions.length > 0 &&
    quizQuestions.every((q) => Boolean(quizAnswers[q.id]));

  return (
    <div className="mx-auto max-w-3xl">
      <header className="border-b border-slate-200 pb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
          {copy.eyebrow}
        </p>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {copy.title}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">{copy.subtitle}</p>

        {/* 3-Step Indicator */}
        <ol className="mt-5 grid grid-cols-3 gap-2">
          {copy.stepLabels.map((label, idx) => {
            const stepNum = (idx + 1) as 1 | 2 | 3;
            const active = step === stepNum;
            const done = step > stepNum;
            return (
              <li
                key={label}
                className={cn(
                  "rounded-xl border px-3 py-2 text-xs font-semibold transition-colors",
                  active
                    ? "border-slate-900 bg-slate-900 text-white"
                    : done
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-slate-200 bg-slate-50 text-slate-500"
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
          className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
        >
          {errorMsg}
        </div>
      )}

      {/* STEP 1: Profile (3 fields max) */}
      {step === 1 && (
        <form
          onSubmit={handleStep1Submit}
          className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
        >
          <h2 className="text-lg font-bold text-slate-900">{copy.step1Title}</h2>

          <div>
            <label
              htmlFor="ob-country"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              {copy.countryLabel}
            </label>
            <select
              id="ob-country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
            >
              <option value="TN">Tunisia (TN)</option>
              <option value="FR">France (FR)</option>
              <option value="MA">Morocco (MA)</option>
              <option value="REM">Remote / International</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="ob-city"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              {copy.cityLabel}
            </label>
            <input
              id="ob-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder={copy.cityPlaceholder}
              className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="ob-level"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              {copy.levelLabel}
            </label>
            <select
              id="ob-level"
              value={academicLevel}
              onChange={(e) => setAcademicLevel(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
            >
              {LEVEL_KEYS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {copy.levels[lvl] ?? lvl}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            <span>{busy ? copy.saving : copy.nextStepBtn}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </button>
        </form>
      )}

      {/* STEP 2: Interest Quiz OR Field Pick OR PDF CV Import */}
      {step === 2 && (
        <div className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "quiz", label: copy.modeQuiz, icon: Sparkles },
                { id: "field", label: copy.modeField, icon: Compass },
                { id: "cv", label: copy.modeCv, icon: FileUp },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = step2Mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStep2Mode(tab.id)}
                  className={cn(
                    "inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors",
                    active
                      ? "bg-slate-900 text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {step2Mode === "quiz" && currentQuestion && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>
                  {copy.quizProgressTemplate
                    .replace("{current}", String(quizIndex + 1))
                    .replace("{total}", String(quizQuestions.length))}
                </span>
                <span className="font-mono">
                  {Math.round(((quizIndex + 1) / quizQuestions.length) * 100)}%
                </span>
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                {currentQuestion.prompt}
              </h2>

              <div className="space-y-2.5">
                {currentQuestion.options.map((option) => {
                  const selected = quizAnswers[currentQuestion.id] === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setQuizAnswers((prev) => ({
                          ...prev,
                          [currentQuestion.id]: option.id,
                        }));
                        if (quizIndex < quizQuestions.length - 1) {
                          setQuizIndex((idx) => idx + 1);
                        }
                      }}
                      className={cn(
                        "flex min-h-11 w-full cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-start text-sm font-medium transition-colors",
                        selected
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
                      )}
                    >
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    quizIndex > 0 ? setQuizIndex((i) => i - 1) : setStep(1)
                  }
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                  <span>{copy.backBtn}</span>
                </button>

                {quizIndex < quizQuestions.length - 1 ? (
                  <button
                    type="button"
                    disabled={!quizAnswers[currentQuestion.id]}
                    onClick={() => setQuizIndex((i) => i + 1)}
                    className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    <span>{copy.nextStepBtn}</span>
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busy || !quizComplete}
                    onClick={handleQuizSubmit}
                    className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#0F172A] px-5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    <span>{busy ? copy.saving : copy.quizSubmit}</span>
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          )}

          {step2Mode === "field" && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900">{copy.fieldTitle}</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {activeFields.map((field) => (
                  <button
                    key={field.slug}
                    type="button"
                    disabled={busy}
                    onClick={() => handlePickFieldDirect(field.slug)}
                    className="flex cursor-pointer flex-col items-start rounded-xl border border-slate-200 bg-white p-4 text-start transition-colors hover:border-slate-900 hover:bg-slate-50"
                  >
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      {copy.fieldActive}
                    </span>
                    <span className="mt-2 text-base font-bold text-slate-900">
                      {field.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step2Mode === "cv" && (
            <form onSubmit={handleCvImport} className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900">{copy.cvTitle}</h2>
              <p className="text-xs text-slate-600">{copy.cvSubtitle}</p>

              <div>
                <label
                  htmlFor="ob-cv-file"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  {copy.cvFileLabel}
                </label>
                <input
                  id="ob-cv-file"
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={(e) => setCvFile(e.target.files?.[0] ?? null)}
                  className="block w-full text-xs text-slate-700 file:me-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-slate-800 hover:file:bg-slate-200"
                />
              </div>

              <div>
                <label
                  htmlFor="ob-cv-text"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  {copy.cvTextLabel}
                </label>
                <textarea
                  id="ob-cv-text"
                  rows={4}
                  value={cvText}
                  onChange={(e) => setCvText(e.target.value)}
                  placeholder={copy.cvTextPlaceholder}
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 placeholder:text-slate-400"
                />
              </div>

              <button
                type="submit"
                disabled={busy || (!cvFile && cvText.trim().length < 20)}
                className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                <span>{busy ? copy.saving : copy.cvAnalyzeBtn}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </button>
            </form>
          )}
        </div>
      )}

      {/* STEP 3: Recommended Jobs & Dream Job Lock */}
      {step === 3 && (
        <div className="mt-6 space-y-5">
          {fitPct !== null && (
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-800">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.fitBadgeTemplate.replace("{pct}", String(fitPct))}</span>
            </div>
          )}

          {extractedSkills.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-bold text-slate-700">{copy.cvExtractedTitle}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {extractedSkills.map((skill) => (
                  <span
                    key={skill.slug}
                    className="rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-xs"
                  >
                    {locale === "en" ? skill.nameEn : skill.nameFr}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div>
            <h2 className="text-lg font-bold text-slate-900">{copy.step3Title}</h2>
            <p className="mt-1 text-xs text-slate-600">{copy.step3Subtitle}</p>
          </div>

          {lockedJobSlug && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                <span>{copy.lockedSuccess}</span>
              </div>
              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="min-h-10 cursor-pointer rounded-xl bg-emerald-700 px-4 text-xs font-bold text-white hover:bg-emerald-800"
              >
                {copy.goDashboardBtn}
              </button>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            {suggestedJobs.map((job) => {
              const isLocked = lockedJobSlug === job.slug;
              return (
                <article
                  key={job.slug}
                  className={cn(
                    "flex flex-col justify-between rounded-2xl border p-4",
                    isLocked
                      ? "border-emerald-500 bg-emerald-50/40"
                      : "border-slate-200 bg-white"
                  )}
                >
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{job.title}</h3>
                    <p className="mt-2 font-mono text-xs font-semibold text-amber-800">
                      {job.salaryMinTnd}–{job.salaryMaxTnd} TND
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      {copy.demandBadgeTemplate.replace(
                        "{pct}",
                        String(job.demandScore)
                      )}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={busy || isLocked}
                    onClick={() => handleLockGoal(job.slug)}
                    className="mt-4 inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-3 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                  >
                    <Target className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.lockGoalBtn}</span>
                  </button>
                </article>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
              <span>{copy.backBtn}</span>
            </button>
            <Link
              href="/jobs"
              className="inline-flex min-h-10 items-center gap-1.5 text-xs font-bold text-slate-900 underline underline-offset-4 hover:text-amber-700"
            >
              <span>{copy.browseJobsBtn}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
