"use client";

import {
  ArrowUpRight,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Link2,
  MessageSquareText,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { getRoadmapHrefForSkill } from "@/features/roadmaps/skill-links";
import { Link } from "@/i18n/navigation";
import { ApiClientError, apiFetch } from "@/lib/api";
import type { SupportedLocale } from "@/server/i18n/locale";

export type LaunchpadJob = {
  id: string;
  title: string;
  companyName: string;
  city: string;
  workMode: "onsite" | "hybrid" | "remote";
  category?: string;
  description?: string;
  sourceName?: string;
  externalUrl: string | null;
  matchScorePct: number | null;
  matchingSkills: string[];
  missingSkills: string[];
  matchReasons?: string[];
};

interface PreApplyLaunchpadProps {
  job: LaunchpadJob | null;
  locale: SupportedLocale;
  hasUser: boolean;
  publicSlug?: string | null;
  sivpEligible?: boolean;
  governorate?: string | null;
  onClose: () => void;
  onRequireAuth: () => void;
  onTrackedApply?: (jobId: string) => void;
}

/**
 * The "Pre-Apply Launchpad" (Skill Bridge signature feature):
 * Instead of bouncing students straight to LinkedIn/external boards, this sleek drawer gives them:
 * - Their real Fit Score + matched skills + missing skills (clickable to Roadmap tracks)
 * - A 1-line recruiter DM/Email Proof Snippet linking to their live Skill Bridge Proof Card (/p/[slug])
 * - A 1-click AI-drafted Cover Pitch grounded strictly in their real profile
 * - A 60-second Interview Warmup toggle (5 tailored questions)
 * - One clean CTA: "Copy & Open Employer →" (auto-tracks the application)
 */
export function PreApplyLaunchpad({
  job,
  locale,
  hasUser,
  publicSlug,
  sivpEligible,
  governorate,
  onClose,
  onRequireAuth,
  onTrackedApply,
}: PreApplyLaunchpadProps) {
  const [pitch, setPitch] = useState<string | null>(null);
  const [pitchLoading, setPitchLoading] = useState(false);
  const [copiedPitch, setCopiedPitch] = useState(false);
  const [copiedProof, setCopiedProof] = useState(false);

  const [questions, setQuestions] = useState<
    Array<{ question: string; hint: string }> | null
  >(null);
  const [prepLoading, setPrepLoading] = useState(false);
  const [activeHintIdx, setActiveHintIdx] = useState<number | null>(null);

  // Lock body scroll & close on Escape
  useEffect(() => {
    if (!job) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [job, onClose]);

  if (!job) return null;

  const proofUrl =
    typeof window !== "undefined" && publicSlug
      ? `${window.location.origin}/${locale}/p/${publicSlug}`
      : null;

  const proofSnippet = [
    `Hi ${job.companyName} team — I'm applying for ${job.title}`,
    job.matchScorePct !== null ? `(${job.matchScorePct}% skill match on Skill Bridge` : `(via Skill Bridge`,
    governorate ? `· ${governorate}` : "",
    sivpEligible ? `· SIVP eligible` : "",
    `).`,
    proofUrl
      ? `View my verified Skill Proof Card: ${proofUrl}`
      : `View my verified Skill Proof Card on Skill Bridge.`,
  ]
    .filter(Boolean)
    .join(" ");

  async function handleGeneratePitch() {
    if (!hasUser) {
      onRequireAuth();
      return;
    }
    setPitchLoading(true);
    try {
      const res = await apiFetch<{ message: string }>("/api/student/jobs/pitch", {
        method: "POST",
        body: JSON.stringify({
          jobTitle: job!.title,
          companyName: job!.companyName,
          jobDescription: job!.description,
          locale,
        }),
      });
      setPitch(res.message);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        onRequireAuth();
      }
    } finally {
      setPitchLoading(false);
    }
  }

  async function handleLoadPrep() {
    if (!hasUser) {
      onRequireAuth();
      return;
    }
    setPrepLoading(true);
    try {
      const res = await apiFetch<{
        questions: Array<{ question: string; hint: string }>;
      }>("/api/student/jobs/interview-prep", {
        method: "POST",
        body: JSON.stringify({
          jobTitle: job!.title,
          companyName: job!.companyName,
          jobDescription: job!.description,
          missingSkills: job!.missingSkills,
          locale,
        }),
      });
      setQuestions(res.questions);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        onRequireAuth();
      }
    } finally {
      setPrepLoading(false);
    }
  }

  async function copyText(text: string, type: "pitch" | "proof") {
    try {
      await navigator.clipboard.writeText(text);
      if (type === "pitch") {
        setCopiedPitch(true);
        window.setTimeout(() => setCopiedPitch(false), 1800);
      } else {
        setCopiedProof(true);
        window.setTimeout(() => setCopiedProof(false), 1800);
      }
    } catch {
      // Clipboard blocked
    }
  }

  async function handleLaunchEmployer() {
    const textToCopy = pitch || (hasUser ? proofSnippet : null);
    if (textToCopy) {
      try {
        await navigator.clipboard.writeText(textToCopy);
      } catch {
        // Ignore clipboard errors
      }
    }
    if (hasUser) {
      void apiFetch("/api/student/applications/track", {
        method: "POST",
        body: JSON.stringify({ internshipId: job!.id }),
      })
        .then(() => onTrackedApply?.(job!.id))
        .catch(() => {});
    }
    if (job?.externalUrl) {
      window.open(job.externalUrl, "_blank", "noopener,noreferrer");
    }
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Prepare for ${job.title}`}
      onClick={onClose}
      className="fixed inset-0 z-[110] flex items-center justify-center bg-[#111315]/70 p-4 backdrop-blur-sm"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#111315]/15 bg-[#F8F7F4] text-[#111315] shadow-[0_32px_90px_-20px_rgba(17,19,21,0.65)]"
      >
        {/* Top Header */}
        <header className="flex items-start justify-between gap-4 border-b border-[#111315]/15 bg-[#111315] px-6 py-5 text-[#F8F7F4]">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#5EEAD4]">
              Pre-Apply Launchpad · {job.sourceName || "Live Role"}
            </p>
            <h2 className="mt-1 truncate font-[family-name:var(--font-display)] text-2xl font-bold uppercase leading-tight">
              {job.title}
            </h2>
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#F8F7F4]/75">
              <Building2 className="h-3.5 w-3.5 text-[#5EEAD4]" />
              {job.companyName} · {job.city.split("•")[0]?.trim() || job.workMode}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close launchpad"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white hover:bg-[#0F766E]"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* 1. Readiness & Skill Check */}
          <section className="rounded-xl border border-[#111315]/15 bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#111315]/55">
                  Your Role Fit
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[#111315]">
                  {hasUser && job.matchScorePct !== null
                    ? job.matchScorePct >= 75
                      ? "Strong match — you're ready to apply!"
                      : job.matchScorePct >= 50
                        ? "Solid fit — review the gaps below first."
                        : "Stretch role — prep quickly before sending."
                    : "Sign in to unlock your personal Fit Score & Pitch."}
                </p>
              </div>
              {hasUser && job.matchScorePct !== null ? (
                <span className="shrink-0 rounded-full bg-[#0F766E] px-3.5 py-1.5 font-mono text-sm font-bold text-white">
                  {job.matchScorePct}%
                </span>
              ) : (
                <button
                  type="button"
                  onClick={onRequireAuth}
                  className="shrink-0 cursor-pointer rounded-md bg-[#111315] px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-[#0F766E]"
                >
                  Sign In
                </button>
              )}
            </div>

            {hasUser && job.matchScorePct !== null && (
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#111315]/10">
                <div
                  className="h-full rounded-full bg-[#0F766E] transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(4, job.matchScorePct))}%` }}
                />
              </div>
            )}

            {(job.matchingSkills.length > 0 || job.missingSkills.length > 0) && (
              <div className="mt-4 space-y-2.5">
                {job.matchingSkills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {job.matchingSkills.slice(0, 5).map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1 rounded-full bg-[#0F766E]/12 px-2.5 py-1 text-[11px] font-bold text-[#0F766E]"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        {s}
                      </span>
                    ))}
                  </div>
                )}
                {job.missingSkills.length > 0 && (
                  <div>
                    <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#111315]/55">
                      Quick gap boost — click to open roadmap
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {job.missingSkills.slice(0, 4).map((s) => (
                        <Link
                          key={s}
                          href={getRoadmapHrefForSkill(s)}
                          className="rounded-full border border-[#0F766E]/40 bg-[#F8F7F4] px-2.5 py-1 text-[11px] font-bold text-[#111315] hover:bg-[#0F766E] hover:text-white"
                        >
                          Learn: {s} →
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* 2. 1-Line Recruiter Proof Link */}
          <section className="space-y-2.5 rounded-xl border border-[#0F766E]/35 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Link2 className="h-4 w-4 text-[#0F766E]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#111315]">
                  1-Line Recruiter Proof Snippet
                </h3>
              </div>
              {hasUser && !publicSlug && (
                <Link
                  href="/portfolio"
                  className="text-[11px] font-bold text-[#0F766E] hover:underline"
                >
                  Set Proof Link →
                </Link>
              )}
            </div>
            <p className="rounded-lg border border-[#111315]/10 bg-[#F8F7F4] p-3 text-xs leading-relaxed text-[#111315]/85">
              {proofSnippet}
            </p>
            <button
              type="button"
              onClick={() => {
                if (!hasUser) {
                  onRequireAuth();
                  return;
                }
                void copyText(proofSnippet, "proof");
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#111315]/20 bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#111315] hover:border-[#0F766E] hover:text-[#0F766E]"
            >
              {copiedProof ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#0F766E]" />
                  <span>Copied Snippet</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Proof Snippet</span>
                </>
              )}
            </button>
          </section>

          {/* 3. Tailored Cover Pitch */}
          <section className="space-y-3 rounded-xl border border-[#111315]/15 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageSquareText className="h-4 w-4 text-[#0F766E]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#111315]">
                  Tailored Cover Message
                </h3>
              </div>
              <button
                type="button"
                disabled={pitchLoading}
                onClick={handleGeneratePitch}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#111315] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-[#0F766E] disabled:opacity-55"
              >
                <Sparkles className="h-3 w-3" />
                <span>
                  {pitchLoading ? "Drafting..." : pitch ? "Regenerate" : "Draft Pitch"}
                </span>
              </button>
            </div>
            {pitch ? (
              <>
                <p className="whitespace-pre-line rounded-lg border border-[#111315]/10 bg-[#F8F7F4] p-3 text-xs leading-relaxed text-[#111315]/85">
                  {pitch}
                </p>
                <button
                  type="button"
                  onClick={() => void copyText(pitch, "pitch")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#111315]/20 bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#111315] hover:border-[#0F766E]"
                >
                  {copiedPitch ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#0F766E]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Pitch</span>
                    </>
                  )}
                </button>
              </>
            ) : (
              <p className="text-xs text-[#111315]/60">
                Generates a short message using only your real profile & skills — never invents experience.
              </p>
            )}
          </section>

          {/* 4. Optional 60s Interview Warmup */}
          <section className="space-y-3 rounded-xl border border-[#111315]/15 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#111315]">
                60s Interview Warmup
              </h3>
              <button
                type="button"
                disabled={prepLoading}
                onClick={handleLoadPrep}
                className="cursor-pointer rounded-md border border-[#111315]/20 bg-[#F8F7F4] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#111315] hover:border-[#0F766E] hover:text-[#0F766E] disabled:opacity-55"
              >
                {prepLoading ? "Loading..." : questions ? "Refresh" : "Show 5 Questions"}
              </button>
            </div>
            {questions && (
              <ul className="space-y-2">
                {questions.map((q, i) => (
                  <li
                    key={i}
                    className="rounded-lg border border-[#111315]/10 bg-[#F8F7F4] p-3 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setActiveHintIdx(activeHintIdx === i ? null : i)
                      }
                      className="w-full cursor-pointer text-start font-semibold text-[#111315]"
                    >
                      {i + 1}. {q.question}
                    </button>
                    {activeHintIdx === i && (
                      <p className="mt-1.5 border-t border-[#111315]/10 pt-1.5 text-[11px] leading-relaxed text-[#0F766E]">
                        Tip: {q.hint}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Sticky Footer CTA */}
        <footer className="border-t border-[#111315]/15 bg-white px-6 py-4">
          <button
            type="button"
            onClick={handleLaunchEmployer}
            className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-6 text-xs font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#111315]"
          >
            <span>Apply</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </footer>
      </aside>
    </div>
  );
}
