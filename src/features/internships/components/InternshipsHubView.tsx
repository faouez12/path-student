"use client";

import {
  Bookmark,
  BookmarkCheck,
  Briefcase,
  CheckCircle2,
  Clock,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AuthPromptModal } from "@/components/ui/auth-prompt-modal";
import { TravelCard } from "@/components/ui/card-7";
import {
  type LaunchpadJob,
  PreApplyLaunchpad,
} from "./PreApplyLaunchpad";
import {
  getCardObjectPosition,
  getCardTintClass,
  getFaviconFromUrl,
  getJobCoverImage,
} from "@/features/roadmaps/domain-media";
import { getRoadmapHrefForSkill } from "@/features/roadmaps/skill-links";
import { Link, useRouter } from "@/i18n/navigation";
import { ApiClientError, apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/server/i18n/locale";

export type InternshipsHubCopy = {
  eyebrow: string;
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  allModes: string;
  paidOnly: string;
  matchLabel: string;
  minReadinessTemplate: string;
  applyBtn: string;
  appliedTag: string;
  applying: string;
  readinessLockedTemplate: string;
  upgradeNeeded: string;
  signInPrompt: string;
  applicationsHeading: string;
  noApplications: string;
  emptyOffers: string;
  paidLabelTemplate: string;
  unpaidLabel: string;
  durationMonthsTemplate: string;
};

type InternshipOffer = {
  id: string;
  category?: string;
  externalUrl?: string | null;
  title: string;
  description: string;
  city: string;
  workMode: "onsite" | "hybrid" | "remote";
  durationMonths: number;
  isPaid: boolean;
  stipendTnd: number | null;
  sourceName?: string;
  publishedAt?: string;
  field: { slug: string; name: string };
  company: { name: string; slug: string; isVerifiedPartner: boolean };
  matchScorePct: number | null;
  matchingSkills?: string[];
  missingSkills?: string[];
  alreadyApplied: boolean;
};

type RecommendationRow = {
  id: string;
  overallScore: number;
  matchingSkills: string[];
  missingSkills: string[];
  reasons: string[];
  concerns: string[];
  opportunity: {
    id: string;
    title: string;
    companyName: string;
    city: string;
    workMode: "onsite" | "hybrid" | "remote";
    category: string;
    externalUrl: string | null;
  };
};

type SavedRow = {
  id: string;
  savedAt: string;
  title: string;
  description: string;
  city: string;
  workMode: "onsite" | "hybrid" | "remote";
  category: string;
  externalUrl: string | null;
  companyName: string;
  isVerifiedPartner: boolean;
  field: { slug: string; name: string };
};

type ApplicationRow = {
  id: string;
  stage: string;
  matchScorePct: number;
  appliedAt: string;
  internshipId: string;
  internshipTitle: string;
  city: string;
  workMode: "onsite" | "hybrid" | "remote";
  companyName: string;
};

type ViewTab = "all" | "matches" | "saved" | "applied";
type DomainFilter = "all" | "it" | "management" | "economics";
type LocationFilter = "any" | "tunisia" | "international";
type WorkModeFilter = "any" | "remote" | "hybrid" | "onsite";
type CategoryFilter =
  | "any"
  | "employment"
  | "pfe"
  | "internship"
  | "freelance"
  | "graduate"
  | "apprenticeship";
type DateFilter = "any" | "1" | "7" | "30";
type SortOption = "match" | "newest" | "salary" | "company" | "tunisia";

function cleanCityName(raw: string): string {
  return (raw || "Remote").split("•")[0]?.trim() || "Remote";
}

function isTunisiaListing(city: string): boolean {
  const lower = city.toLowerCase();
  return lower.includes("tunisi") || lower.includes("tunis") || city.includes("تونس");
}

const IT_JOB_TITLE_RE =
  /\b(software|developer|engineer|engineering|java|python|javascript|typescript|react|angular|vue|node\.?js|frontend|front-end|backend|back-end|fullstack|full-stack|devops|sre|cloud|aws|azure|gcp|kubernetes|docker|cybersecurity|security|infosec|network|sysadmin|linux|mobile|ios|android|flutter|kotlin|swift|golang|rust|c\+\+|c#|\.net|php|laravel|symfony|django|rails|ruby|scala|spark|kafka|ml|ai|artificial intelligence|machine learning|deep learning|llm|nlp|computer vision|data engineer|data scientist|database|dba|sql|postgres|qa|tester|test automation|sdet|architect|développeur|ingénieur|informatique)\b/i;

const ECON_JOB_TITLE_RE =
  /\b(economist|econom\w*|finance|financial|financ\w*|accounting|accountant|comptab\w*|auditor|audit|tax|fiscalit\w*|actuar\w*|treasury|credit analyst|risk analyst|investment|portfolio|trader|banking|fp&a|controller|payroll)\b/i;

const MGMT_JOB_TITLE_RE =
  /\b(marketing|product manager|project manager|program manager|operations|supply chain|logistics|hr\b|human resources|recruiter|talent|sales|business development|crm|customer success|account executive|account manager|brand|growth|seo|communications|consultant|strategy|odoo|sap)\b/i;

function normalizeDomain(fieldSlug: string, title = ""): Exclude<DomainFilter, "all"> {
  if (title) {
    if (IT_JOB_TITLE_RE.test(title)) return "it";
    if (ECON_JOB_TITLE_RE.test(title)) return "economics";
    if (MGMT_JOB_TITLE_RE.test(title)) return "management";
  }
  const s = fieldSlug.toLowerCase();
  if (s.includes("econ") || s.includes("fin") || s.includes("account")) return "economics";
  if (s.includes("manage") || s.includes("market") || s.includes("ops")) return "management";
  return "it";
}

function categoryBadge(category?: string): string {
  switch (category) {
    case "pfe":
      return "PFE";
    case "internship":
      return "Stage";
    case "graduate":
      return "Graduate";
    case "apprenticeship":
      return "Apprentice";
    case "freelance":
      return "Freelance";
    default:
      return "Full-Time";
  }
}

function stageBadge(stage: string): string {
  switch (stage) {
    case "shortlisted":
      return "Shortlisted";
    case "interview":
      return "Interview";
    case "offer":
      return "Offer";
    case "rejected":
      return "Closed";
    default:
      return "Applied";
  }
}

function formatAge(iso?: string): string | null {
  if (!iso) return null;
  const diffMs = Date.now() - new Date(iso).getTime();
  const days = Math.max(0, Math.floor(diffMs / 86_400_000));
  if (days === 0) return "Today";
  if (days === 1) return "1d ago";
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

function ageInDays(iso?: string): number {
  if (!iso) return 999;
  return Math.max(0, (Date.now() - new Date(iso).getTime()) / 86_400_000);
}

function JobLogoBadge({ url, name }: { url?: string | null; name: string }) {
  const [failed, setFailed] = useState(false);
  const favicon = getFaviconFromUrl(url);
  if (!favicon || failed) {
    return <Briefcase className="h-5 w-5 text-white/90" aria-hidden="true" />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={favicon}
      alt={name}
      onError={() => setFailed(true)}
      className="h-6 w-6 rounded-sm object-contain"
    />
  );
}

/**
 * Jobs Hub with full Senior UX filtering & sorting:
 * - Row 1: Personal View tabs (All Jobs · AI Matches · Saved · Applied)
 * - Row 2: 3-Domain split pills with live counts (All · IT · Management · Economics)
 * - Combinable filters: Location, Work Mode, Job Type, Date Posted + More Filters popover
 * - 5 Sort options: Best Match, Newest, Highest Paid, Company A–Z, Tunisia First
 * - Removable active filter chips + role-matched diverse TravelCard photography
 */
const DESKTOP_PAGE_SIZE = 12;
const MOBILE_PAGE_SIZE = 4;

export function InternshipsHubView({
  locale,
}: {
  locale: SupportedLocale;
  copy: InternshipsHubCopy;
}) {
  const { data: session } = useSession();
  const hasUser = Boolean(session?.user);

  const [offers, setOffers] = useState<InternshipOffer[]>([]);
  const [recommendations, setRecommendations] = useState<RecommendationRow[]>([]);
  const [savedRows, setSavedRows] = useState<SavedRow[]>([]);
  const router = useRouter();
  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [refreshingMatches, setRefreshingMatches] = useState(false);
  const [launchpadJob, setLaunchpadJob] = useState<LaunchpadJob | null>(null);
  const [studentMeta, setStudentMeta] = useState<{
    publicSlug: string | null;
    sivpEligible: boolean;
    governorate: string | null;
  }>({ publicSlug: null, sivpEligible: false, governorate: null });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingSaveId, setPendingSaveId] = useState<string | null>(null);

  // Separate personal view tabs from job discovery filters
  const [activeView, setActiveView] = useState<ViewTab>("all");
  const [domainFilter, setDomainFilter] = useState<DomainFilter>("all");
  const [query, setQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState<LocationFilter>("any");
  const [workModeFilter, setWorkModeFilter] = useState<WorkModeFilter>("any");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("any");
  const [dateFilter, setDateFilter] = useState<DateFilter>("any");
  const [paidOnly, setPaidOnly] = useState(false);
  const [partnerOnly, setPartnerOnly] = useState(false);
  const [minMatchPct, setMinMatchPct] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(DESKTOP_PAGE_SIZE);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [sortOption, setSortOption] = useState<SortOption>("match");

  const [loading, setLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const syncPageSize = () => {
      setPageSize(mq.matches ? MOBILE_PAGE_SIZE : DESKTOP_PAGE_SIZE);
    };
    syncPageSize();
    mq.addEventListener("change", syncPageSize);
    return () => mq.removeEventListener("change", syncPageSize);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({ locale });
    if (query.trim()) params.set("q", query.trim());

    Promise.all([
      apiFetch<{ internships: InternshipOffer[] }>(
        `/api/internships?${params.toString()}`
      ),
      hasUser
        ? apiFetch<{ recommendations: RecommendationRow[] }>(
            `/api/student/recommendations`
          ).catch(() => ({ recommendations: [] }))
        : Promise.resolve({ recommendations: [] }),
      hasUser
        ? apiFetch<{ saved: SavedRow[] }>(
            `/api/student/saved?locale=${locale}`
          ).catch(() => ({ saved: [] }))
        : Promise.resolve({ saved: [] }),
      hasUser
        ? apiFetch<{ applications: ApplicationRow[] }>(
            `/api/student/applications`
          ).catch(() => ({ applications: [] }))
        : Promise.resolve({ applications: [] }),
      hasUser
        ? apiFetch<{
            student: {
              publicSlug?: string | null;
              sivpEligible?: boolean;
              governorate?: string | null;
            };
          }>(`/api/student/portfolio?locale=${locale}`).catch(() => null)
        : Promise.resolve(null),
    ])
      .then(([offersRes, recsRes, savedRes, appsRes, portfolioRes]) => {
        if (cancelled) return;
        setOffers(offersRes.internships);
        setRecommendations(recsRes.recommendations ?? []);
        setSavedRows(savedRes.saved ?? []);
        setApplications(appsRes.applications ?? []);
        if (portfolioRes?.student) {
          setStudentMeta({
            publicSlug: portfolioRes.student.publicSlug ?? null,
            sivpEligible: Boolean(portfolioRes.student.sivpEligible),
            governorate: portfolioRes.student.governorate ?? null,
          });
        }
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [hasUser, locale, query, refreshTick]);

  const savedIdSet = useMemo(
    () => new Set(savedRows.map((s) => s.id)),
    [savedRows]
  );

  // Live counts per domain across current search results
  const domainCounts = useMemo(() => {
    const counts = { all: offers.length, it: 0, management: 0, economics: 0 };
    for (const o of offers) {
      counts[normalizeDomain(o.field.slug, o.title)] += 1;
    }
    return counts;
  }, [offers]);

  // Combinable filtering + 5-option sorting
  const filteredRecommendations = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = recommendations.filter((rec) => {
      const opp = rec.opportunity;
      if (minMatchPct > 0 && rec.overallScore < minMatchPct) return false;
      if (categoryFilter !== "any" && opp.category !== categoryFilter) return false;
      if (workModeFilter !== "any" && opp.workMode !== workModeFilter) return false;
      if (locationFilter !== "any") {
        const isTun = isTunisiaListing(opp.city);
        if (locationFilter === "tunisia" && !isTun) return false;
        if (locationFilter === "international" && isTun) return false;
      }
      if (q) {
        const hay = `${opp.title} ${opp.companyName} ${opp.city} ${rec.matchingSkills.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortOption === "company") {
      return [...list].sort((a, b) => a.opportunity.companyName.localeCompare(b.opportunity.companyName));
    }
    if (sortOption === "tunisia") {
      return [...list].sort(
        (a, b) =>
          Number(isTunisiaListing(b.opportunity.city)) - Number(isTunisiaListing(a.opportunity.city)) ||
          b.overallScore - a.overallScore
      );
    }
    return [...list].sort((a, b) => b.overallScore - a.overallScore);
  }, [categoryFilter, locationFilter, minMatchPct, query, recommendations, sortOption, workModeFilter]);

  async function removeAppliedReminder(appId: string) {
    setApplications((prev) => prev.filter((a) => a.id !== appId));
    try {
      await apiFetch(`/api/student/applications/track?id=${encodeURIComponent(appId)}`, {
        method: "DELETE",
      });
    } catch {
      setRefreshTick((t) => t + 1);
    }
  }

  const filteredOffers = useMemo(() => {
    const result = offers.filter((offer) => {
      if (domainFilter !== "all" && normalizeDomain(offer.field.slug, offer.title) !== domainFilter) {
        return false;
      }
      const city = cleanCityName(offer.city);
      const isTn = isTunisiaListing(city);
      if (locationFilter === "tunisia" && !isTn) return false;
      if (locationFilter === "international" && isTn) return false;
      if (workModeFilter !== "any" && offer.workMode !== workModeFilter) return false;
      if (categoryFilter !== "any" && (offer.category ?? "employment") !== categoryFilter) {
        return false;
      }
      if (dateFilter !== "any" && ageInDays(offer.publishedAt) > Number(dateFilter)) {
        return false;
      }
      if (paidOnly && !offer.isPaid) return false;
      if (partnerOnly && !offer.company.isVerifiedPartner) return false;
      if (minMatchPct > 0 && (offer.matchScorePct ?? 0) < minMatchPct) return false;
      return true;
    });

    result.sort((a, b) => {
      if (sortOption === "newest") {
        return (
          new Date(b.publishedAt ?? 0).getTime() -
          new Date(a.publishedAt ?? 0).getTime()
        );
      }
      if (sortOption === "salary") {
        const scoreA = (a.isPaid ? 1 : 0) * 100_000 + (a.stipendTnd ?? 0);
        const scoreB = (b.isPaid ? 1 : 0) * 100_000 + (b.stipendTnd ?? 0);
        return scoreB - scoreA;
      }
      if (sortOption === "company") {
        return a.company.name.localeCompare(b.company.name);
      }
      if (sortOption === "tunisia") {
        const aTn = isTunisiaListing(cleanCityName(a.city)) ? 1 : 0;
        const bTn = isTunisiaListing(cleanCityName(b.city)) ? 1 : 0;
        if (aTn !== bTn) return bTn - aTn;
      }
      return (b.matchScorePct ?? 0) - (a.matchScorePct ?? 0);
    });

    return result;
  }, [
    categoryFilter,
    dateFilter,
    domainFilter,
    locationFilter,
    minMatchPct,
    offers,
    paidOnly,
    partnerOnly,
    sortOption,
    workModeFilter,
  ]);

  // Active removable filter chips
  const activeChips = useMemo(() => {
    const chips: Array<{ key: string; label: string; clear: () => void }> = [];
    if (domainFilter !== "all") {
      const names = {
        it: "IT & Software",
        management: "Management",
        economics: "Economics & Finance",
      };
      chips.push({
        key: "domain",
        label: names[domainFilter],
        clear: () => setDomainFilter("all"),
      });
    }
    if (locationFilter !== "any") {
      chips.push({
        key: "location",
        label: locationFilter === "tunisia" ? "Tunisia" : "International",
        clear: () => setLocationFilter("any"),
      });
    }
    if (workModeFilter !== "any") {
      chips.push({
        key: "mode",
        label: workModeFilter.toUpperCase(),
        clear: () => setWorkModeFilter("any"),
      });
    }
    if (categoryFilter !== "any") {
      chips.push({
        key: "cat",
        label: categoryBadge(categoryFilter),
        clear: () => setCategoryFilter("any"),
      });
    }
    if (dateFilter !== "any") {
      chips.push({
        key: "date",
        label: `Last ${dateFilter}d`,
        clear: () => setDateFilter("any"),
      });
    }
    if (paidOnly) {
      chips.push({ key: "paid", label: "Paid Only", clear: () => setPaidOnly(false) });
    }
    if (partnerOnly) {
      chips.push({
        key: "partner",
        label: "Verified Partner",
        clear: () => setPartnerOnly(false),
      });
    }
    if (minMatchPct > 0) {
      chips.push({
        key: "match",
        label: `Match ≥ ${minMatchPct}%`,
        clear: () => setMinMatchPct(0),
      });
    }
    return chips;
  }, [
    categoryFilter,
    dateFilter,
    domainFilter,
    locationFilter,
    minMatchPct,
    paidOnly,
    partnerOnly,
    workModeFilter,
  ]);

  function clearAllFilters() {
    setDomainFilter("all");
    setLocationFilter("any");
    setWorkModeFilter("any");
    setCategoryFilter("any");
    setDateFilter("any");
    setPaidOnly(false);
    setPartnerOnly(false);
    setMinMatchPct(0);
    setQuery("");
  }

  async function toggleSave(internshipId: string) {
    if (!hasUser) {
      setPendingSaveId(internshipId);
      setAuthModalOpen(true);
      return;
    }
    setSavingId(internshipId);
    const alreadySaved = savedIdSet.has(internshipId);
    try {
      if (alreadySaved) {
        await apiFetch(
          `/api/student/saved?internshipId=${encodeURIComponent(internshipId)}`,
          { method: "DELETE" }
        );
      } else {
        await apiFetch(`/api/student/saved`, {
          method: "POST",
          body: JSON.stringify({ internshipId }),
        });
      }
      setRefreshTick((t) => t + 1);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        setPendingSaveId(internshipId);
        setAuthModalOpen(true);
        return;
      }
      throw err;
    } finally {
      setSavingId(null);
    }
  }

  async function handleRefreshMatches() {
    if (!hasUser) {
      setAuthModalOpen(true);
      return;
    }
    setRefreshingMatches(true);
    try {
      await apiFetch("/api/student/recommendations/refresh", { method: "POST" });
      setRefreshTick((t) => t + 1);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        setAuthModalOpen(true);
        return;
      }
    } finally {
      setRefreshingMatches(false);
    }
  }

  const viewTabs: Array<{ id: ViewTab; label: string; count: number }> = [
    { id: "all", label: "All Jobs", count: offers.length },
    { id: "matches", label: "AI Matches", count: recommendations.length },
    { id: "saved", label: "Saved", count: savedRows.length },
    { id: "applied", label: "Applied", count: applications.length },
  ];

  const domainPills: Array<{ id: DomainFilter; label: string; count: number }> = [
    { id: "all", label: "All Domains", count: domainCounts.all },
    { id: "it", label: "IT & Software", count: domainCounts.it },
    { id: "management", label: "Management", count: domainCounts.management },
    { id: "economics", label: "Economics & Finance", count: domainCounts.economics },
  ];

  const moreActiveCount =
    (paidOnly ? 1 : 0) + (partnerOnly ? 1 : 0) + (minMatchPct > 0 ? 1 : 0);

  return (
    <div className="space-y-6">
      <header className="border-b border-[#111315]/15 pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0F766E]">
          LIVE OPPORTUNITIES · TUNISIA & REMOTE
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-[0.95] tracking-[-0.02em] text-[#111315] sm:text-5xl">
              Jobs
            </h1>
            <p className="mt-2 max-w-3xl text-sm text-[#111315]/75">
              Filter freely by domain, location, work mode, job type, and date posted — hover any card to inspect fit score and apply directly.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {hasUser && (
              <button
                type="button"
                disabled={refreshingMatches}
                onClick={handleRefreshMatches}
                className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#111315]/20 bg-[#FFFFFF] px-4 text-xs font-bold uppercase tracking-wider text-[#111315] hover:border-[#0F766E] disabled:opacity-60"
              >
                <RefreshCw
                  className={cn(
                    "h-3.5 w-3.5 text-[#0F766E]",
                    refreshingMatches && "animate-spin"
                  )}
                />
                <span>Refresh Matches</span>
              </button>
            )}
            <Link
              href="/portfolio"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#111315] px-4 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Boost Match Score</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Row 1: Personal Workspace View Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#111315]/10 pb-4">
        {viewTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveView(tab.id)}
            className={cn(
              "cursor-pointer rounded-lg border px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors",
              activeView === tab.id
                ? "border-[#111315] bg-[#111315] text-[#F8F7F4]"
                : "border-[#111315]/15 bg-[#FFFFFF] text-[#111315] hover:border-[#0F766E]"
            )}
          >
            {tab.label}{" "}
            <span className="ms-1 font-mono opacity-70">{tab.count}</span>
          </button>
        ))}
      </div>

      {/* Row 2 + Multi-Filter Bar (All Jobs & AI Matches views) */}
      {(activeView === "all" || activeView === "matches") && (
        <section className="space-y-4 rounded-xl border border-[#111315]/15 bg-[#FFFFFF] p-4">
          {/* Mobile Compact Top Row: Search + Filters Toggle */}
          <div className="flex items-center gap-2 sm:hidden">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#111315]/45"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search jobs..."
                className="w-full rounded-lg border border-[#111315]/20 bg-white py-2.5 ps-10 pe-3 text-sm text-[#111315] outline-none focus:border-[#0F766E]"
              />
            </div>
            <button
              type="button"
              aria-expanded={mobileFiltersOpen}
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className={cn(
                "inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 text-xs font-bold uppercase tracking-wider transition-colors",
                mobileFiltersOpen || activeChips.length > 0
                  ? "border-[#0F766E] bg-[#0F766E] text-white"
                  : "border-[#111315]/20 bg-[#F8F7F4] text-[#111315]"
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Filters</span>
              {activeChips.length > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 font-mono text-[10px] font-bold text-[#0F766E]">
                  {activeChips.length}
                </span>
              )}
            </button>
          </div>

          {/* Collapsible Mobile Filter Panel */}
          {mobileFiltersOpen && (
            <div className="space-y-4 rounded-lg border border-[#111315]/10 bg-[#F8F7F4] p-3.5 sm:hidden">
              <div className="space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#111315]/60">
                  Domain
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {domainPills.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDomainFilter(d.id)}
                      className={cn(
                        "cursor-pointer rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-colors",
                        domainFilter === d.id
                          ? "border-[#0F766E] bg-[#0F766E] text-white"
                          : "border-[#111315]/20 bg-white text-[#111315]"
                      )}
                    >
                      {d.label}{" "}
                      <span className="ms-0.5 font-mono opacity-80">{d.count}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <select
                  aria-label="Sort jobs"
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value as SortOption)}
                  className="col-span-2 rounded-lg border border-[#111315]/15 bg-white px-3 py-2.5 text-xs font-bold uppercase tracking-wider text-[#111315] outline-none focus:border-[#0F766E]"
                >
                  <option value="match">Sort: Best Match</option>
                  <option value="newest">Sort: Newest First</option>
                  <option value="salary">Sort: Highest Paid</option>
                  <option value="tunisia">Sort: Tunisia First</option>
                  <option value="company">Sort: Company A–Z</option>
                </select>

                <select
                  aria-label="Location filter"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value as LocationFilter)}
                  className="rounded-lg border border-[#111315]/15 bg-white px-2.5 py-2.5 text-xs font-semibold text-[#111315] outline-none focus:border-[#0F766E]"
                >
                  <option value="any">Location: Any</option>
                  <option value="tunisia">Tunisia</option>
                  <option value="international">International</option>
                </select>

                <select
                  aria-label="Work mode filter"
                  value={workModeFilter}
                  onChange={(e) => setWorkModeFilter(e.target.value as WorkModeFilter)}
                  className="rounded-lg border border-[#111315]/15 bg-white px-2.5 py-2.5 text-xs font-semibold text-[#111315] outline-none focus:border-[#0F766E]"
                >
                  <option value="any">Mode: Any</option>
                  <option value="remote">Remote</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="onsite">On-site</option>
                </select>

                <select
                  aria-label="Job type filter"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as CategoryFilter)}
                  className="rounded-lg border border-[#111315]/15 bg-white px-2.5 py-2.5 text-xs font-semibold text-[#111315] outline-none focus:border-[#0F766E]"
                >
                  <option value="any">Type: Any</option>
                  <option value="employment">Full-Time</option>
                  <option value="pfe">PFE</option>
                  <option value="internship">Internship</option>
                  <option value="freelance">Freelance</option>
                  <option value="graduate">Graduate</option>
                  <option value="apprenticeship">Apprenticeship</option>
                </select>

                <select
                  aria-label="Date posted filter"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value as DateFilter)}
                  className="rounded-lg border border-[#111315]/15 bg-white px-2.5 py-2.5 text-xs font-semibold text-[#111315] outline-none focus:border-[#0F766E]"
                >
                  <option value="any">Posted: Any</option>
                  <option value="1">Last 24h</option>
                  <option value="7">Last 7 days</option>
                  <option value="30">Last 30 days</option>
                </select>
              </div>

              <div className="space-y-3 border-t border-[#111315]/10 pt-3">
                <div className="flex flex-wrap gap-x-5 gap-y-2">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#111315]">
                    <input
                      type="checkbox"
                      checked={paidOnly}
                      onChange={(e) => setPaidOnly(e.target.checked)}
                      className="h-4 w-4 accent-[#0F766E]"
                    />
                    <span>Paid roles only</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#111315]">
                    <input
                      type="checkbox"
                      checked={partnerOnly}
                      onChange={(e) => setPartnerOnly(e.target.checked)}
                      className="h-4 w-4 accent-[#0F766E]"
                    />
                    <span>Verified partner only</span>
                  </label>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#111315]">
                    <span>Min Match %</span>
                    <span className="font-mono text-[#0F766E]">
                      {minMatchPct === 0 ? "Any" : `≥${minMatchPct}%`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={90}
                    step={10}
                    value={minMatchPct}
                    onChange={(e) => setMinMatchPct(Number(e.target.value))}
                    className="w-full accent-[#0F766E]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 border-t border-[#111315]/10 pt-3">
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="cursor-pointer rounded-lg border border-[#111315]/20 bg-white px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#111315]"
                >
                  Clear all
                </button>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="flex-1 cursor-pointer rounded-lg bg-[#111315] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4]"
                >
                  Show{" "}
                  {activeView === "matches"
                    ? `${filteredRecommendations.length} match${filteredRecommendations.length === 1 ? "" : "es"}`
                    : `${filteredOffers.length} job${filteredOffers.length === 1 ? "" : "s"}`}
                </button>
              </div>
            </div>
          )}

          {/* Desktop 3-Domain Split Pills */}
          <div className="hidden flex-wrap gap-2 sm:flex">
            {domainPills.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDomainFilter(d.id)}
                className={cn(
                  "cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors",
                  domainFilter === d.id
                    ? "border-[#0F766E] bg-[#0F766E] text-white"
                    : "border-[#111315]/20 bg-[#F8F7F4] text-[#111315] hover:border-[#0F766E]"
                )}
              >
                {d.label}{" "}
                <span className="ms-1 font-mono opacity-80">{d.count}</span>
              </button>
            ))}
          </div>

          {/* Desktop Search + Sort */}
          <div className="hidden flex-col gap-3 sm:flex sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#111315]/45"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search jobs (React, Python, Finance, Marketing, PFE...)"
                className="w-full rounded-lg border border-[#111315]/20 bg-white py-2.5 ps-10 pe-4 text-sm text-[#111315] outline-none focus:border-[#0F766E]"
              />
            </div>
            <select
              aria-label="Sort jobs"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as SortOption)}
              className="rounded-lg border border-[#111315]/20 bg-white px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#111315] outline-none focus:border-[#0F766E]"
            >
              <option value="match">Sort: Best Match</option>
              <option value="newest">Sort: Newest First</option>
              <option value="salary">Sort: Highest Paid</option>
              <option value="tunisia">Sort: Tunisia First</option>
              <option value="company">Sort: Company A–Z</option>
            </select>
          </div>

          {/* Desktop Combinable Multi-Filter Controls */}
          <div className="hidden gap-2.5 sm:grid sm:grid-cols-2 lg:grid-cols-5">
            <select
              aria-label="Location filter"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value as LocationFilter)}
              className="rounded-lg border border-[#111315]/15 bg-[#F8F7F4] px-3 py-2 text-xs font-semibold text-[#111315] outline-none focus:border-[#0F766E]"
            >
              <option value="any">Location: Anywhere</option>
              <option value="tunisia">Location: Tunisia</option>
              <option value="international">Location: International</option>
            </select>

            <select
              aria-label="Work mode filter"
              value={workModeFilter}
              onChange={(e) => setWorkModeFilter(e.target.value as WorkModeFilter)}
              className="rounded-lg border border-[#111315]/15 bg-[#F8F7F4] px-3 py-2 text-xs font-semibold text-[#111315] outline-none focus:border-[#0F766E]"
            >
              <option value="any">Mode: Any</option>
              <option value="remote">Mode: Remote</option>
              <option value="hybrid">Mode: Hybrid</option>
              <option value="onsite">Mode: On-site</option>
            </select>

            <select
              aria-label="Job type filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as CategoryFilter)}
              className="rounded-lg border border-[#111315]/15 bg-[#F8F7F4] px-3 py-2 text-xs font-semibold text-[#111315] outline-none focus:border-[#0F766E]"
            >
              <option value="any">Type: Any</option>
              <option value="employment">Full-Time</option>
              <option value="pfe">PFE</option>
              <option value="internship">Stage / Internship</option>
              <option value="freelance">Freelance</option>
              <option value="graduate">Graduate</option>
              <option value="apprenticeship">Apprenticeship</option>
            </select>

            <select
              aria-label="Date posted filter"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value as DateFilter)}
              className="rounded-lg border border-[#111315]/15 bg-[#F8F7F4] px-3 py-2 text-xs font-semibold text-[#111315] outline-none focus:border-[#0F766E]"
            >
              <option value="any">Posted: Any time</option>
              <option value="1">Posted: Last 24h</option>
              <option value="7">Posted: Last 7 days</option>
              <option value="30">Posted: Last 30 days</option>
            </select>

            <button
              type="button"
              onClick={() => setShowMoreFilters((v) => !v)}
              className={cn(
                "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors",
                showMoreFilters || moreActiveCount > 0
                  ? "border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E]"
                  : "border-[#111315]/15 bg-[#F8F7F4] text-[#111315] hover:border-[#0F766E]"
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>
                More Filters{moreActiveCount > 0 ? ` (${moreActiveCount})` : ""}
              </span>
            </button>
          </div>

          {/* Desktop Expandable More Filters Panel */}
          {showMoreFilters && (
            <div className="hidden gap-4 rounded-lg border border-[#111315]/10 bg-[#F8F7F4] p-4 sm:grid sm:grid-cols-3">
              <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-[#111315]">
                <input
                  type="checkbox"
                  checked={paidOnly}
                  onChange={(e) => setPaidOnly(e.target.checked)}
                  className="h-4 w-4 accent-[#0F766E]"
                />
                <span>Paid roles only</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-[#111315]">
                <input
                  type="checkbox"
                  checked={partnerOnly}
                  onChange={(e) => setPartnerOnly(e.target.checked)}
                  className="h-4 w-4 accent-[#0F766E]"
                />
                <span>Verified partner only</span>
              </label>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#111315]">
                  <span>Min Match %</span>
                  <span className="font-mono text-[#0F766E]">
                    {minMatchPct === 0 ? "Any" : `≥${minMatchPct}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={90}
                  step={10}
                  value={minMatchPct}
                  onChange={(e) => setMinMatchPct(Number(e.target.value))}
                  className="w-full accent-[#0F766E]"
                />
              </div>
            </div>
          )}

          {/* Live Count + Removable Active Filter Chips */}
          <div className="flex flex-wrap items-center gap-2 border-t border-[#111315]/10 pt-3">
            <span className="me-1 font-mono text-xs font-bold text-[#111315]">
              {activeView === "matches"
                ? `${filteredRecommendations.length} match${filteredRecommendations.length === 1 ? "" : "es"} found`
                : `${filteredOffers.length} job${filteredOffers.length === 1 ? "" : "s"} found`}
            </span>
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.clear}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#111315] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E]"
              >
                <span>{chip.label}</span>
                <X className="h-3 w-3" />
              </button>
            ))}
            {(activeChips.length > 0 || query.trim()) && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="ms-auto cursor-pointer text-xs font-bold uppercase tracking-wider text-[#0F766E] hover:underline"
              >
                Clear all
              </button>
            )}
          </div>
        </section>
      )}

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-[380px] animate-pulse rounded-xl border border-[#111315]/10 bg-[#FFFFFF]"
            />
          ))}
        </div>
      ) : activeView === "matches" ? (
        recommendations.length === 0 ? (
          <div className="rounded-xl border border-[#111315]/15 bg-[#FFFFFF] p-10 text-center">
            <Sparkles className="mx-auto h-7 w-7 text-[#0F766E]" />
            <p className="mt-3 text-sm font-semibold text-[#111315]">
              {hasUser
                ? "No personalized AI matches yet — complete your profile in Portfolio to unlock ranked matches."
                : "Sign in to see your personalized 6-factor AI job matches."}
            </p>
            <Link
              href={hasUser ? "/portfolio" : "/login"}
              className="mt-4 inline-flex min-h-10 items-center rounded-md bg-[#111315] px-5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E]"
            >
              {hasUser ? "Complete Profile" : "Sign In"}
            </Link>
          </div>
        ) : filteredRecommendations.length === 0 ? (
          <div className="rounded-xl border border-[#111315]/15 bg-[#FFFFFF] p-10 text-center">
            <p className="text-sm text-[#111315]/70">
              No AI matches fit your current filters. Try loosening one filter or clearing all.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-4 inline-flex min-h-9 cursor-pointer items-center rounded-md bg-[#111315] px-4 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E]"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredRecommendations.map((rec, idx) => {
              const opp = rec.opportunity;
              const city = cleanCityName(opp.city);
              const isSaved = savedIdSet.has(opp.id);
              return (
                <TravelCard
                  key={rec.id}
                  imageUrl={getJobCoverImage("", opp.id, opp.title, idx)}
                  imageAlt={opp.title}
                  tintClassName={getCardTintClass(opp.category, opp.workMode)}
                  imagePositionClassName={getCardObjectPosition(idx)}
                  badge={categoryBadge(opp.category)}
                  logo={<JobLogoBadge url={opp.externalUrl} name={opp.companyName} />}
                  topRight={
                    <button
                      type="button"
                      disabled={savingId === opp.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        void toggleSave(opp.id);
                      }}
                      aria-label={isSaved ? "Remove saved job" : "Save job"}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/40 text-white backdrop-blur-sm hover:border-[#14B8A6] hover:bg-[#0F766E]"
                    >
                      {isSaved ? (
                        <BookmarkCheck className="h-4 w-4" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </button>
                  }
                  title={opp.title}
                  location={`${opp.companyName} · ${city} · ${categoryBadge(opp.category)}`}
                  overview={rec.reasons[0] || `Strong fit for ${opp.title}.`}
                  secondarySlot={
                    rec.matchingSkills.length > 0 || rec.missingSkills.length > 0 ? (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {rec.matchingSkills.slice(0, 2).map((s) => (
                          <span
                            key={s}
                            className="inline-flex items-center gap-1 rounded-full bg-[#0F766E]/80 px-2 py-0.5 text-[10px] font-bold text-white"
                          >
                            <CheckCircle2 className="h-2.5 w-2.5" />
                            {s}
                          </span>
                        ))}
                        {rec.missingSkills.slice(0, 2).map((s) => (
                          <Link
                            key={s}
                            href={getRoadmapHrefForSkill(s)}
                            onClick={(e) => e.stopPropagation()}
                            className="rounded-full border border-white/40 bg-black/50 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-[#0F766E]"
                          >
                            Learn: {s} →
                          </Link>
                        ))}
                      </div>
                    ) : null
                  }
                  price={undefined}
                  pricePeriod={opp.workMode}
                  actionLabel="Apply"
                  className="cursor-pointer"
                  onClick={() => router.push(`/internships/${opp.id}`)}
                  onBookNow={() => router.push(`/internships/${opp.id}`)}
                />
              );
            })}
          </div>
        )
      ) : activeView === "saved" ? (
        !hasUser ? (
          <div className="rounded-xl border border-[#111315]/15 bg-[#FFFFFF] p-10 text-center">
            <Bookmark className="mx-auto h-7 w-7 text-[#0F766E]" />
            <p className="mt-3 text-sm font-semibold text-[#111315]">
              Sign in to bookmark and keep track of your favorite opportunities.
            </p>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="mt-4 inline-flex min-h-10 cursor-pointer items-center rounded-md bg-[#111315] px-5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E]"
            >
              Sign In
            </button>
          </div>
        ) : savedRows.length === 0 ? (
          <div className="rounded-xl border border-[#111315]/15 bg-[#FFFFFF] p-10 text-center text-sm text-[#111315]/70">
            No saved jobs yet. Click the bookmark icon on any card to keep it here.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {savedRows.map((item, idx) => {
              const city = cleanCityName(item.city);
              return (
                <TravelCard
                  key={item.id}
                  imageUrl={getJobCoverImage(item.field.slug, item.id, item.title, idx)}
                  imageAlt={item.title}
                  tintClassName={getCardTintClass(item.category, item.workMode)}
                  imagePositionClassName={getCardObjectPosition(idx)}
                  badge={categoryBadge(item.category)}
                  logo={<JobLogoBadge url={item.externalUrl} name={item.companyName} />}
                  topRight={
                    <button
                      type="button"
                      disabled={savingId === item.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        void toggleSave(item.id);
                      }}
                      aria-label="Remove saved job"
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#14B8A6] bg-[#0F766E] text-white"
                    >
                      <BookmarkCheck className="h-4 w-4" />
                    </button>
                  }
                  title={item.title}
                  location={`${item.companyName} · ${city}`}
                  overview={item.description}
                  price={item.field.name}
                  pricePeriod="Saved"
                  actionLabel="Prepare & Apply"
                  onBookNow={() =>
                    setLaunchpadJob({
                      id: item.id,
                      title: item.title,
                      companyName: item.companyName,
                      city: item.city,
                      workMode: item.workMode,
                      category: item.category,
                      description: item.description,
                      externalUrl: item.externalUrl,
                      matchScorePct: null,
                      matchingSkills: [],
                      missingSkills: [],
                    })
                  }
                />
              );
            })}
          </div>
        )
      ) : activeView === "applied" ? (
        !hasUser ? (
          <div className="rounded-xl border border-[#111315]/15 bg-[#FFFFFF] p-10 text-center">
            <Clock className="mx-auto h-7 w-7 text-[#0F766E]" />
            <p className="mt-3 text-sm font-semibold text-[#111315]">
              Sign in to track your applications and company interview invitations.
            </p>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="mt-4 inline-flex min-h-10 cursor-pointer items-center rounded-md bg-[#111315] px-5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E]"
            >
              Sign In
            </button>
          </div>
        ) : applications.length === 0 ? (
          <div className="rounded-xl border border-[#111315]/15 bg-[#FFFFFF] p-10 text-center text-sm text-[#111315]/70">
            No tracked applications yet. Click &ldquo;Apply Direct&rdquo; on any job and confirm to add it here automatically!
          </div>
        ) : (
          <div className="space-y-3">
            {applications.map((app) => (
              <div
                key={app.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#111315]/15 bg-[#FFFFFF] p-5"
              >
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-xl font-bold uppercase text-[#111315]">
                    {app.internshipTitle}
                  </h2>
                  <p className="mt-1 text-xs font-semibold text-[#111315]/65">
                    {app.companyName} · {cleanCityName(app.city)} ({app.workMode})
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-[#0F766E] px-3 py-1 font-mono text-[11px] font-bold uppercase text-[#F8F7F4]">
                    {stageBadge(app.stage)}
                  </span>
                  <button
                    type="button"
                    onClick={() => void removeAppliedReminder(app.id)}
                    aria-label={`Remove ${app.internshipTitle} reminder`}
                    title="Remove reminder"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#111315]/15 text-[#111315]/60 transition hover:border-rose-500 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : filteredOffers.length === 0 ? (
        <div className="rounded-xl border border-[#111315]/15 bg-[#FFFFFF] p-10 text-center">
          <p className="text-sm text-[#111315]/70">
            No jobs match your current filters. Try loosening one filter or clearing all.
          </p>
          <button
            type="button"
            onClick={clearAllFilters}
            className="mt-4 inline-flex min-h-9 cursor-pointer items-center rounded-md bg-[#111315] px-4 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E]"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {(() => {
            const totalPages = Math.max(1, Math.ceil(filteredOffers.length / pageSize));
            const safePage = Math.min(currentPage, totalPages);
            const startIdx = (safePage - 1) * pageSize;
            const paginatedOffers = filteredOffers.slice(startIdx, startIdx + pageSize);
            const endIdx = Math.min(startIdx + pageSize, filteredOffers.length);

            const goToPage = (p: number) => {
              const clamped = Math.max(1, Math.min(totalPages, p));
              setCurrentPage(clamped);
              window.scrollTo({ top: 0, behavior: "smooth" });
            };

            // Build compact page number list (e.g. 1 ... 4 5 6 ... 18)
            const pages: Array<number | "dots"> = [];
            for (let p = 1; p <= totalPages; p++) {
              if (
                p === 1 ||
                p === totalPages ||
                (p >= safePage - 1 && p <= safePage + 1)
              ) {
                pages.push(p);
              } else if (pages[pages.length - 1] !== "dots") {
                pages.push("dots");
              }
            }

            return (
              <>
                <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {paginatedOffers.map((offer, idx) => {
                    const globalIdx = startIdx + idx;
                    const city = cleanCityName(offer.city);
                    const tunisia = isTunisiaListing(city);
                    const isSaved = savedIdSet.has(offer.id);
                    const age = formatAge(offer.publishedAt);
                    const locText = `${offer.company.name} · ${
                      tunisia ? `Tunisia (${city})` : `${offer.workMode} · ${city}`
                    }${age ? ` · ${age}` : ""}`;

                    return (
                      <TravelCard
                        key={offer.id}
                        imageUrl={getJobCoverImage(offer.field.slug, offer.id, offer.title, globalIdx)}
                        imageAlt={offer.title}
                        tintClassName={getCardTintClass(offer.category, offer.workMode)}
                        imagePositionClassName={getCardObjectPosition(globalIdx)}
                        badge={categoryBadge(offer.category)}
                        logo={<JobLogoBadge url={offer.externalUrl} name={offer.company.name} />}
                        topRight={
                          <button
                            type="button"
                            disabled={savingId === offer.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              void toggleSave(offer.id);
                            }}
                            aria-label={isSaved ? "Remove saved job" : "Save job"}
                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/40 text-white backdrop-blur-sm hover:border-[#14B8A6] hover:bg-[#0F766E]"
                          >
                            {isSaved ? (
                              <BookmarkCheck className="h-4 w-4" />
                            ) : (
                              <Bookmark className="h-4 w-4" />
                            )}
                          </button>
                        }
                        title={offer.title}
                        location={locText}
                        overview={offer.description}
                        price={undefined}
                        pricePeriod={offer.sourceName || offer.field.name}
                        actionLabel="Apply"
                        className="cursor-pointer"
                        onClick={() => router.push(`/internships/${offer.id}`)}
                        onBookNow={() => router.push(`/internships/${offer.id}`)}
                      />
                    );
                  })}
                </div>

                {totalPages > 1 && (
                  <nav
                    aria-label="Jobs pagination"
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#111315]/12 bg-white px-5 py-3.5"
                  >
                    <p className="font-mono text-xs text-[#111315]/65">
                      Showing <span className="font-bold text-[#111315]">{startIdx + 1}–{endIdx}</span> of{" "}
                      <span className="font-bold text-[#111315]">{filteredOffers.length}</span> jobs
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={safePage === 1}
                        onClick={() => goToPage(safePage - 1)}
                        className="min-h-9 cursor-pointer rounded-lg border border-[#111315]/15 px-3 text-xs font-bold uppercase tracking-wider text-[#111315] hover:border-[#0F766E] hover:text-[#0F766E] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Prev
                      </button>
                      {pages.map((p, i) =>
                        p === "dots" ? (
                          <span key={`dots-${i}`} className="px-2 text-xs text-[#111315]/45">
                            …
                          </span>
                        ) : (
                          <button
                            key={p}
                            type="button"
                            onClick={() => goToPage(p)}
                            className={`flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-lg px-2.5 font-mono text-xs font-bold transition ${
                              p === safePage
                                ? "bg-[#0F766E] text-white"
                                : "border border-[#111315]/15 text-[#111315] hover:border-[#0F766E] hover:text-[#0F766E]"
                            }`}
                          >
                            {p}
                          </button>
                        )
                      )}
                      <button
                        type="button"
                        disabled={safePage === totalPages}
                        onClick={() => goToPage(safePage + 1)}
                        className="min-h-9 cursor-pointer rounded-lg border border-[#111315]/15 px-3 text-xs font-bold uppercase tracking-wider text-[#111315] hover:border-[#0F766E] hover:text-[#0F766E] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Next
                      </button>
                    </div>
                  </nav>
                )}
              </>
            );
          })()}
        </div>
      )}

      <PreApplyLaunchpad
        key={launchpadJob?.id ?? "none"}
        job={launchpadJob}
        locale={locale}
        hasUser={hasUser}
        publicSlug={studentMeta.publicSlug}
        sivpEligible={studentMeta.sivpEligible}
        governorate={studentMeta.governorate}
        onClose={() => setLaunchpadJob(null)}
        onRequireAuth={() => {
          setLaunchpadJob(null);
          setAuthModalOpen(true);
        }}
        onTrackedApply={() => setRefreshTick((t) => t + 1)}
      />

      <AuthPromptModal
        open={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          setPendingSaveId(null);
        }}
        title="Sign in to save"
        subtitle="Use your email and password or continue with Google to bookmark this job."
        onSuccess={async () => {
          if (pendingSaveId) {
            await apiFetch(`/api/student/saved`, {
              method: "POST",
              body: JSON.stringify({ internshipId: pendingSaveId }),
            }).catch(() => {});
            setPendingSaveId(null);
          }
          setRefreshTick((t) => t + 1);
        }}
      />
    </div>
  );
}
