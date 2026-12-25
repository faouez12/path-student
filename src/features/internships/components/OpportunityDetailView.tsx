"use client";

import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Send,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { AuthPromptModal } from "@/components/ui/auth-prompt-modal";
import { getJobCoverImage } from "@/features/roadmaps/domain-media";
import { getRoadmapHrefForSkill } from "@/features/roadmaps/skill-links";
import { Link } from "@/i18n/navigation";
import { ApiClientError, apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

export type OpportunityDetailData = {
  id: string;
  title: string;
  description: string;
  companyName: string;
  fieldSlug: string;
  fieldName: string;
  category: string;
  city: string;
  workMode: string;
  durationMonths: number;
  isPaid: boolean;
  stipendTnd: number | null;
  externalUrl: string | null;
  sourceName: string | null;
  publishedAtIso: string | null;
  skills: string[];
};

function formatCategory(cat: string): string {
  switch (cat) {
    case "pfe":
      return "PFE Internship";
    case "sivp":
      return "SIVP Eligible";
    case "internship":
      return "Internship";
    case "entry_level":
      return "Entry Level";
    default:
      return cat.toUpperCase();
  }
}

function getMatchingRoleRoadmap(title: string, fieldSlug: string): { slug: string; label: string } {
  const t = title.toLowerCase();
  if (/\b(ai|ml|llm|machine learning|deep learning|nlp|computer vision)\b/.test(t)) {
    return { slug: "ai-engineer", label: "AI & LLM Engineer Roadmap" };
  }
  if (/\b(data analyst|bi analyst|business intelligence|power bi|tableau|analytics)\b/.test(t)) {
    return { slug: "data-bi-analyst", label: "Data & BI Analyst Roadmap" };
  }
  if (/\b(devops|sre|cloud|kubernetes|docker|terraform|platform engineer|linux)\b/.test(t)) {
    return { slug: "devops-engineer", label: "DevOps & Linux Roadmap" };
  }
  if (/\b(cyber|security|soc|pentest|infosec)\b/.test(t)) {
    return { slug: "cyber-security", label: "Cyber Security Roadmap" };
  }
  if (/\b(qa|quality assurance|test engineer|automation|playwright|cypress|sdet)\b/.test(t)) {
    return { slug: "qa-engineer", label: "QA & Test Engineer Roadmap" };
  }
  if (/\b(frontend|front-end|react|vue|angular|next\.?js|ui developer)\b/.test(t)) {
    return { slug: "frontend-developer", label: "Frontend Developer Roadmap" };
  }
  if (/\b(backend|back-end|java|python|node|django|spring|golang|rust|\.net|php|api)\b/.test(t)) {
    return { slug: "backend-developer", label: "Backend Developer Roadmap" };
  }
  if (/\b(fullstack|full-stack|full stack)\b/.test(t)) {
    return { slug: "fullstack-js-developer", label: "Full Stack JS Roadmap" };
  }
  if (/\b(product manager|product owner)\b/.test(t)) {
    return { slug: "product-manager", label: "Product Manager Roadmap" };
  }
  if (/\b(project manager|scrum|agile|pmp)\b/.test(t)) {
    return { slug: "project-manager", label: "Project Manager Roadmap" };
  }
  if (/\b(marketing|seo|growth|social media|content)\b/.test(t)) {
    return { slug: "digital-marketing-specialist", label: "Digital Marketing Roadmap" };
  }
  if (/\b(supply chain|logistics|operations|procurement|warehouse|lean)\b/.test(t)) {
    return { slug: "operations-supply-chain", label: "Operations & Supply Chain Roadmap" };
  }
  if (/\b(accountant|accounting|comptab|audit|tax|payroll)\b/.test(t)) {
    return { slug: "accountant-financial-reporting", label: "Accounting Roadmap" };
  }
  if (/\b(financial|finance|fp&a|valuation|analyst)\b/.test(t)) {
    return { slug: "financial-analyst", label: "Financial Analyst Roadmap" };
  }
  if (/\b(econom|policy|macro)\b/.test(t)) {
    return { slug: "macroeconomics-policy-analyst", label: "Economics & Policy Roadmap" };
  }
  if (fieldSlug.includes("econ") || fieldSlug.includes("fin")) {
    return { slug: "financial-analyst", label: "Financial Analyst Roadmap" };
  }
  if (fieldSlug.includes("account")) {
    return { slug: "accountant-financial-reporting", label: "Accounting Roadmap" };
  }
  if (fieldSlug.includes("manage") || fieldSlug.includes("market")) {
    return { slug: "project-manager", label: "Project Manager Roadmap" };
  }
  return { slug: "fullstack-js-developer", label: "Full Stack Developer Roadmap" };
}

function formatAge(iso: string | null): string | null {
  if (!iso) return null;
  const ms = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(ms) || ms < 0) return null;
  const hours = Math.floor(ms / 3600000);
  if (hours < 24) return hours <= 1 ? "Posted just now" : `Posted ${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `Posted ${days}d ago`;
}

function hasValidExternalUrl(url: string | null): url is string {
  return Boolean(url && /^https?:\/\//i.test(url.trim()));
}

export function OpportunityDetailView({
  opportunity,
}: {
  opportunity: OpportunityDetailData;
}) {
  const { data: session, refetch: refetchSession } = useSession();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<"save" | "apply" | null>(null);

  const validExternal = hasValidExternalUrl(opportunity.externalUrl);
  const ageLabel = formatAge(opportunity.publishedAtIso);
  const coverImage = getJobCoverImage(opportunity.fieldSlug, opportunity.id, opportunity.title, 0);
  const matchedRoadmap = getMatchingRoleRoadmap(opportunity.title, opportunity.fieldSlug);

  async function doSave() {
    setSaving(true);
    try {
      await apiFetch("/api/student/saved", {
        method: "POST",
        body: JSON.stringify({ internshipId: opportunity.id }),
      });
      setSaved((s) => !s);
      setFeedback(!saved ? "Saved to your bookmarks." : "Removed from saved jobs.");
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        setPendingAction("save");
        setAuthOpen(true);
      } else {
        setFeedback("Could not update bookmark. Try again.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function doInternalApply() {
    setApplying(true);
    try {
      await apiFetch(`/api/internships/${opportunity.id}/apply`, {
        method: "POST",
        body: JSON.stringify({}),
      });
      setApplied(true);
      setFeedback("Application submitted on Skill Bridge!");
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        setPendingAction("apply");
        setAuthOpen(true);
      } else if (err instanceof ApiClientError && err.status === 409) {
        setApplied(true);
        setFeedback("You already applied to this opportunity.");
      } else {
        setFeedback("Application could not be submitted right now. Try again.");
      }
    } finally {
      setApplying(false);
    }
  }

  function handleApplyClick() {
    if (validExternal) {
      // Track external application quietly when signed in
      if (session?.user) {
        void apiFetch("/api/student/applications/track", {
          method: "POST",
          body: JSON.stringify({
            internshipId: opportunity.id,
            status: "applied",
          }),
        }).catch(() => {});
      }
      window.open(opportunity.externalUrl!.trim(), "_blank", "noopener,noreferrer");
      setApplied(true);
      setFeedback("Opened official application page.");
      return;
    }
    void doInternalApply();
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Back navigation */}
      <Link
        href="/jobs"
        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#111315]/70 transition-colors hover:text-[#0F766E]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Jobs
      </Link>

      {/* Hero Cover Card */}
      <header className="relative overflow-hidden rounded-2xl border border-[#111315]/15 bg-[#111315] text-white shadow-xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={coverImage}
          alt={opportunity.title}
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111315] via-[#111315]/75 to-[#111315]/45" />

        <div className="relative flex flex-col gap-6 p-6 sm:p-10 md:flex-row md:items-end md:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#0F766E] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                {formatCategory(opportunity.category)}
              </span>
              <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white/90">
                {opportunity.fieldName}
              </span>
              {ageLabel && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[10px] font-medium text-white/85">
                  <Clock className="h-3 w-3 text-[#5EEAD4]" />
                  {ageLabel}
                </span>
              )}
            </div>

            <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              {opportunity.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/85">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Building2 className="h-4 w-4 text-[#5EEAD4]" />
                {opportunity.companyName}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#5EEAD4]" />
                {opportunity.city} · {opportunity.workMode}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Briefcase className="h-4 w-4 text-[#5EEAD4]" />
                {opportunity.durationMonths} months
                {opportunity.isPaid && opportunity.stipendTnd
                  ? ` · ${opportunity.stipendTnd} TND`
                  : opportunity.isPaid
                    ? " · Paid"
                    : ""}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => void doSave()}
            className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-sm transition hover:border-[#5EEAD4] hover:bg-[#0F766E]"
          >
            {saved ? (
              <>
                <BookmarkCheck className="h-4 w-4 text-[#5EEAD4]" /> Saved
              </>
            ) : (
              <>
                <Bookmark className="h-4 w-4" /> Save
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Content + Sticky Apply Column */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left: Description & Skills */}
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-[#111315]/12 bg-white p-6 sm:p-8">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold uppercase tracking-tight text-[#111315]">
              About This Role
            </h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#111315]/80">
              {opportunity.description}
            </p>
          </section>

          {opportunity.skills.length > 0 && (
            <section className="rounded-2xl border border-[#111315]/12 bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#0F766E]" />
                <h2 className="font-[family-name:var(--font-display)] text-xl font-bold uppercase tracking-tight text-[#111315]">
                  Key Skills & Roadmaps
                </h2>
              </div>
              <p className="mt-1 text-xs text-[#111315]/60">
                Click any skill to open its matching Skill Bridge learning roadmap.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {opportunity.skills.map((skill) => (
                  <Link
                    key={skill}
                    href={getRoadmapHrefForSkill(skill)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#0F766E]/30 bg-[#0F766E]/8 px-3.5 py-1.5 text-xs font-bold text-[#0F766E] transition hover:bg-[#0F766E] hover:text-white"
                  >
                    <span>{skill}</span>
                    <span>→</span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right: Sticky Apply Card */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="space-y-4 rounded-2xl border border-[#111315]/15 bg-white p-6 shadow-sm">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#0F766E]">
                {validExternal
                  ? `Official Listing · ${opportunity.sourceName || "External"}`
                  : "Skill Bridge Partner Offer"}
              </p>
              <h3 className="mt-1 text-lg font-bold text-[#111315]">
                Ready to Apply?
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#111315]/65">
                {validExternal
                  ? "Opens the official employer application page in a new tab."
                  : "Submit your application directly inside Skill Bridge in one click."}
              </p>
            </div>

            <button
              type="button"
              disabled={applying}
              onClick={handleApplyClick}
              className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-[#111315] disabled:opacity-60"
            >
              {applied ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  {validExternal ? "Apply Again" : "Applied"}
                </>
              ) : validExternal ? (
                <>
                  Apply <ExternalLink className="h-4 w-4" />
                </>
              ) : (
                <>
                  {applying ? "Applying..." : "Apply"} <Send className="h-4 w-4" />
                </>
              )}
            </button>

            <Link
              href={`/roadmaps/${matchedRoadmap.slug}`}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#111315]/18 bg-[#F8F7F4] px-4 text-xs font-bold uppercase tracking-wider text-[#111315] transition hover:border-[#0F766E] hover:bg-[#EAF2F0] hover:text-[#0F766E]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#0F766E]" />
              <span className="truncate">{matchedRoadmap.label}</span>
              <span>→</span>
            </Link>

            {feedback && (
              <div className="flex items-start gap-2 rounded-xl border border-[#0F766E]/25 bg-[#0F766E]/8 p-3 text-xs font-medium text-[#0F766E]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{feedback}</span>
              </div>
            )}

            <div className="space-y-2 border-t border-[#111315]/10 pt-4 text-xs text-[#111315]/65">
              <div className="flex justify-between">
                <span>Location</span>
                <span className="font-semibold text-[#111315]">{opportunity.city}</span>
              </div>
              <div className="flex justify-between">
                <span>Work Mode</span>
                <span className="font-semibold capitalize text-[#111315]">
                  {opportunity.workMode}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Duration</span>
                <span className="font-semibold text-[#111315]">
                  {opportunity.durationMonths} months
                </span>
              </div>
              <div className="flex justify-between">
                <span>Source</span>
                <span className="font-semibold text-[#111315]">
                  {opportunity.sourceName || "Skill Bridge"}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <AuthPromptModal
        open={authOpen}
        onClose={() => {
          setAuthOpen(false);
          setPendingAction(null);
        }}
        title={pendingAction === "apply" ? "Sign in to apply" : "Sign in to save"}
        subtitle="Sign in with your email and password or Google to continue."
        onSuccess={async () => {
          await refetchSession();
          if (pendingAction === "save") await doSave();
          if (pendingAction === "apply") await doInternalApply();
          setPendingAction(null);
        }}
      />
    </div>
  );
}
