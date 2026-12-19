"use client";

import {
  Award,
  CheckCircle2,
  Download,
  ExternalLink,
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
      const res = await apiFetch<{ publicPath: string }>(
        "/api/student/portfolio/slug",
        {
          method: "PATCH",
          body: JSON.stringify({
            publicSlug: publicSlug.trim().toLowerCase(),
            isPublicProfile: isPublic,
          }),
        }
      );
      setPublicSavedUrl(res.publicPath);
      setFeedbackMsg(res.publicPath);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not update URL.");
    } finally {
      setBusy(false);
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
      <div className="mx-auto max-w-xl border border-[#141210]/15 bg-[#FCF9F0] p-8 text-center">
        <Lock className="mx-auto h-10 w-10 text-[#957D83]" aria-hidden="true" />
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-bold uppercase text-[#141210]">
          {copy.authRequired}
        </h1>
        <Link
          href="/login"
          className="mt-6 inline-flex min-h-11 items-center bg-[#141210] px-6 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] hover:bg-[#957D83]"
        >
          {copy.signInBtn}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="border-b border-[#141210]/15 pb-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#957D83]">
              {copy.eyebrow}
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-[0.96] tracking-[-0.02em] text-[#141210] sm:text-5xl">
              {copy.title}
            </h1>
            <p className="mt-2 max-w-3xl text-sm text-[#141210]/75">
              {copy.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={exporting}
              onClick={handleExportCv}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 bg-[#141210] px-5 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] transition-colors hover:bg-[#957D83] disabled:opacity-60"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{exporting ? copy.exportingCv : copy.exportCvBtn}</span>
            </button>
            {cvUrl && (
              <a
                href={cvUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 border border-[#957D83] bg-[#FCF9F0] px-4 text-xs font-bold uppercase tracking-wider text-[#141210] hover:bg-[#957D83] hover:text-[#F6F2E5]"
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
        <div className="border border-[#957D83] bg-[#FCF9F0] px-4 py-3 text-xs font-semibold text-[#141210]">
          Saved: {feedbackMsg}
        </div>
      )}

      {portfolio && (
        <>
          {/* Complete Your Profile Bar + ANETI-Aligned Tunisian Editor (Optional after signup!) */}
          {portfolio.completion && (
            <TunisianProfileDetailsEditor
              key={`${portfolio.completion.completionPct}-${portfolio.student.governorate ?? ""}-${portfolio.student.languages?.length ?? 0}-${portfolio.student.formations?.length ?? 0}-${portfolio.student.experiences?.length ?? 0}`}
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

          {/* Charcoal KPI Summary Bento */}
          <section className="grid gap-4 sm:grid-cols-4">
            <div className="bg-[#141210] p-5 text-[#F6F2E5] sm:col-span-2">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#957D83]">
                {portfolio.student.name}
              </p>
              <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold uppercase">
                {portfolio.dreamJob?.title ?? "Career Path Explorer"}
              </h2>
              <p className="mt-2 font-mono text-3xl font-extrabold text-[#957D83]">
                {portfolio.readinessPct}%
              </p>
            </div>

            <div className="border border-[#141210]/15 bg-[#FCF9F0] p-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#957D83]">
                {copy.xpLabel}
              </p>
              <p className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold text-[#141210]">
                {portfolio.student.xp}
              </p>
              <p className="mt-1 text-xs text-[#141210]/65">
                {copy.streakLabel}: {portfolio.student.streakDays}
              </p>
            </div>

            <div className="border border-[#141210]/15 bg-[#FCF9F0] p-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#957D83]">
                {copy.verifiedProjectsLabel}
              </p>
              <p className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold text-[#141210]">
                {portfolio.verifiedProjectsCount}
              </p>
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Badges & Skills Matrix */}
            <div className="space-y-6 lg:col-span-6">
              <section className="border border-[#141210]/15 bg-[#FCF9F0] p-6">
                <h3 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#141210]">
                  <Award className="h-5 w-5 text-[#957D83]" aria-hidden="true" />
                  <span>{copy.badgesHeading}</span>
                </h3>
                {portfolio.badges.length === 0 ? (
                  <p className="mt-3 text-xs text-[#141210]/65">{copy.noBadges}</p>
                ) : (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {portfolio.badges.map((badge) => (
                      <span
                        key={badge.code}
                        className="inline-flex items-center gap-1.5 border border-[#141210] bg-white px-3 py-1.5 text-xs font-bold text-[#141210]"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-[#957D83]" />
                        {badge.label}
                      </span>
                    ))}
                  </div>
                )}
              </section>

              <section className="border border-[#141210]/15 bg-[#FCF9F0] p-6">
                <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#141210]">
                  {copy.skillsHeading}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {portfolio.skills.map((skill) => (
                    <li
                      key={skill.skillId}
                      className="flex items-center justify-between border border-[#141210]/15 bg-white px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#141210]">{skill.name}</p>
                        <p className="font-mono text-[11px] text-[#141210]/60">
                          L{skill.achievedLevel}/5 · {skill.scorePct}%
                        </p>
                      </div>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 px-2.5 py-1 font-mono text-[10px] font-bold uppercase",
                          skill.verificationStatus === "mentor_verified"
                            ? "bg-[#141210] text-[#F6F2E5]"
                            : "bg-[#957D83]/20 text-[#141210]"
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
                className="space-y-4 border border-[#141210]/15 bg-[#FCF9F0] p-6"
              >
                <h3 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#141210]">
                  <Globe className="h-5 w-5 text-[#957D83]" aria-hidden="true" />
                  <span>{copy.publicSlugHeading}</span>
                </h3>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={publicSlug}
                    onChange={(e) => setPublicSlug(e.target.value)}
                    placeholder={copy.publicSlugPlaceholder}
                    className="h-11 flex-1 border border-[#141210]/20 bg-white px-3 text-sm text-[#141210]"
                  />
                  <button
                    type="submit"
                    disabled={busy || publicSlug.trim().length < 3}
                    className="min-h-11 cursor-pointer bg-[#141210] px-5 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] hover:bg-[#957D83] disabled:opacity-55"
                  >
                    {copy.saveSlugBtn}
                  </button>
                </div>
                <label className="flex items-center gap-2 text-xs font-medium text-[#141210]/80">
                  <input
                    type="checkbox"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                    className="h-4 w-4 accent-[#957D83]"
                  />
                  <span>{copy.publicToggle}</span>
                </label>
                {publicSavedUrl && (
                  <p className="font-mono text-xs text-[#957D83]">
                    {publicSavedUrl}
                  </p>
                )}
              </form>

              <form
                onSubmit={handleSubmitProject}
                className="space-y-3 border border-[#141210]/15 bg-[#FCF9F0] p-6"
              >
                <h3 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#141210]">
                  <FolderGit2 className="h-5 w-5 text-[#957D83]" aria-hidden="true" />
                  <span>{copy.submitProjectHeading}</span>
                </h3>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  placeholder={copy.projectTitleLabel}
                  className="h-11 w-full border border-[#141210]/20 bg-white px-3 text-sm text-[#141210]"
                />
                <input
                  type="url"
                  required
                  value={projectUrl}
                  onChange={(e) => setProjectUrl(e.target.value)}
                  placeholder={copy.projectUrlLabel}
                  className="h-11 w-full border border-[#141210]/20 bg-white px-3 text-sm text-[#141210]"
                />
                <input
                  type="text"
                  required
                  value={projectSkill}
                  onChange={(e) => setProjectSkill(e.target.value)}
                  placeholder={copy.projectSkillLabel}
                  className="h-11 w-full border border-[#141210]/20 bg-white px-3 text-sm text-[#141210]"
                />
                <textarea
                  rows={2}
                  value={projectNotes}
                  onChange={(e) => setProjectNotes(e.target.value)}
                  placeholder={copy.projectNotesLabel}
                  className="w-full border border-[#141210]/20 bg-white p-3 text-sm text-[#141210]"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="min-h-11 w-full cursor-pointer bg-[#141210] px-5 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] hover:bg-[#957D83] disabled:opacity-55"
                >
                  {copy.submitProjectBtn}
                </button>
              </form>

              <section className="border border-[#141210]/15 bg-[#FCF9F0] p-6">
                <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#141210]">
                  {copy.projectsHeading}
                </h3>
                {projects.length === 0 ? (
                  <p className="mt-3 text-xs text-[#141210]/65">{copy.noProjects}</p>
                ) : (
                  <ul className="mt-4 space-y-2.5">
                    {projects.map((p) => (
                      <li
                        key={p.id}
                        className="border border-[#141210]/15 bg-white p-3.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#141210]">
                            {p.projectTitle}
                          </span>
                          <span className="inline-flex items-center gap-1 bg-[#957D83] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#F6F2E5]">
                            <CheckCircle2 className="h-3 w-3" />
                            {p.status}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[#141210]/65">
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
