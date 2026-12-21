"use client";

import {
  Award,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileUp,
  FolderGit2,
  Globe,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { ApiClientError, apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/server/i18n/locale";
import type { ProfileCompletionResult } from "@/server/services/profile-completion";
import {
  type StudentProfileDetails,
  TunisianProfileDetailsEditor,
} from "./TunisianProfileDetailsEditor";

export type PortfolioHubCopy = {
  eyebrow: string;
  title: string;
  subtitle: string;
  authRequired: string;
  signInBtn: string;
  exportCvBtn: string;
  exportingCv: string;
  downloadCvReady: string;
  badgesHeading: string;
  noBadges: string;
  skillsHeading: string;
  mentorVerified: string;
  aiAssessed: string;
  publicSlugHeading: string;
  publicSlugPlaceholder: string;
  publicToggle: string;
  saveSlugBtn: string;
  submitProjectHeading: string;
  projectTitleLabel: string;
  projectUrlLabel: string;
  projectSkillLabel: string;
  projectNotesLabel: string;
  submitProjectBtn: string;
  projectsHeading: string;
  noProjects: string;
  xpLabel: string;
  streakLabel: string;
  verifiedProjectsLabel: string;
};

type PortfolioData = {
  student: {
    id: string;
    name: string;
    email: string;
    publicSlug?: string | null;
    isPublicProfile?: boolean;
    cvObjectKey?: string | null;
    xp: number;
    streakDays: number;
  } & Partial<StudentProfileDetails>;
  completion?: ProfileCompletionResult;
  readinessPct: number;
  dreamJob: { slug: string; title: string } | null;
  badges: Array<{ code: string; label: string }>;
  skills: Array<{
    skillId: string;
    slug: string;
    name: string;
    achievedLevel: number;
    scorePct: number;
    verificationStatus: "ai_assessed" | "mentor_verified";
  }>;
  verifiedProjectsCount: number;
  completedCoursesCount: number;
};

type ProjectRow = {
  id: string;
  projectTitle: string;
  projectUrl: string | null;
  status: string;
  awardedLevel: number | null;
  mentorFeedback: string | null;
  skill: { slug: string; name: string };
};

/**
 * Skørd Student Portfolio, Verified Credentials, Public Share Slug & PDF CV Export page.
 */
export function StudentPortfolioView({
  locale,
  copy,
}: {
  locale: SupportedLocale;
  copy: PortfolioHubCopy;
}) {
  const { data: session, isPending } = useSession();

  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [cvUrl, setCvUrl] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const [publicSlug, setPublicSlug] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [publicSavedUrl, setPublicSavedUrl] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const [cvText, setCvText] = useState("");
  const [cvImporting, setCvImporting] = useState(false);
  const [cvExtractedSkills, setCvExtractedSkills] = useState<
    Array<{ slug: string; nameEn: string; nameFr: string }>
  >([]);

  const [projectTitle, setProjectTitle] = useState("");
  const [projectUrl, setProjectUrl] = useState("");
  const [projectSkill, setProjectSkill] = useState("react-ts");
  const [projectNotes, setProjectNotes] = useState("");

  const [busy, setBusy] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const hasUser = Boolean(session?.user);

  useEffect(() => {
    if (!hasUser) return;
    let cancelled = false;

    Promise.all([
      apiFetch<PortfolioData>(`/api/student/portfolio?locale=${locale}`),
      apiFetch<{ projects: ProjectRow[] }>(
        `/api/student/projects?locale=${locale}`
      ).catch(() => ({ projects: [] })),
    ])
      .then(([pRes, projRes]) => {
        if (cancelled) return;
        setPortfolio(pRes);
        setProjects(projRes.projects);
        if (pRes.student.publicSlug) {
          setPublicSlug(pRes.student.publicSlug);
          setPublicSavedUrl(`/${locale}/p/${pRes.student.publicSlug}`);
        }
        if (typeof pRes.student.isPublicProfile === "boolean") {
          setIsPublic(pRes.student.isPublicProfile);
        }
        if (pRes.skills[0]?.slug) {
          setProjectSkill(pRes.skills[0].slug);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiClientError && err.status === 401) {
          setErrorMsg(copy.authRequired);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [copy.authRequired, hasUser, locale, refreshTick]);

  async function handleExportCv() {
    setExporting(true);
    setErrorMsg(null);
    try {
      const res = await apiFetch<{ downloadUrl: string }>(
        `/api/student/cv/export?locale=${locale}`,
        { method: "POST" }
      );
      setCvUrl(res.downloadUrl);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not export PDF CV.");
    } finally {
      setExporting(false);
    }
  }

  async function handleSaveSlug(e: React.FormEvent) {
    e.preventDefault();
    if (publicSlug.trim().length < 3) return;
    setBusy(true);
    setErrorMsg(null);
    setFeedbackMsg(null);
    try {
      await apiFetch<{ publicPath: string }>(
        "/api/student/portfolio/slug",
        {
          method: "PATCH",
          body: JSON.stringify({
            publicSlug: publicSlug.trim().toLowerCase(),
            isPublicProfile: isPublic,
          }),
        }
      );
      const prettyPath = `/${locale}/p/${publicSlug.trim().toLowerCase()}`;
      setPublicSavedUrl(prettyPath);
      setFeedbackMsg(prettyPath);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not update URL.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCopyPublicUrl() {
    if (!publicSavedUrl || typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${publicSavedUrl}`);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Clipboard blocked
    }
  }

  async function handleCvFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCvImporting(true);
    setErrorMsg(null);
    setFeedbackMsg(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`/api/student/cv/import?locale=${locale}`, {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as {
        extractedSkills?: Array<{ slug: string; nameEn: string; nameFr: string }>;
        seededCount?: number;
        error?: { message?: string };
      };
      if (!res.ok) {
        throw new Error(json.error?.message || "Could not parse PDF CV.");
      }
      setCvExtractedSkills(json.extractedSkills ?? []);
      setFeedbackMsg(
        `CV imported (${json.seededCount ?? 0} new skill(s) added as self-declared / AI-parsed).`
      );
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not import CV.");
    } finally {
      setCvImporting(false);
      e.target.value = "";
    }
  }

  async function handleCvTextImport(e: React.FormEvent) {
    e.preventDefault();
    if (cvText.trim().length < 20) return;
    setCvImporting(true);
    setErrorMsg(null);
    setFeedbackMsg(null);
    try {
      const res = await apiFetch<{
        extractedSkills: Array<{ slug: string; nameEn: string; nameFr: string }>;
        seededCount: number;
      }>(`/api/student/cv/import?locale=${locale}`, {
        method: "POST",
        body: JSON.stringify({ text: cvText.trim() }),
      });
      setCvExtractedSkills(res.extractedSkills ?? []);
      setCvText("");
      setFeedbackMsg(
        `CV text analyzed (${res.seededCount} new skill(s) added as self-declared / AI-parsed).`
      );
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not analyze CV text.");
    } finally {
      setCvImporting(false);
    }
  }

  async function handleSubmitProject(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    setFeedbackMsg(null);
    try {
      await apiFetch(`/api/student/projects?locale=${locale}`, {
        method: "POST",
        body: JSON.stringify({
          skillSlug: projectSkill,
          projectTitle: projectTitle.trim(),
          projectUrl: projectUrl.trim(),
          studentNotes: projectNotes.trim() || undefined,
        }),
      });
      setProjectTitle("");
      setProjectUrl("");
      setProjectNotes("");
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not submit project."
      );
    } finally {
      setBusy(false);
    }
  }

  if (!isPending && !session?.user) {
    return (
      <div className="mx-auto max-w-xl border border-[#111315]/15 bg-[#FFFFFF] p-8 text-center">
        <Lock className="mx-auto h-10 w-10 text-[#0F766E]" aria-hidden="true" />
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-bold uppercase text-[#111315]">
          {copy.authRequired}
        </h1>
        <Link
          href="/login"
          className="mt-6 inline-flex min-h-11 items-center bg-[#111315] px-6 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E]"
        >
          {copy.signInBtn}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="border-b border-[#111315]/15 pb-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0F766E]">
              {copy.eyebrow}
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-[0.96] tracking-[-0.02em] text-[#111315] sm:text-5xl">
              {copy.title}
            </h1>
            <p className="mt-2 max-w-3xl text-sm text-[#111315]/75">
              {copy.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={exporting}
              onClick={handleExportCv}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 bg-[#111315] px-5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] transition-colors hover:bg-[#0F766E] disabled:opacity-60"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{exporting ? copy.exportingCv : copy.exportCvBtn}</span>
            </button>
            {cvUrl && (
              <a
                href={cvUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 border border-[#0F766E] bg-[#FFFFFF] px-4 text-xs font-bold uppercase tracking-wider text-[#111315] hover:bg-[#0F766E] hover:text-[#F8F7F4]"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.downloadCvReady}</span>
              </a>
            )}
          </div>
        </div>
      </header>

      {errorMsg && (
        <div
          role="alert"
          className="border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800"
        >
          {errorMsg}
        </div>
      )}

      {feedbackMsg && (
        <div className="border border-[#0F766E] bg-[#FFFFFF] px-4 py-3 text-xs font-semibold text-[#111315]">
          Saved: {feedbackMsg}
        </div>
      )}

      {portfolio && (
        <>
          {/* REQUIRED STEP: Upload & Auto-Read CV (no XP / streak / gamification) */}
          <section
            className={cn(
              "space-y-4 rounded-xl border-2 bg-[#FFFFFF] p-6",
              portfolio.student.cvObjectKey
                ? "border-[#0F766E]"
                : "border-amber-500"
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F766E]">
                  {portfolio.student.cvObjectKey
                    ? "CV Active · Matching Enabled"
                    : "Required Step · Upload Your CV"}
                </p>
                <h2 className="mt-1 flex items-center gap-2 font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#111315]">
                  <FileUp className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
                  <span>Upload & Auto-Read Your CV</span>
                </h2>
              </div>
              {portfolio.student.cvObjectKey ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F766E] px-3 py-1 font-mono text-[11px] font-bold uppercase text-white">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  CV Read & Stored
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 font-mono text-[11px] font-bold uppercase text-amber-800">
                  Required
                </span>
              )}
            </div>

            <p className="text-xs leading-relaxed text-[#111315]/70">
              Upload your PDF CV (or paste text below). Our reader extracts your real skills, saves them to your profile, and automatically refreshes your job matches.
            </p>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[#0F766E] bg-[#F8F7F4] px-4 py-4 text-center text-xs font-bold uppercase tracking-wider text-[#111315] transition-colors hover:bg-[#0F766E] hover:text-[#F8F7F4]">
                <FileUp className="h-5 w-5" aria-hidden="true" />
                <span>{cvImporting ? "Reading CV..." : "Upload PDF CV"}</span>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  disabled={cvImporting}
                  onChange={handleCvFileUpload}
                  className="sr-only"
                />
              </label>

              <form onSubmit={handleCvTextImport} className="flex flex-col gap-2">
                <textarea
                  rows={3}
                  value={cvText}
                  onChange={(e) => setCvText(e.target.value)}
                  placeholder="Or paste your CV text here (min 20 characters)..."
                  className="flex-1 rounded-lg border border-[#111315]/20 bg-white p-2.5 text-xs text-[#111315] outline-none focus:border-[#0F766E]"
                />
                <button
                  type="submit"
                  disabled={cvImporting || cvText.trim().length < 20}
                  className="min-h-9 cursor-pointer self-end rounded-md bg-[#111315] px-4 text-[11px] font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E] disabled:opacity-50"
                >
                  Read CV Text
                </button>
              </form>
            </div>

            {cvExtractedSkills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 border-t border-[#111315]/10 pt-3">
                {cvExtractedSkills.map((sk) => (
                  <span
                    key={sk.slug}
                    className="rounded-full border border-[#0F766E]/40 bg-[#F8F7F4] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#111315]"
                  >
                    {locale === "fr" ? sk.nameFr : sk.nameEn}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* 5-Step Career Details Wizard (Stable key prevents resetting back to Step 01!) */}
          {portfolio.completion && (
            <TunisianProfileDetailsEditor
              key={portfolio.student.id}
              locale={locale}
              initial={{
                governorate: portfolio.student.governorate ?? null,
                delegation: portfolio.student.delegation ?? null,
                academicLevel: portfolio.student.academicLevel ?? "l2",
                university: portfolio.student.university ?? null,
                diplomaTitle: portfolio.student.diplomaTitle ?? null,
                specialty: portfolio.student.specialty ?? null,
                graduationYear: portfolio.student.graduationYear ?? null,
                languages: portfolio.student.languages ?? [],
                formations: portfolio.student.formations ?? [],
                experiences: portfolio.student.experiences ?? [],
                preferredContractTypes: portfolio.student.preferredContractTypes ?? [],
                sivpEligible: Boolean(portfolio.student.sivpEligible),
                workModePreference: portfolio.student.workModePreference ?? "any",
                githubUrl: portfolio.student.githubUrl ?? null,
                linkedinUrl: portfolio.student.linkedinUrl ?? null,
              }}
              completion={portfolio.completion}
              onSaved={() => setRefreshTick((t) => t + 1)}
            />
          )}

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Badges & Skills Matrix */}
            <div className="space-y-6 lg:col-span-6">
              <section className="border border-[#111315]/15 bg-[#FFFFFF] p-6">
                <h3 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#111315]">
                  <Award className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
                  <span>{copy.badgesHeading}</span>
                </h3>
                {portfolio.badges.length === 0 ? (
                  <p className="mt-3 text-xs text-[#111315]/65">{copy.noBadges}</p>
                ) : (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {portfolio.badges.map((badge) => (
                      <span
                        key={badge.code}
                        className="inline-flex items-center gap-1.5 border border-[#111315] bg-white px-3 py-1.5 text-xs font-bold text-[#111315]"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-[#0F766E]" />
                        {badge.label}
                      </span>
                    ))}
                  </div>
                )}
              </section>

              <section className="border border-[#111315]/15 bg-[#FFFFFF] p-6">
                <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#111315]">
                  {copy.skillsHeading}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {portfolio.skills.map((skill) => (
                    <li
                      key={skill.skillId}
                      className="flex items-center justify-between border border-[#111315]/15 bg-white px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#111315]">{skill.name}</p>
                        <p className="font-mono text-[11px] text-[#111315]/60">
                          L{skill.achievedLevel}/5 · {skill.scorePct}%
                        </p>
                      </div>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 px-2.5 py-1 font-mono text-[10px] font-bold uppercase",
                          skill.verificationStatus === "mentor_verified"
                            ? "bg-[#111315] text-[#F8F7F4]"
                            : "bg-[#0F766E]/20 text-[#111315]"
                        )}
                      >
                        <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                        {skill.verificationStatus === "mentor_verified"
                          ? copy.mentorVerified
                          : copy.aiAssessed}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* Public Slug + Project Uploader */}
            <div className="space-y-6 lg:col-span-6">
              <form
                onSubmit={handleSaveSlug}
                className="space-y-4 border border-[#111315]/15 bg-[#FFFFFF] p-6"
              >
                <h3 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#111315]">
                  <Globe className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
                  <span>{copy.publicSlugHeading}</span>
                </h3>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={publicSlug}
                    onChange={(e) => setPublicSlug(e.target.value)}
                    placeholder={copy.publicSlugPlaceholder}
                    className="h-11 flex-1 border border-[#111315]/20 bg-white px-3 text-sm text-[#111315]"
                  />
                  <button
                    type="submit"
                    disabled={busy || publicSlug.trim().length < 3}
                    className="min-h-11 cursor-pointer bg-[#111315] px-5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E] disabled:opacity-55"
                  >
                    {copy.saveSlugBtn}
                  </button>
                </div>
                <label className="flex items-center gap-2 text-xs font-medium text-[#111315]/80">
                  <input
                    type="checkbox"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                    className="h-4 w-4 accent-[#0F766E]"
                  />
                  <span>{copy.publicToggle}</span>
                </label>
                {publicSavedUrl && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border border-[#0F766E]/30 bg-[#F8F7F4] px-3 py-2">
                    <span className="truncate font-mono text-xs text-[#0F766E]">
                      {publicSavedUrl}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyPublicUrl}
                      className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold uppercase text-[#111315] hover:text-[#0F766E]"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#0F766E]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy Link</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </form>

              <form
                onSubmit={handleSubmitProject}
                className="space-y-3 border border-[#111315]/15 bg-[#FFFFFF] p-6"
              >
                <h3 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#111315]">
                  <FolderGit2 className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
                  <span>{copy.submitProjectHeading}</span>
                </h3>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  placeholder={copy.projectTitleLabel}
                  className="h-11 w-full border border-[#111315]/20 bg-white px-3 text-sm text-[#111315]"
                />
                <input
                  type="url"
                  required
                  value={projectUrl}
                  onChange={(e) => setProjectUrl(e.target.value)}
                  placeholder={copy.projectUrlLabel}
                  className="h-11 w-full border border-[#111315]/20 bg-white px-3 text-sm text-[#111315]"
                />
                <input
                  type="text"
                  required
                  value={projectSkill}
                  onChange={(e) => setProjectSkill(e.target.value)}
                  placeholder={copy.projectSkillLabel}
                  className="h-11 w-full border border-[#111315]/20 bg-white px-3 text-sm text-[#111315]"
                />
                <textarea
                  rows={2}
                  value={projectNotes}
                  onChange={(e) => setProjectNotes(e.target.value)}
                  placeholder={copy.projectNotesLabel}
                  className="w-full border border-[#111315]/20 bg-white p-3 text-sm text-[#111315]"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="min-h-11 w-full cursor-pointer bg-[#111315] px-5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E] disabled:opacity-55"
                >
                  {copy.submitProjectBtn}
                </button>
              </form>

              <section className="border border-[#111315]/15 bg-[#FFFFFF] p-6">
                <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#111315]">
                  {copy.projectsHeading}
                </h3>
                {projects.length === 0 ? (
                  <p className="mt-3 text-xs text-[#111315]/65">{copy.noProjects}</p>
                ) : (
                  <ul className="mt-4 space-y-2.5">
                    {projects.map((p) => (
                      <li
                        key={p.id}
                        className="border border-[#111315]/15 bg-white p-3.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#111315]">
                            {p.projectTitle}
                          </span>
                          <span className="inline-flex items-center gap-1 bg-[#0F766E] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#F8F7F4]">
                            <CheckCircle2 className="h-3 w-3" />
                            {p.status}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[#111315]/65">
                          {p.skill.name}
                          {p.mentorFeedback ? ` · "${p.mentorFeedback}"` : ""}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
