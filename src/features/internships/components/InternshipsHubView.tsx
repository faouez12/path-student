"use client";

import {
  ArrowUpRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Globe,
  MapPin,
  Search,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { apiFetch } from "@/lib/api";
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
  field: { slug: string; name: string };
  company: { name: string; slug: string; isVerifiedPartner: boolean };
  matchScorePct: number | null;
  alreadyApplied: boolean;
};

type RecommendationRow = {
  id: string;
  overallScore: number;
  matchingSkills: string[];
  missingSkills: string[];
  reasons: string[];
  concerns: string[];
  internshipId: string;
  title: string;
  city: string;
  workMode: "onsite" | "hybrid" | "remote";
  category: string;
  externalUrl: string | null;
  companyName: string | null;
  fallbackCompanyName: string;
};

type FilterTab = "all" | "tunisia" | "remote" | "pfe" | "matches";

function cleanCityName(raw: string): string {
  return (raw || "Remote").split("•")[0]?.trim() || "Remote";
}

function isTunisiaListing(city: string): boolean {
  const lower = city.toLowerCase();
  return lower.includes("tunisi") || lower.includes("tunis") || city.includes("تونس");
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
      return "Apprenticeship";
    case "freelance":
      return "Freelance";
    default:
      return "Full-Time";
  }
}

/**
 * 100% Unlocked Real Jobs & AI Matches Hub:
 * Shows all live collected Tunisia & remote opportunities + personalized 6-factor AI recommendations.
 */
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
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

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
    ])
      .then(([offersRes, recsRes]) => {
        if (cancelled) return;
        setOffers(offersRes.internships);
        setRecommendations(recsRes.recommendations ?? []);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [hasUser, locale, query]);

  const filteredOffers = useMemo(() => {
    return offers.filter((offer) => {
      const city = cleanCityName(offer.city);
      if (activeTab === "tunisia") return isTunisiaListing(city);
      if (activeTab === "remote") return offer.workMode === "remote";
      if (activeTab === "pfe") {
        return offer.category === "pfe" || offer.category === "internship";
      }
      return true;
    });
  }, [activeTab, offers]);

  const tabs: Array<{ id: FilterTab; label: string; count: number }> = [
    { id: "all", label: "All Jobs", count: offers.length },
    {
      id: "tunisia",
      label: "Tunisia",
      count: offers.filter((o) => isTunisiaListing(cleanCityName(o.city))).length,
    },
    {
      id: "remote",
      label: "Remote",
      count: offers.filter((o) => o.workMode === "remote").length,
    },
    {
      id: "pfe",
      label: "PFE & Stage",
      count: offers.filter(
        (o) => o.category === "pfe" || o.category === "internship"
      ).length,
    },
    { id: "matches", label: "AI Matches", count: recommendations.length },
  ];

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
                Explore live opportunities across Tunisia and worldwide remote teams, with direct employer links and AI match scoring.
              </p>
          </div>
          <Link
            href="/portfolio"
            className="inline-flex min-h-10 items-center gap-2 border border-[#111315] bg-[#FFFFFF] px-4 text-xs font-bold uppercase tracking-wider text-[#111315] hover:bg-[#111315] hover:text-[#F8F7F4]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#0F766E]" />
            <span>Boost My Match Score</span>
          </Link>
        </div>
      </header>

      {/* Search + Category Tabs */}
      <section className="space-y-4 border border-[#111315]/15 bg-[#FFFFFF] p-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#111315]/45"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search real jobs (React, Python, Finance, Marketing, PFE...)"
            className="w-full border border-[#111315]/20 bg-white py-2.5 ps-10 pe-4 text-sm text-[#111315] outline-none focus:border-[#0F766E]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "cursor-pointer border px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-colors",
                activeTab === tab.id
                  ? "border-[#111315] bg-[#111315] text-[#F8F7F4]"
                  : "border-[#111315]/20 bg-white text-[#111315] hover:border-[#0F766E]"
              )}
            >
              {tab.label}{" "}
              <span className="ms-1 font-mono opacity-70">{tab.count}</span>
            </button>
          ))}
        </div>
      </section>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-44 animate-pulse border border-[#111315]/10 bg-[#FFFFFF]"
            />
          ))}
        </div>
      ) : activeTab === "matches" ? (
        recommendations.length === 0 ? (
          <div className="border border-[#111315]/15 bg-[#FFFFFF] p-10 text-center">
            <Sparkles className="mx-auto h-7 w-7 text-[#0F766E]" />
            <p className="mt-3 text-sm font-semibold text-[#111315]">
              {hasUser
                ? "No personalized AI matches yet — complete your profile on Portfolio to unlock ranked matches."
                : "Sign in to see your personalized 6-factor AI job matches."}
            </p>
            <Link
              href={hasUser ? "/portfolio" : "/login"}
              className="mt-4 inline-flex min-h-10 items-center bg-[#111315] px-5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E]"
            >
              {hasUser ? "Complete Profile" : "Sign In"}
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {recommendations.map((rec) => {
              const company = rec.companyName || rec.fallbackCompanyName;
              const city = cleanCityName(rec.city);
              return (
                <article
                  key={rec.id}
                  className="flex flex-col justify-between border border-[#111315]/20 bg-[#FFFFFF] p-6"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="bg-[#0F766E] px-2.5 py-1 font-mono text-xs font-bold text-[#F8F7F4]">
                        {rec.overallScore}% Match
                      </span>
                      <span className="font-mono text-[11px] uppercase text-[#111315]/60">
                        {categoryBadge(rec.category)} · {city}
                      </span>
                    </div>

                    <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold uppercase leading-[1.05] text-[#111315]">
                      {rec.title}
                    </h2>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#111315]/70">
                      <Building2 className="h-3.5 w-3.5 text-[#0F766E]" />
                      {company}
                    </p>

                    {rec.reasons[0] && (
                      <p className="mt-3 text-xs leading-relaxed text-[#111315]/75">
                        {rec.reasons[0]}
                      </p>
                    )}

                    {(rec.matchingSkills.length > 0 || rec.missingSkills.length > 0) && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {rec.matchingSkills.slice(0, 3).map((s) => (
                          <span
                            key={s}
                            className="inline-flex items-center gap-1 border border-[#111315]/20 bg-[#111315] px-2 py-0.5 text-[10px] font-bold uppercase text-[#F8F7F4]"
                          >
                            <CheckCircle2 className="h-3 w-3 text-[#0F766E]" />
                            {s}
                          </span>
                        ))}
                        {rec.missingSkills.slice(0, 2).map((s) => (
                          <Link
                            key={s}
                            href="/roadmaps"
                            className="border border-[#0F766E]/50 bg-[#F8F7F4] px-2 py-0.5 text-[10px] font-bold uppercase text-[#111315] hover:bg-[#0F766E] hover:text-[#F8F7F4]"
                          >
                            Learn: {s}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-end border-t border-[#111315]/10 pt-4">
                    {rec.externalUrl ? (
                      <a
                        href={rec.externalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-9 items-center gap-1.5 bg-[#111315] px-4 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E]"
                      >
                        <span>Apply Direct</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <span className="text-xs font-semibold text-[#0F766E]">
                        Recommended
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : filteredOffers.length === 0 ? (
        <div className="border border-[#111315]/15 bg-[#FFFFFF] p-10 text-center text-sm text-[#111315]/70">
          No jobs match your current filter. Try clearing the search box or switching tabs.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredOffers.map((offer) => {
            const city = cleanCityName(offer.city);
            const tunisia = isTunisiaListing(city);
            return (
              <article
                key={offer.id}
                className="flex flex-col justify-between border border-[#111315]/15 bg-[#FFFFFF] p-6 transition-colors hover:border-[#111315]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="bg-[#0F766E] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F8F7F4]">
                      {categoryBadge(offer.category)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase text-[#111315]/65">
                      {offer.workMode === "remote" ? (
                        <Globe className="h-3.5 w-3.5 text-[#0F766E]" />
                      ) : (
                        <MapPin className="h-3.5 w-3.5 text-[#0F766E]" />
                      )}
                      {tunisia ? `Tunisia · ${city}` : `${offer.workMode} · ${city}`}
                    </span>
                  </div>

                  <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold uppercase leading-[1.05] text-[#111315]">
                    {offer.title}
                  </h2>

                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#111315]/70">
                    <Briefcase className="h-3.5 w-3.5 text-[#0F766E]" />
                    <span>{offer.company.name}</span>
                    {offer.company.isVerifiedPartner && (
                      <span className="border border-[#0F766E]/40 bg-[#F8F7F4] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#0F766E]">
                        Partner
                      </span>
                    )}
                  </p>

                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#111315]/70">
                    {offer.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#111315]/10 pt-4">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#111315]/55">
                    {offer.field.name}
                    {offer.matchScorePct !== null ? ` · ${offer.matchScorePct}% fit` : ""}
                  </span>

                  {offer.externalUrl ? (
                    <a
                      href={offer.externalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-9 items-center gap-1.5 bg-[#111315] px-4 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] transition-colors hover:bg-[#0F766E]"
                    >
                      <span>Apply Direct</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold uppercase text-[#0F766E]">
                      Open
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
