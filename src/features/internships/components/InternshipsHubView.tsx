"use client";

import {
  Briefcase,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { ApiClientError, apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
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
  title: string;
  description: string;
  city: string;
  workMode: "onsite" | "hybrid" | "remote";
  durationMonths: number;
  isPaid: boolean;
  stipendTnd: number | null;
  isSponsored: boolean;
  minReadinessPct: number;
  field: { slug: string; name: string };
  company: { name: string; slug: string; isVerifiedPartner: boolean };
  matchScorePct: number | null;
  alreadyApplied: boolean;
  canApply: boolean;
  blockReason: "sign_in_required" | "readiness_too_low" | "upgrade_required" | null;
};

type ApplicationRow = {
  id: string;
  stage: string;
  matchScorePct: number | null;
  readinessPctSnapshot: number;
  appliedAt: string;
  internshipId: string;
  internshipTitle: string;
  city: string;
  workMode: string;
  companyName: string;
};

/**
 * Skørd Student Internships Hub: live filtering, 70% readiness unlock & 1-click apply + pipeline tracker.
 */
export function InternshipsHubView({
  locale,
  copy,
}: {
  locale: SupportedLocale;
  copy: InternshipsHubCopy;
}) {
  const router = useRouter();
  const { data: session } = useSession();

  const [offers, setOffers] = useState<InternshipOffer[]>([]);
  const [applicationsList, setApplicationsList] = useState<ApplicationRow[]>([]);
  const [query, setQuery] = useState("");
  const [workMode, setWorkMode] = useState("all");
  const [paidOnly, setPaidOnly] = useState(false);

  const [loading, setLoading] = useState(true);
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const hasUser = Boolean(session?.user);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({ locale });
    if (query.trim()) params.set("q", query.trim());
    if (workMode !== "all") params.set("workMode", workMode);
    if (paidOnly) params.set("paid", "true");

    Promise.all([
      apiFetch<{ internships: InternshipOffer[] }>(
        `/api/internships?${params.toString()}`
      ),
      hasUser
        ? apiFetch<{ applications: ApplicationRow[] }>(
            `/api/student/applications`
          ).catch(() => ({ applications: [] }))
        : Promise.resolve({ applications: [] }),
    ])
      .then(([offersRes, appsRes]) => {
        if (cancelled) return;
        setOffers(offersRes.internships);
        setApplicationsList(appsRes.applications);
        setErrorMsg(null);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiClientError && err.status === 401) {
          router.push("/login");
          return;
        }
        setErrorMsg(
          err instanceof Error ? err.message : "Could not load internships."
        );
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [hasUser, locale, paidOnly, query, refreshTick, router, workMode]);

  async function handleApply(offerId: string) {
    setApplyingId(offerId);
    setErrorMsg(null);
    try {
      await apiFetch(`/api/internships/${offerId}/apply?locale=${locale}`, {
        method: "POST",
      });
      setRefreshTick((t) => t + 1);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.push("/login");
        return;
      }
      setErrorMsg(
        err instanceof Error ? err.message : "Could not submit application."
      );
    } finally {
      setApplyingId(null);
    }
  }

  return (
    <div className="space-y-8">
      <header className="border-b border-[#141210]/15 pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#957D83]">
          {copy.eyebrow}
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-[0.96] tracking-[-0.02em] text-[#141210] sm:text-5xl">
          {copy.title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#141210]/75">{copy.subtitle}</p>
      </header>

      {errorMsg && (
        <div
          role="alert"
          className="border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800"
        >
          {errorMsg}
        </div>
      )}

      {/* Search & Filters */}
      <section className="grid gap-3 border border-[#141210]/15 bg-[#FCF9F0] p-4 md:grid-cols-12">
        <label className="relative md:col-span-6">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#141210]/45"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            className="h-11 w-full border border-[#141210]/20 bg-white pe-3 ps-9 text-sm text-[#141210] focus:border-[#957D83] focus:outline-none"
          />
        </label>

        <div className="md:col-span-3">
          <select
            value={workMode}
            onChange={(e) => setWorkMode(e.target.value)}
            className="h-11 w-full border border-[#141210]/20 bg-white px-3 text-sm font-semibold text-[#141210] focus:border-[#957D83] focus:outline-none"
          >
            <option value="all">{copy.allModes}</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="onsite">On-site</option>
          </select>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 border border-[#141210]/20 bg-white px-3.5 text-xs font-bold uppercase tracking-wider text-[#141210] md:col-span-3">
          <input
            type="checkbox"
            checked={paidOnly}
            onChange={(e) => setPaidOnly(e.target.checked)}
            className="h-4 w-4 accent-[#957D83]"
          />
          <span>{copy.paidOnly}</span>
        </label>
      </section>

      {/* Main Content Split: Offers Grid + Applications Pipeline */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-4 lg:col-span-8">
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-52 animate-pulse border border-[#141210]/10 bg-[#FCF9F0]"
                />
              ))}
            </div>
          ) : offers.length === 0 ? (
            <div className="border border-dashed border-[#957D83] bg-[#FCF9F0] p-8 text-center text-sm text-[#141210]/70">
              {copy.emptyOffers}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {offers.map((offer) => (
                <article
                  key={offer.id}
                  className="flex flex-col justify-between border border-[#141210]/20 bg-[#FCF9F0] p-5 transition-colors hover:border-[#141210] hover:bg-white"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider">
                      <span className="inline-flex items-center gap-1 text-[#957D83]">
                        {offer.company.isVerifiedPartner && (
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {offer.company.name}
                      </span>
                      {offer.matchScorePct !== null && (
                        <span className="bg-[#141210] px-2 py-0.5 font-mono text-[#F6F2E5]">
                          {copy.matchLabel}: {offer.matchScorePct}%
                        </span>
                      )}
                    </div>

                    <h2 className="mt-2.5 font-[family-name:var(--font-display)] text-2xl font-bold uppercase leading-tight text-[#141210]">
                      {offer.title}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#141210]/75">
                      {offer.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5 text-[11px] font-mono">
                      <span className="inline-flex items-center gap-1 border border-[#141210]/20 bg-[#F6F2E5] px-2 py-0.5 text-[#141210]">
                        <MapPin className="h-3 w-3 text-[#957D83]" aria-hidden="true" />
                        {offer.city} · {offer.workMode}
                      </span>
                      <span className="border border-[#141210]/20 bg-[#F6F2E5] px-2 py-0.5 text-[#141210]">
                        {copy.durationMonthsTemplate.replace(
                          "{m}",
                          String(offer.durationMonths)
                        )}
                      </span>
                      <span className="bg-[#957D83]/15 px-2 py-0.5 font-bold text-[#141210]">
                        {offer.isPaid && offer.stipendTnd
                          ? copy.paidLabelTemplate.replace(
                              "{amount}",
                              String(offer.stipendTnd)
                            )
                          : copy.unpaidLabel}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#141210]/10 pt-3">
                    <span className="font-mono text-[11px] font-bold text-[#141210]/65">
                      {copy.minReadinessTemplate.replace(
                        "{pct}",
                        String(offer.minReadinessPct)
                      )}
                    </span>

                    {offer.alreadyApplied ? (
                      <span className="inline-flex items-center gap-1 bg-[#957D83] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#F6F2E5]">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {copy.appliedTag}
                      </span>
                    ) : offer.canApply ? (
                      <button
                        type="button"
                        disabled={applyingId === offer.id}
                        onClick={() => handleApply(offer.id)}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 bg-[#141210] px-4 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] transition-colors hover:bg-[#957D83] disabled:opacity-60"
                      >
                        <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {applyingId === offer.id ? copy.applying : copy.applyBtn}
                        </span>
                      </button>
                    ) : offer.blockReason === "sign_in_required" ? (
                      <Link
                        href="/login"
                        className="inline-flex items-center gap-1 border border-[#141210] px-3 py-1.5 text-xs font-bold uppercase text-[#141210]"
                      >
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        {copy.signInPrompt}
                      </Link>
                    ) : offer.blockReason === "upgrade_required" ? (
                      <Link
                        href="/pricing"
                        className="inline-flex items-center gap-1 bg-[#957D83] px-3 py-1.5 text-[11px] font-bold uppercase text-[#F6F2E5]"
                      >
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        {copy.upgradeNeeded}
                      </Link>
                    ) : (
                      <Link
                        href="/quests"
                        className="inline-flex items-center gap-1 border border-dashed border-[#957D83] px-3 py-1.5 text-[11px] font-bold uppercase text-[#957D83] hover:bg-[#957D83]/10"
                      >
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        {copy.readinessLockedTemplate.replace(
                          "{pct}",
                          String(offer.minReadinessPct)
                        )}
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Right Column: My Applications Pipeline */}
        <aside className="border border-[#141210]/20 bg-[#FCF9F0] p-6 lg:col-span-4 lg:self-start">
          <div className="flex items-center gap-2 border-b border-[#141210]/15 pb-3">
            <Clock className="h-4 w-4 text-[#957D83]" aria-hidden="true" />
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#141210]">
              {copy.applicationsHeading}
            </h2>
          </div>

          {applicationsList.length === 0 ? (
            <p className="mt-4 text-xs leading-relaxed text-[#141210]/70">
              {copy.noApplications}
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {applicationsList.map((app) => (
                <li
                  key={app.id}
                  className="border border-[#141210]/15 bg-white p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#141210]">
                      {app.internshipTitle}
                    </span>
                    <span className="bg-[#957D83] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#F6F2E5]">
                      {app.stage}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#141210]/65">
                    {app.companyName} · {app.city} · {app.readinessPctSnapshot}%
                  </p>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
