"use client";

import { ArrowUpRight, Briefcase, Plus, ShieldAlert, Users, Video } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type OfferRow = {
  id: string;
  title: string;
  city: string;
  workMode: string;
  durationMonths: number;
  isPaid: boolean;
  stipendTnd: number | null;
  isActive: boolean;
  applicantsCount: number;
};

type CandidateRow = {
  userId: string;
  name: string;
  city: string | null;
  country: string | null;
  academicLevel: string;
  dreamJobTitle: string | null;
  readinessPct: number;
  xp: number;
  skills: Array<{ slug: string; name: string; achievedLevel: number; verificationStatus: string }>;
};

export function CompanyPortalView() {
  const [tab, setTab] = useState<"offers" | "candidates">("offers");
  const [offers, setOffers] = useState<OfferRow[]>([]);
  const [candidates, setCandidates] = useState<CandidateRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formMsg, setFormMsg] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [fieldSlug, setFieldSlug] = useState("it");
  const [city, setCity] = useState("Tunis");
  const [workMode, setWorkMode] = useState<"onsite" | "hybrid" | "remote">("hybrid");
  const [durationMonths, setDurationMonths] = useState(4);
  const [skillSlug, setSkillSlug] = useState("javascript");
  const [description, setDescription] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/company/offers", { cache: "no-store" }),
      fetch("/api/company/candidates", { cache: "no-store" }),
    ])
      .then(async ([offRes, candRes]) => {
        if (!active) return;
        if (offRes.status === 401 || offRes.status === 403) {
          setError("Company account required. Sign in with an approved company account.");
          return;
        }
        if (offRes.ok) {
          const data = (await offRes.json()) as { offers: OfferRow[] };
          if (active) setOffers(data.offers ?? []);
        }
        if (candRes.ok) {
          const data = (await candRes.json()) as { candidates: CandidateRow[] };
          if (active) setCandidates(data.candidates ?? []);
        }
      })
      .catch(() => {
        if (active) setError("Could not load company portal data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreateOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormMsg(null);
    try {
      const res = await fetch("/api/company/offers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          fieldSlug,
          city,
          workMode,
          durationMonths,
          description,
          isPaid: true,
          skills: [{ slug: skillSlug.trim().toLowerCase(), requiredLevel: 3, weight: 5 }],
        }),
      });
      const data = (await res.json()) as { offer?: OfferRow; error?: { message?: string } };
      if (!res.ok) {
        throw new Error(data.error?.message || "Could not create offer.");
      }
      if (data.offer) {
        setOffers((prev) => [{ ...data.offer!, applicantsCount: 0 }, ...prev]);
      }
      setTitle("");
      setDescription("");
      setShowNew(false);
      setFormMsg("Offer published cleanly.");
    } catch (err) {
      setFormMsg(err instanceof Error ? err.message : "Failed to publish offer.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] px-5 py-10 text-[#111315] sm:px-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#111315]/15 pb-6">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#0F766E]">
              SKILL BRIDGE · COMPANY PORTAL
            </p>
            <h1 className="mt-1 font-[family-name:var(--font-display)] text-4xl font-bold uppercase tracking-[-0.02em] sm:text-5xl">
              Offers & Talent
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/rooms"
              className="inline-flex min-h-10 items-center gap-2 bg-[#0F766E] px-4 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#111315]"
            >
              <Video className="h-3.5 w-3.5" />
              <span>3D Interview Room</span>
            </Link>
            <Link
              href="/"
              className="border-b border-[#111315] pb-1 text-xs font-bold uppercase tracking-[0.12em] hover:border-[#0F766E] hover:text-[#0F766E]"
            >
              Home
            </Link>
          </div>
        </header>

        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
            <span className="inline-flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              {error}
            </span>
            <Link
              href="/login"
              className="bg-[#111315] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4]"
            >
              Sign In
            </Link>
          </div>
        )}

        {formMsg && (
          <div className="border border-[#0F766E]/35 bg-[#EAF2F0] px-4 py-3 text-sm text-[#0F766E]">
            {formMsg}
          </div>
        )}

        {!error && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setTab("offers")}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-2 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.12em]",
                    tab === "offers"
                      ? "bg-[#111315] text-[#F8F7F4]"
                      : "border border-[#111315]/15 bg-white text-[#111315]/75 hover:border-[#0F766E]",
                  )}
                >
                  <Briefcase className="h-3.5 w-3.5" />
                  <span>My Offers ({offers.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab("candidates")}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-2 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.12em]",
                    tab === "candidates"
                      ? "bg-[#111315] text-[#F8F7F4]"
                      : "border border-[#111315]/15 bg-white text-[#111315]/75 hover:border-[#0F766E]",
                  )}
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>Candidates ({candidates.length})</span>
                </button>
              </div>

              {tab === "offers" && (
                <button
                  type="button"
                  onClick={() => setShowNew((prev) => !prev)}
                  className="inline-flex cursor-pointer items-center gap-2 bg-[#111315] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E]"
                >
                  <Plus className="h-4 w-4" />
                  <span>{showNew ? "Close Form" : "Post Offer"}</span>
                </button>
              )}
            </div>

            {showNew && tab === "offers" && (
              <form
                onSubmit={(e) => void handleCreateOffer(e)}
                className="grid gap-4 border border-[#111315]/15 bg-white p-6 md:grid-cols-2"
              >
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Offer title (e.g. Junior Frontend PFE)"
                  className="h-11 border border-[#111315]/20 px-3 text-sm focus:border-[#0F766E] focus:outline-none"
                />
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="h-11 border border-[#111315]/20 px-3 text-sm focus:border-[#0F766E] focus:outline-none"
                />
                <select
                  value={fieldSlug}
                  onChange={(e) => setFieldSlug(e.target.value)}
                  className="h-11 border border-[#111315]/20 bg-white px-3 text-sm focus:border-[#0F766E] focus:outline-none"
                >
                  <option value="it">IT & Software</option>
                  <option value="management">Management</option>
                  <option value="economics">Economics & Finance</option>
                </select>
                <select
                  value={workMode}
                  onChange={(e) => setWorkMode(e.target.value as "onsite" | "hybrid" | "remote")}
                  className="h-11 border border-[#111315]/20 bg-white px-3 text-sm focus:border-[#0F766E] focus:outline-none"
                >
                  <option value="hybrid">Hybrid</option>
                  <option value="remote">Remote</option>
                  <option value="onsite">On-site</option>
                </select>
                <input
                  required
                  value={skillSlug}
                  onChange={(e) => setSkillSlug(e.target.value)}
                  placeholder="Primary skill slug (e.g. javascript, react, sql)"
                  className="h-11 border border-[#111315]/20 px-3 text-sm focus:border-[#0F766E] focus:outline-none"
                />
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={durationMonths}
                  onChange={(e) => setDurationMonths(Number(e.target.value))}
                  placeholder="Duration (months)"
                  className="h-11 border border-[#111315]/20 px-3 text-sm focus:border-[#0F766E] focus:outline-none"
                />
                <textarea
                  required
                  minLength={20}
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the role, PFE mission, and expectations (min 20 characters)"
                  className="border border-[#111315]/20 p-3 text-sm focus:border-[#0F766E] focus:outline-none md:col-span-2"
                />
                <div className="md:col-span-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="cursor-pointer bg-[#0F766E] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#111315] disabled:opacity-50"
                  >
                    {submitting ? "Publishing..." : "Publish Offer"}
                  </button>
                </div>
              </form>
            )}

            {loading ? (
              <p className="py-12 text-center font-mono text-xs uppercase tracking-widest text-[#111315]/50">
                Loading portal...
              </p>
            ) : tab === "offers" ? (
              <div className="divide-y divide-[#111315]/12 border border-[#111315]/15 bg-white">
                {offers.length === 0 ? (
                  <p className="px-6 py-12 text-center text-sm text-[#111315]/60">
                    No offers published yet. Click <strong>Post Offer</strong> to publish your first Job, PFE, or Internship.
                  </p>
                ) : (
                  offers.map((offer) => (
                    <div
                      key={offer.id}
                      className="flex flex-wrap items-center justify-between gap-4 px-6 py-5"
                    >
                      <div>
                        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0F766E]">
                          {offer.workMode} · {offer.city} · {offer.durationMonths} mo
                        </p>
                        <h3 className="mt-0.5 font-[family-name:var(--font-display)] text-2xl font-bold">
                          {offer.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-mono text-xs text-[#111315]/65">
                          {offer.applicantsCount} applicants
                        </span>
                        <span
                          className={cn(
                            "px-2.5 py-1 font-mono text-[10px] font-bold uppercase",
                            offer.isActive
                              ? "bg-[#D9EAE6] text-[#0F766E]"
                              : "bg-[#111315]/10 text-[#111315]/60",
                          )}
                        >
                          {offer.isActive ? "Active" : "Paused"}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {candidates.length === 0 ? (
                  <p className="border border-[#111315]/15 bg-white px-6 py-12 text-center text-sm text-[#111315]/60 md:col-span-2">
                    No active student candidates found yet.
                  </p>
                ) : (
                  candidates.map((cand) => (
                    <div
                      key={cand.userId}
                      className="flex flex-col justify-between border border-[#111315]/15 bg-white p-6"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold">
                            {cand.name}
                          </h3>
                          <span className="font-mono text-[11px] uppercase text-[#0F766E]">
                            {cand.academicLevel}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#111315]/65">
                          {cand.city || "Tunisia"} · {cand.dreamJobTitle || "Exploring roles"}
                        </p>
                        {cand.skills.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {cand.skills.slice(0, 5).map((s) => (
                              <span
                                key={s.slug}
                                className="bg-[#F4F2ED] px-2.5 py-1 font-mono text-[10px] uppercase text-[#111315]/80"
                              >
                                {s.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <Link
                        href="/rooms"
                        className="mt-5 inline-flex w-fit items-center gap-1.5 border-b border-[#111315] pb-1 text-xs font-bold uppercase tracking-wider hover:border-[#0F766E] hover:text-[#0F766E]"
                      >
                        <span>Invite to 3D Room</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
