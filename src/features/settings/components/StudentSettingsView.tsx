"use client";

import {
  Globe,
  LogOut,
  Settings,
  ShieldCheck,
  UserCircle2,
} from "lucide-react";
import { useState } from "react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { signOut, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/server/i18n/locale";
import type { SettingsCopy } from "../copy";

const LOCALE_OPTIONS: Array<{ code: AppLocale; label: string }> = [
  { code: "fr", label: "Français (FR)" },
  { code: "en", label: "English (EN)" },
  { code: "ar", label: "العربية (AR)" },
];

/**
 * Clean, real account settings page styled in Skørd colors:
 * Account Identity, Language, Privacy Summary, Portfolio link, and Sign Out.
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

  const user = session?.user as
    | { name?: string; email?: string; role?: string }
    | undefined;

  function handleLanguageSwitch(nextLocale: AppLocale) {
    if (nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale });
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
          Manage your account identity, preferred language, privacy, and active session.
        </p>
      </header>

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
            Want to edit your education, governorate, languages, formations, or CV?
          </p>
          <Link
            href="/portfolio"
            className="inline-flex min-h-9 items-center border border-[#111315] bg-white px-4 text-xs font-bold uppercase tracking-wider text-[#111315] hover:bg-[#111315] hover:text-[#F8F7F4]"
          >
            Open Portfolio Wizard
          </Link>
        </div>
      </section>

      {/* 2. Language Preferences */}
      <section className="space-y-4 border border-[#111315]/15 bg-[#FFFFFF] p-6">
        <div className="flex items-center gap-2 border-b border-[#111315]/10 pb-3">
          <Globe className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#111315]">
            02 · Language Preference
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

      {/* 3. Privacy & Data Protection */}
      <section className="space-y-3 border border-[#111315]/15 bg-[#FFFFFF] p-6">
        <div className="flex items-center gap-2 border-b border-[#111315]/10 pb-3">
          <ShieldCheck className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#111315]">
            03 · Privacy & AI Fairness
          </h2>
        </div>

        <p className="text-xs leading-relaxed text-[#111315]/75">
          We never collect your CIN, street address, age, gender, or religion. AI opportunity matching only evaluates your declared and verified skills, education, languages, projects, and location preferences — and never auto-applies on your behalf.
        </p>
      </section>

      {/* 4. Session & Sign Out */}
      <section className="flex flex-wrap items-center justify-between gap-4 border border-[#111315]/15 bg-[#FFFFFF] p-6">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#111315]">
            04 · Active Session
          </h2>
          <p className="mt-1 text-xs text-[#111315]/65">
            Signed in as <span className="font-semibold">{user?.email}</span>
          </p>
        </div>

        <button
          type="button"
          disabled={signingOut}
          onClick={handleSignOut}
          className="inline-flex min-h-10 cursor-pointer items-center gap-2 border border-rose-300 bg-rose-50 px-5 text-xs font-bold uppercase tracking-wider text-rose-800 hover:bg-rose-700 hover:text-white disabled:opacity-60"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{signingOut ? "Signing out..." : "Sign Out"}</span>
        </button>
      </section>
    </div>
  );
}
