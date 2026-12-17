"use client";

import { CheckCircle2, Settings, Target } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { ApiClientError, apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/server/i18n/locale";
import type { SettingsCopy } from "../copy";

type JobItem = {
  slug: string;
  title: string;
  salaryMinTnd: number;
  salaryMaxTnd: number;
  field: { slug: string; name: string };
};

const LEVELS = [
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

export function StudentSettingsView({
  locale,
  copy,
}: {
  locale: SupportedLocale;
  copy: SettingsCopy;
}) {
  const { data: session, isPending } = useSession();

  const [country, setCountry] = useState("TN");
  const [city, setCity] = useState("Tunis");
  const [academicLevel, setAcademicLevel] = useState("l2");
  const [savedOk, setSavedOk] = useState(false);

  const [activeGoal, setActiveGoal] = useState<{ slug: string; title: string } | null>(
    null
  );
  const [jobsList, setJobsList] = useState<JobItem[]>([]);
  const [upgradeRequired, setUpgradeRequired] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!session?.user) return;
    let cancelled = false;
    Promise.all([
      apiFetch<{
        profile: { country: string; city: string | null; academicLevel: string } | null;
      }>(`/api/student/onboarding?locale=${locale}`),
      apiFetch<{ dreamJob: { slug: string; title: string } | null }>(
        `/api/student/goal?locale=${locale}`
      ),
      apiFetch<{ jobs: JobItem[] }>(`/api/jobs?locale=${locale}`),
    ])
      .then(([ob, goal, j]) => {
        if (cancelled) return;
        if (ob.profile) {
          setCountry(ob.profile.country || "TN");
          if (ob.profile.city) setCity(ob.profile.city);
          if (ob.profile.academicLevel) setAcademicLevel(ob.profile.academicLevel);
        }
        setActiveGoal(goal.dreamJob);
        setJobsList(j.jobs);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [locale, session?.user]);

  async function handleSaveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavedOk(false);
    setBusy(true);
    try {
      await apiFetch(`/api/student/onboarding?locale=${locale}`, {
        method: "PATCH",
        body: JSON.stringify({
          country: country.trim().toUpperCase(),
          city: city.trim() || undefined,
          academicLevel,
          preferredLocale: locale,
        }),
      });
      setSavedOk(true);
    } finally {
      setBusy(false);
    }
  }

  async function handleSwitchJob(jobSlug: string) {
    setUpgradeRequired(false);
    setBusy(true);
    try {
      const res = await apiFetch<{ dreamJob: { slug: string; title: string } }>(
        `/api/student/goal?locale=${locale}`,
        {
          method: "POST",
          body: JSON.stringify({ jobSlug }),
        }
      );
      setActiveGoal(res.dreamJob);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 402) {
        setUpgradeRequired(true);
      }
    } finally {
      setBusy(false);
    }
  }

  if (!isPending && !session?.user) {
    return (
      <div className="py-10 text-center">
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center bg-[#141210] px-5 text-xs font-bold uppercase text-[#F6F2E5]"
        >
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="border-b border-[#141210]/15 pb-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#957D83]">
          <Settings className="h-4 w-4" aria-hidden="true" />
          <span>{copy.eyebrow}</span>
        </div>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold uppercase text-[#141210]">
          {copy.title}
        </h1>
        <p className="mt-1.5 text-sm text-[#141210]/70">{copy.subtitle}</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="space-y-4 border border-[#141210]/15 bg-[#FCF9F0] p-6 lg:col-span-5"
        >
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#141210]">
            {copy.profileHeading}
          </h2>

          {savedOk && (
            <div className="flex items-center gap-2 border border-[#957D83] bg-[#957D83]/15 px-3 py-2 text-xs font-bold text-[#141210]">
              <CheckCircle2 className="h-4 w-4 text-[#957D83]" aria-hidden="true" />
              <span>{copy.savedNotice}</span>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#141210]/75">
              {copy.countryLabel}
            </label>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="min-h-11 w-full border border-[#141210]/20 bg-white px-3 text-sm text-[#141210]"
            >
              <option value="TN">Tunisia (TN)</option>
              <option value="FR">France (FR)</option>
              <option value="MA">Morocco (MA)</option>
              <option value="REM">Remote / International</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#141210]/75">
              {copy.cityLabel}
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="min-h-11 w-full border border-[#141210]/20 bg-white px-3 text-sm text-[#141210]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#141210]/75">
              {copy.levelLabel}
            </label>
            <select
              value={academicLevel}
              onChange={(e) => setAcademicLevel(e.target.value)}
              className="min-h-11 w-full border border-[#141210]/20 bg-white px-3 text-sm text-[#141210]"
            >
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {copy.levels[lvl] ?? lvl}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="min-h-11 w-full cursor-pointer bg-[#141210] px-4 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] hover:bg-[#957D83]"
          >
            {copy.saveProfileBtn}
          </button>
        </form>

        {/* Target Jobs Switcher / Adder */}
        <section className="space-y-4 border border-[#141210]/15 bg-[#FCF9F0] p-6 lg:col-span-7">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#141210]">
            {copy.jobsHeading}
          </h2>
          <p className="text-xs font-bold uppercase text-[#957D83]">
            {activeGoal
              ? copy.currentGoalTemplate.replace("{title}", activeGoal.title)
              : copy.noGoalLabel}
          </p>

          {upgradeRequired && (
            <div className="flex flex-wrap items-center justify-between gap-2 border border-[#141210] bg-[#141210] p-4 text-xs text-[#F6F2E5]">
              <span>{copy.upgradeNotice}</span>
              <Link
                href="/pricing"
                className="bg-[#957D83] px-3 py-1.5 font-bold uppercase text-[#F6F2E5]"
              >
                {copy.upgradeCta}
              </Link>
            </div>
          )}

          <div className="grid gap-2.5 sm:grid-cols-2">
            {jobsList.map((job) => {
              const isCurrent = activeGoal?.slug === job.slug;
              return (
                <div
                  key={job.slug}
                  className={cn(
                    "flex flex-col justify-between border p-3.5",
                    isCurrent
                      ? "border-[#141210] bg-white"
                      : "border-[#141210]/15 bg-[#F6F2E5]"
                  )}
                >
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase text-[#957D83]">
                      {job.field.name} · {job.salaryMinTnd}–{job.salaryMaxTnd} TND
                    </span>
                    <p className="mt-1 font-bold text-[#141210] text-sm">
                      {job.title}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isCurrent || busy}
                    onClick={() => handleSwitchJob(job.slug)}
                    className={cn(
                      "mt-3 inline-flex min-h-9 cursor-pointer items-center justify-center gap-1 text-xs font-bold uppercase",
                      isCurrent
                        ? "bg-[#957D83] text-[#F6F2E5]"
                        : "bg-[#141210] text-[#F6F2E5] hover:bg-[#957D83]"
                    )}
                  >
                    <Target className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isCurrent ? copy.activeGoalTag : copy.switchJobBtn}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
