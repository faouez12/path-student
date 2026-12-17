"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Lock,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  TrendingUp,
  Wand2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { DiagnosticQuestion } from "@/app/api/student/diagnostic/route";
import { buildStreamingEmbedUrl } from "@/features/landing/it-roadmaps-data";
import { Link } from "@/i18n/navigation";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/server/i18n/locale";
import type { OnboardingCopy } from "../copy";
import { buildJobBlueprintStages } from "../roadmap-blueprints";
import { DomainMetallicCards } from "./DomainMetallicCards";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
}

const JOBS_PER_PAGE = 6;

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
  isCustom?: boolean;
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
 * Job card with scoped desktop GSAP quickTo 3D pointer tilt.
 */
function TiltJobCard({
  job,
  busy,
  selectLabel,
  savingLabel,
  onSelect,
}: {
  job: DomainJob;
  busy: boolean;
  selectLabel: string;
  savingLabel: string;
  onSelect: (slug: string) => void;
}) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const quickRef = useRef<{
    rx: gsap.QuickToFunc;
    ry: gsap.QuickToFunc;
    ix: gsap.QuickToFunc;
    iy: gsap.QuickToFunc;
  } | null>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(outer, { transformPerspective: 650, transformStyle: "preserve-3d" });
      quickRef.current = {
        rx: gsap.quickTo(outer, "rotationX", { ease: "power3", duration: 0.35 }),
        ry: gsap.quickTo(outer, "rotationY", { ease: "power3", duration: 0.35 }),
        ix: gsap.quickTo(inner, "x", { ease: "power3", duration: 0.35 }),
        iy: gsap.quickTo(inner, "y", { ease: "power3", duration: 0.35 }),
      };
    }, outerRef);

    return () => {
      quickRef.current = null;
      ctx.revert();
    };
  }, []);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = outerRef.current;
    const q = quickRef.current;
    if (!el || !q) return;
    const rect = el.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    q.rx(gsap.utils.interpolate(8, -8, py));
    q.ry(gsap.utils.interpolate(-8, 8, px));
    q.ix(gsap.utils.interpolate(-8, 8, px));
    q.iy(gsap.utils.interpolate(-8, 8, py));
  }

  function handlePointerLeave() {
    const q = quickRef.current;
    if (!q) return;
    q.rx(0);
    q.ry(0);
    q.ix(0);
    q.iy(0);
  }

  return (
    <div
      ref={outerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="h-full"
    >
      <article className="flex h-full flex-col justify-between border border-[#141210]/15 bg-[#FCF9F0] p-5 transition-colors hover:border-[#141210] hover:bg-white">
        <div ref={innerRef}>
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-[#957D83]">
              {job.salaryMinTnd}–{job.salaryMaxTnd} TND
            </span>
            <span className="inline-flex items-center gap-1 text-[#141210]/75">
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              {job.demandScore}%
            </span>
          </div>
          <h3 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold uppercase leading-tight text-[#141210]">
            {job.title}
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#141210]/75">
            {job.summary}
          </p>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={() => onSelect(job.slug)}
          className="mt-5 inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 bg-[#141210] px-4 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] transition-colors hover:bg-[#957D83] disabled:opacity-60"
        >
          <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{busy ? savingLabel : selectLabel}</span>
        </button>
      </article>
    </div>
  );
}

/**
 * 5-Screen Skørd Student Journey:
 * 1) Metallic Foil Domain Cards (Uiverse rare-fox-73 adapted)
 * 2) Paginated 6-per-page Job Grid + Search + SplitText "Dream Job" + Custom Gemini Goal Generator
 * 3) Curated Real A-to-Z Job Roadmap + GSAP ScrollTrigger + "Begin Assessment Test"
 * 4) Diagnostic Calibration Quiz (explicit selection review + mandatory Next -> button)
 * 5) Readiness %, Ranked Gaps & Proposed freeCodeCamp / Partner Formations -> /welcome
 */
export function OnboardingWizard({
  locale,
  copy,
}: {
  locale: SupportedLocale;
  copy: OnboardingCopy;
}) {
  const isRtl = locale === "ar";
  const { data: session, isPending } = useSession();

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [fieldsList, setFieldsList] = useState<FieldSummary[]>([]);
  const [selectedField, setSelectedField] = useState<FieldSummary | null>(null);

  const [domainJobs, setDomainJobs] = useState<DomainJob[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [jobPage, setJobPage] = useState(1);
  const [customOpen, setCustomOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [customBusy, setCustomBusy] = useState(false);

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

  const dreamHeadlineRef = useRef<HTMLHeadingElement>(null);
  const roadmapSectionRef = useRef<HTMLDivElement>(null);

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

  const playDreamHeadline = useCallback(() => {
    const el = dreamHeadlineRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.opacity = "1";
      return;
    }

    const split = SplitText.create(el, {
      type: locale === "ar" ? "words" : "chars, words",
      charsClass: "skord-split-char",
    });
    const targets = locale === "ar" ? split.words : split.chars;
    gsap.set(el, { opacity: 1 });
    gsap.from(targets, {
      duration: 0.75,
      opacity: 0,
      scale: 0.65,
      y: 36,
      rotationX: locale === "ar" ? 0 : 120,
      transformOrigin: "0% 50% -30",
      ease: "back.out(1.4)",
      stagger: 0.035,
      onComplete: () => {
        split.revert();
        el.removeAttribute("aria-hidden");
      },
    });
  }, [locale]);

  useEffect(() => {
    if (step !== 2) return;
    let active = true;
    const run = async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      if (active) playDreamHeadline();
    };
    void run();
    return () => {
      active = false;
    };
  }, [step, playDreamHeadline]);

  const blueprintStages = useMemo(() => {
    if (!selectedJobDetail || !selectedField) return [];
    return buildJobBlueprintStages({
      jobSlug: selectedJobDetail.slug,
      fieldSlug: selectedField.slug,
      jobTitle: selectedJobDetail.title,
      dailyTasks: selectedJobDetail.dailyTasks,
      skillNames: selectedJobDetail.skills.map((s) => s.name),
      locale,
    });
  }, [selectedJobDetail, selectedField, locale]);

  useEffect(() => {
    if (step !== 3 || !roadmapSectionRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const nodes = gsap.utils.toArray<HTMLElement>(".roadmap-stage-node");
      nodes.forEach((node, idx) => {
        gsap.from(node, {
          opacity: 0,
          x: isRtl ? -26 : 26,
          duration: 0.55,
          delay: Math.min(idx * 0.08, 0.25),
          ease: "power2.out",
          scrollTrigger: {
            trigger: node,
            start: "top 88%",
            once: true,
          },
        });
      });

      const spine = roadmapSectionRef.current?.querySelector(".roadmap-spine-line");
      if (spine) {
        gsap.fromTo(
          spine,
          { scaleY: 0, transformOrigin: "top center" },
          {
            scaleY: 1,
            duration: 0.9,
            ease: "power2.out",
            scrollTrigger: {
              trigger: roadmapSectionRef.current,
              start: "top 82%",
              once: true,
            },
          }
        );
      }
    }, roadmapSectionRef);

    return () => ctx.revert();
  }, [step, blueprintStages.length, isRtl]);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return domainJobs;
    return domainJobs.filter(
      (job) =>
        job.title.toLowerCase().includes(q) ||
        job.summary.toLowerCase().includes(q)
    );
  }, [domainJobs, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / JOBS_PER_PAGE));
  const safePage = Math.min(jobPage, totalPages);
  const pageJobs = useMemo(
    () =>
      filteredJobs.slice(
        (safePage - 1) * JOBS_PER_PAGE,
        safePage * JOBS_PER_PAGE
      ),
    [filteredJobs, safePage]
  );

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
    setSearchQuery("");
    setJobPage(1);
    setCustomOpen(false);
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

  async function handlePreviewJob(jobSlug: string) {
    setErrorMsg(null);
    setBusy(true);
    try {
      const detailRes = await apiFetch<{ job: JobDetail }>(
        `/api/jobs/${jobSlug}?locale=${locale}`
      );
      setSelectedJobDetail(detailRes.job);
      setStep(3);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not load role blueprint."
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleGenerateCustomGoal(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedField || customTitle.trim().length < 3) return;
    setErrorMsg(null);
    setCustomBusy(true);
    try {
      const res = await apiFetch<{ job: JobDetail }>(
        `/api/student/custom-goal?locale=${locale}`,
        {
          method: "POST",
          body: JSON.stringify({
            fieldSlug: selectedField.slug,
            customTitle: customTitle.trim(),
            locale,
          }),
        }
      );
      setSelectedJobDetail({ ...res.job, isCustom: true });
      setCustomTitle("");
      setCustomOpen(false);
      setStep(3);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not generate custom dream job."
      );
    } finally {
      setCustomBusy(false);
    }
  }

  async function handleBeginTest() {
    if (!selectedJobDetail) return;
    setErrorMsg(null);
    setBusy(true);
    try {
      if (!selectedJobDetail.isCustom) {
        await apiFetch(`/api/student/goal?locale=${locale}`, {
          method: "POST",
          body: JSON.stringify({ jobSlug: selectedJobDetail.slug }),
        });
      }
      const res = await apiFetch<{
        poweredBy: string;
        questions: DiagnosticQuestion[];
      }>(
        `/api/student/diagnostic?jobSlug=${selectedJobDetail.slug}&locale=${locale}`
      );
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

  const currentQ = questions[qIndex];
  const allAnswered =
    questions.length > 0 &&
    questions.every((q) => answers[q.skillSlug] !== undefined);
  const currentAnswered =
    currentQ !== undefined && answers[currentQ.skillSlug] !== undefined;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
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

      {/* SCREEN 1: 3 METALLIC DOMAIN CARDS (IT, MANAGEMENT, ECONOMICS) */}
      {step === 1 && (
        <section className="space-y-6">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase text-[#141210]">
              {copy.domainTitle}
            </h2>
            <p className="mt-1 text-sm text-[#141210]/70">{copy.domainSubtitle}</p>
          </div>

          <DomainMetallicCards
            fields={fieldsList}
            jobsCountTemplate={copy.domainJobsCountTemplate}
            chooseLabel={copy.domainChooseBtn}
            isRtl={isRtl}
            disabled={busy}
            selectedSlug={selectedField?.slug}
            onSelect={handleChooseDomain}
          />
        </section>
      )}

      {/* SCREEN 2: PAGINATED 6-CARD ROLE GRID + SEARCH + SPLITTEXT + CUSTOM DREAM JOB */}
      {step === 2 && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#141210]/15 pb-5">
            <div>
              <span className="font-mono text-xs font-bold uppercase text-[#957D83]">
                {selectedField?.name}
              </span>
              <h2
                ref={dreamHeadlineRef}
                className="mt-1 font-[family-name:var(--font-display)] text-4xl font-bold uppercase tracking-[-0.02em] text-[#141210] sm:text-5xl"
              >
                {copy.dreamJobTagline}
              </h2>
              <p className="mt-1.5 text-sm text-[#141210]/75">
                {copy.jobStepTitle} — {copy.jobStepSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={playDreamHeadline}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 border border-[#957D83]/45 bg-[#FCF9F0] px-3.5 text-xs font-bold uppercase tracking-wider text-[#957D83] hover:bg-[#957D83] hover:text-[#F6F2E5]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.dreamJobReplayBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 border border-[#141210]/25 bg-white px-4 text-xs font-bold uppercase tracking-wider text-[#141210]"
              >
                <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                <span>{copy.backBtn}</span>
              </button>
            </div>
          </div>

          {/* Search & Page Indicator Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="relative flex-1 min-w-[240px]">
              <Search
                className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-[#141210]/45 start-3.5"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setJobPage(1);
                }}
                placeholder={copy.searchJobsPlaceholder}
                className="h-11 w-full border border-[#141210]/25 bg-white pe-4 ps-10 text-sm text-[#141210] placeholder:text-[#141210]/45 focus:border-[#141210] focus:outline-none"
              />
            </label>

            <span className="font-mono text-xs font-bold uppercase text-[#141210]/65">
              {copy.pageLabelTemplate
                .replace("{page}", String(safePage))
                .replace("{total}", String(totalPages))}
            </span>
          </div>

          {/* 6 Cards Per Page Grid */}
          {pageJobs.length === 0 ? (
            <div className="border border-dashed border-[#957D83] bg-[#FCF9F0] p-6 text-center text-sm text-[#141210]/75">
              {copy.noJobsMatch}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {pageJobs.map((job) => (
                <TiltJobCard
                  key={job.slug}
                  job={job}
                  busy={busy}
                  selectLabel={copy.jobSelectBtn}
                  savingLabel={copy.saving}
                  onSelect={handlePreviewJob}
                />
              ))}
            </div>
          )}

          {/* Numbered Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setJobPage(pageNum)}
                  className={cn(
                    "h-9 min-w-9 cursor-pointer border px-3 font-mono text-xs font-bold transition-colors",
                    pageNum === safePage
                      ? "border-[#141210] bg-[#141210] text-[#F6F2E5]"
                      : "border-[#141210]/25 bg-[#FCF9F0] text-[#141210] hover:border-[#141210]"
                  )}
                >
                  {pageNum}
                </button>
              ))}
            </div>
          )}

          {/* Write Your Own Dream Job (Gemini AI) */}
          <div className="border border-[#141210]/20 bg-[#FCF9F0] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center bg-[#957D83] text-[#F6F2E5]">
                  <Wand2 className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="font-bold text-sm text-[#141210]">
                  {copy.customGoalToggleBtn}
                </p>
              </div>
              {!customOpen && (
                <button
                  type="button"
                  onClick={() => setCustomOpen(true)}
                  className="min-h-9 cursor-pointer border border-[#141210] bg-white px-4 text-xs font-bold uppercase tracking-wider text-[#141210] hover:bg-[#141210] hover:text-[#F6F2E5]"
                >
                  {copy.customGoalGenerateBtn}
                </button>
              )}
            </div>

            {customOpen && (
              <form
                onSubmit={handleGenerateCustomGoal}
                className="mt-4 flex flex-col gap-3 sm:flex-row"
              >
                <input
                  type="text"
                  required
                  minLength={3}
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder={copy.customGoalPlaceholder}
                  className="h-11 flex-1 border border-[#141210]/25 bg-white px-3.5 text-sm text-[#141210] focus:border-[#141210] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={customBusy || customTitle.trim().length < 3}
                  className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 bg-[#141210] px-5 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] hover:bg-[#957D83] disabled:opacity-55"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {customBusy
                      ? copy.customGoalGenerating
                      : copy.customGoalGenerateBtn}
                  </span>
                </button>
              </form>
            )}
          </div>
        </section>
      )}

      {/* SCREEN 3: CURATED REAL A-TO-Z JOB ROADMAP (SCROLLTRIGGER) + SKILLS */}
      {step === 3 && selectedJobDetail && (
        <section ref={roadmapSectionRef} className="space-y-8">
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

            {/* Real A-to-Z Roadmap Tree with ScrollTrigger Spine */}
            <div className="border border-[#141210]/15 bg-white p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#141210]">
                  {copy.blueprintPathHeading}
                </h3>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#957D83]">
                  {copy.blueprintTimelineNote}
                </span>
              </div>

              <div className="relative mt-6 space-y-5 ps-6">
                <div
                  aria-hidden="true"
                  className="roadmap-spine-line absolute bottom-4 top-2 w-0.5 bg-[#957D83]/60 start-2"
                />

                {blueprintStages.map((stage) => (
                  <div
                    key={stage.id}
                    className="roadmap-stage-node relative border border-[#141210]/15 bg-[#FCF9F0] p-4"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute top-5 flex h-5 w-5 items-center justify-center bg-[#141210] font-mono text-[10px] font-bold text-[#F6F2E5] -start-[26px]"
                    >
                      {stage.stepNumber}
                    </span>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-bold text-sm text-[#141210]">
                        {stage.title}
                      </h4>
                      <span className="border border-[#957D83]/45 bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-[#957D83]">
                        {stage.formationBadge}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs leading-relaxed text-[#141210]/75">
                      {stage.summary}
                    </p>

                    {stage.subtopics.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {stage.subtopics.map((topic) => (
                          <span
                            key={topic}
                            className="border border-[#141210]/15 bg-white px-2 py-0.5 text-[11px] font-medium text-[#141210]/80"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="mt-2.5 border-t border-[#141210]/10 pt-2 text-[11px] font-semibold text-[#141210]">
                      → {stage.deliverable}
                    </p>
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

      {/* SCREEN 4: DYNAMIC GEMINI CALIBRATION QUIZ (EXPLICIT NEXT BUTTON UX) */}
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
                  onClick={() =>
                    setAnswers((prev) => ({
                      ...prev,
                      [currentQ.skillSlug]: opt.level,
                    }))
                  }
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
                  {selected && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F6F2E5]" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          {currentAnswered && (
            <p className="text-xs font-medium text-[#957D83]">
              {copy.quizSelectedHint}
            </p>
          )}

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
                disabled={!currentAnswered}
                onClick={() => setQIndex((i) => i + 1)}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 bg-[#141210] px-5 text-xs font-bold uppercase text-[#F6F2E5] hover:bg-[#957D83] disabled:opacity-45"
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

      {/* SCREEN 5: READINESS RESULT + PROPOSED FORMATIONS -> /welcome */}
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
                              const match = course.embedUrl?.match(
                                /embed\/([A-Za-z0-9_-]+)/
                              );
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

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#141210]/15 pt-6">
            <Link
              href="/dashboard"
              className="text-xs font-bold uppercase tracking-wider text-[#141210]/70 underline underline-offset-4 hover:text-[#141210]"
            >
              {copy.goDashboardBtn}
            </Link>

            <Link
              href="/welcome"
              className="inline-flex min-h-12 items-center gap-2 bg-[#141210] px-7 text-xs font-bold uppercase tracking-[0.1em] text-[#F6F2E5] hover:bg-[#957D83]"
            >
              <span>{copy.enterWelcomeBtn}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
