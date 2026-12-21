"use client";

import {
  Bell,
  CheckCircle2,
  Download,
  Globe,
  LogOut,
  Settings,
  ShieldCheck,
  Trash2,
  UserCircle2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { apiFetch } from "@/lib/api";
import { signOut, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/server/i18n/locale";
import type { SettingsCopy } from "../copy";

const LOCALE_OPTIONS: Array<{ code: AppLocale; label: string }> = [
  { code: "fr", label: "Français (FR)" },
  { code: "en", label: "English (EN)" },
  { code: "ar", label: "العربية (AR)" },
];

type AlertFrequency = "instant" | "daily" | "weekly" | "off";

const ALERT_OPTIONS: Array<{ id: AlertFrequency; label: string }> = [
  { id: "instant", label: "Instant" },
  { id: "daily", label: "Daily Digest" },
  { id: "weekly", label: "Weekly" },
  { id: "off", label: "Off" },
];

/**
 * Student Account Settings (P3):
 * Identity, Language, Recruiter Discovery Consent, Job Alerts, Data Export, Delete Account & Sign Out.
 */
export function StudentSettingsView({
  locale,
  copy,
}: {
  locale: SupportedLocale;
  copy: SettingsCopy;
}) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [signingOut, setSigningOut] = useState(false);

  const [discoverable, setDiscoverable] = useState(false);
  const [isPublicProfile, setIsPublicProfile] = useState(true);
  const [alertFrequency, setAlertFrequency] = useState<AlertFrequency>("weekly");
  const [minScore, setMinScore] = useState(70);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const [exportingData, setExportingData] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const user = session?.user as
    | { name?: string; email?: string; role?: string }
    | undefined;
  const hasUser = Boolean(user);

  useEffect(() => {
    if (!hasUser) return;
    let cancelled = false;
    apiFetch<{
      settings: {
        discoverableByCompanies: boolean;
        isPublicProfile: boolean;
        jobAlertFrequency: AlertFrequency;
        jobAlertMinScore: number;
      };
    }>("/api/student/settings")
      .then((res) => {
        if (cancelled) return;
        setDiscoverable(res.settings.discoverableByCompanies);
        setIsPublicProfile(res.settings.isPublicProfile);
        setAlertFrequency(res.settings.jobAlertFrequency);
        setMinScore(res.settings.jobAlertMinScore);
      })
      .catch(() => {
        // Leave safe defaults
      });
    return () => {
      cancelled = true;
    };
  }, [hasUser]);

  function handleLanguageSwitch(nextLocale: AppLocale) {
    if (nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale });
  }

  async function savePreferences() {
    setSavingPrefs(true);
    setErrorMsg(null);
    setSavedToast(false);
    try {
      await apiFetch("/api/student/settings", {
        method: "PATCH",
        body: JSON.stringify({
          discoverableByCompanies: discoverable,
          isPublicProfile,
          jobAlertFrequency: alertFrequency,
          jobAlertMinScore: minScore,
        }),
      });
      setSavedToast(true);
      window.setTimeout(() => setSavedToast(false), 2500);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not save preferences.");
    } finally {
      setSavingPrefs(false);
    }
  }

  async function handleExportData() {
    setExportingData(true);
    setErrorMsg(null);
    try {
      const data = await apiFetch<Record<string, unknown>>(
        `/api/student/portfolio?locale=${locale}`
      );
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "skill-bridge-my-data.json";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not export your data.");
    } finally {
      setExportingData(false);
    }
  }

  async function handleDeleteAccount() {
    if (deleteConfirm.trim() !== "DELETE") return;
    setDeleting(true);
    setErrorMsg(null);
    try {
      await apiFetch("/api/student/settings", {
        method: "DELETE",
        body: JSON.stringify({ confirmText: "DELETE" }),
      });
      await signOut();
      router.push("/");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not delete account.");
      setDeleting(false);
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      router.push("/login");
    } finally {
      setSigningOut(false);
    }
  }

  if (!isPending && !session?.user) {
    return (
      <div className="py-16 text-center">
        <p className="mb-4 text-sm text-[#111315]/70">
          Sign in to manage your account settings.
        </p>
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center bg-[#111315] px-6 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E]"
        >
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="border-b border-[#111315]/15 pb-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#0F766E]">
          <Settings className="h-4 w-4" aria-hidden="true" />
          <span>{copy.eyebrow}</span>
        </div>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold uppercase text-[#111315]">
          Account Settings
        </h1>
        <p className="mt-1 text-sm text-[#111315]/70">
          Control your identity, recruiter visibility, job alerts, privacy, and active session.
        </p>
      </header>

      {errorMsg && (
        <div
          role="alert"
          className="border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800"
        >
          {errorMsg}
        </div>
      )}

      {savedToast && (
        <div className="flex items-center gap-2 border border-[#0F766E] bg-[#FFFFFF] px-4 py-3 text-xs font-semibold text-[#0F766E]">
          <CheckCircle2 className="h-4 w-4" />
          <span>Preferences saved successfully.</span>
        </div>
      )}

      {/* 1. Account Identity */}
      <section className="space-y-4 border border-[#111315]/15 bg-[#FFFFFF] p-6">
        <div className="flex items-center gap-2 border-b border-[#111315]/10 pb-3">
          <UserCircle2 className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#111315]">
            01 · Account Identity
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#111315]/55">
              Full Name
            </p>
            <p className="mt-1 border border-[#111315]/15 bg-white px-3.5 py-2.5 text-sm font-semibold text-[#111315]">
              {user?.name || "—"}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#111315]/55">
              Email Address
            </p>
            <p className="mt-1 border border-[#111315]/15 bg-white px-3.5 py-2.5 text-sm font-semibold text-[#111315]">
              {user?.email || "—"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <p className="text-xs text-[#111315]/65">
            Edit your education, governorate, languages, formations, or CV in Portfolio.
          </p>
          <Link
            href="/portfolio"
            className="inline-flex min-h-9 items-center border border-[#111315] bg-white px-4 text-xs font-bold uppercase tracking-wider text-[#111315] hover:bg-[#111315] hover:text-[#F8F7F4]"
          >
            Open Portfolio
          </Link>
        </div>
      </section>

      {/* 2. Recruiter Visibility & Privacy Consent */}
      <section className="space-y-4 border border-[#111315]/15 bg-[#FFFFFF] p-6">
        <div className="flex items-center gap-2 border-b border-[#111315]/10 pb-3">
          <ShieldCheck className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#111315]">
            02 · Recruiter Visibility & Consent
          </h2>
        </div>

        <label className="flex cursor-pointer items-start justify-between gap-4 border border-[#111315]/10 bg-[#F8F7F4] p-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#111315]">
              Allow verified companies to discover my profile
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#111315]/65">
              Off by default. Your private CV file and contact email remain hidden until you accept an interview invitation.
            </p>
          </div>
          <input
            type="checkbox"
            checked={discoverable}
            onChange={(e) => setDiscoverable(e.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0 accent-[#0F766E]"
          />
        </label>

        <label className="flex cursor-pointer items-start justify-between gap-4 border border-[#111315]/10 bg-[#F8F7F4] p-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#111315]">
              Public shareable portfolio link enabled
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#111315]/65">
              Controls whether your custom link from Portfolio is accessible when you share it.
            </p>
          </div>
          <input
            type="checkbox"
            checked={isPublicProfile}
            onChange={(e) => setIsPublicProfile(e.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0 accent-[#0F766E]"
          />
        </label>
      </section>

      {/* 3. Job Alert Notifications */}
      <section className="space-y-4 border border-[#111315]/15 bg-[#FFFFFF] p-6">
        <div className="flex items-center gap-2 border-b border-[#111315]/10 pb-3">
          <Bell className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#111315]">
            03 · Job Alert Preferences
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {ALERT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setAlertFrequency(opt.id)}
              className={cn(
                "cursor-pointer border px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors",
                alertFrequency === opt.id
                  ? "border-[#111315] bg-[#111315] text-[#F8F7F4]"
                  : "border-[#111315]/20 bg-white text-[#111315] hover:border-[#0F766E]"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#111315]">
            <span>Minimum Match Score for Alerts</span>
            <span className="font-mono text-[#0F766E]">{minScore}%</span>
          </div>
          <input
            type="range"
            min={50}
            max={95}
            step={5}
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
            className="w-full accent-[#0F766E]"
          />
        </div>

        <div className="pt-2">
          <button
            type="button"
            disabled={savingPrefs}
            onClick={savePreferences}
            className="inline-flex min-h-10 cursor-pointer items-center bg-[#0F766E] px-6 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] transition-colors hover:bg-[#111315] disabled:opacity-60"
          >
            {savingPrefs ? "Saving..." : "Save Privacy & Alerts"}
          </button>
        </div>
      </section>

      {/* 4. Language Preferences */}
      <section className="space-y-4 border border-[#111315]/15 bg-[#FFFFFF] p-6">
        <div className="flex items-center gap-2 border-b border-[#111315]/10 pb-3">
          <Globe className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#111315]">
            04 · Language Preference
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {LOCALE_OPTIONS.filter((o) => routing.locales.includes(o.code)).map(
            (opt) => {
              const active = opt.code === locale;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => handleLanguageSwitch(opt.code)}
                  className={cn(
                    "cursor-pointer border px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors",
                    active
                      ? "border-[#111315] bg-[#111315] text-[#F8F7F4]"
                      : "border-[#111315]/20 bg-white text-[#111315] hover:border-[#0F766E]"
                  )}
                >
                  {opt.label}
                </button>
              );
            }
          )}
        </div>
      </section>

      {/* 5. Export Data & Active Session */}
      <section className="flex flex-wrap items-center justify-between gap-4 border border-[#111315]/15 bg-[#FFFFFF] p-6">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#111315]">
            05 · Your Data & Session
          </h2>
          <p className="mt-1 text-xs text-[#111315]/65">
            Signed in as <span className="font-semibold">{user?.email}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={exportingData}
            onClick={handleExportData}
            className="inline-flex min-h-10 cursor-pointer items-center gap-2 border border-[#111315] bg-white px-4 text-xs font-bold uppercase tracking-wider text-[#111315] hover:bg-[#111315] hover:text-[#F8F7F4] disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{exportingData ? "Exporting..." : "Export My Data"}</span>
          </button>

          <button
            type="button"
            disabled={signingOut}
            onClick={handleSignOut}
            className="inline-flex min-h-10 cursor-pointer items-center gap-2 bg-[#111315] px-5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E] disabled:opacity-60"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{signingOut ? "Signing out..." : "Sign Out"}</span>
          </button>
        </div>
      </section>

      {/* 6. Danger Zone: Delete Account */}
      <section className="space-y-3 border border-rose-200 bg-rose-50/60 p-6">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-800">
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          <h2>Danger Zone · Delete Account</h2>
        </div>
        <p className="text-xs text-rose-900/80">
          Permanently remove your profile, saved jobs, applications, and skill history. Type{" "}
          <span className="font-mono font-bold">DELETE</span> to confirm.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={deleteConfirm}
            onChange={(e) => setDeleteConfirm(e.target.value)}
            placeholder="Type DELETE"
            className="h-10 w-44 border border-rose-300 bg-white px-3 text-xs font-mono text-[#111315] outline-none focus:border-rose-600"
          />
          <button
            type="button"
            disabled={deleting || deleteConfirm.trim() !== "DELETE"}
            onClick={handleDeleteAccount}
            className="inline-flex min-h-10 cursor-pointer items-center bg-rose-700 px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-rose-800 disabled:opacity-40"
          >
            {deleting ? "Deleting..." : "Delete Account"}
          </button>
        </div>
      </section>
    </div>
  );
}
