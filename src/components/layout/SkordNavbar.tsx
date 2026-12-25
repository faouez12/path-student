"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { AccountMenuControl } from "@/components/layout/AccountMenuControl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export type SkordNavbarCopy = {
  menuLabel: string;
  closeLabel: string;
  contact: string;
  groupTracks: string;
  switchLanguage: string;
  links: {
    roadmaps: string;
    fields: string;
    pricing: string;
    partners: string;
    login: string;
    signup: string;
  };
  tracks: {
    it: string;
    management: string;
    economics: string;
  };
};

const LOCALE_LABELS: Record<AppLocale, string> = {
  fr: "FR",
  ar: "AR",
  en: "EN",
};

/**
 * Skord-style slim smoked-glass top bar with tall condensed dropdown panel (no Portal links, no demo link).
 */
export function SkordNavbar({ copy }: { copy: SkordNavbarCopy }) {
  const activeLocale = useLocale() as AppLocale;
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
      }
    }
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  function handleLocaleChange(nextLocale: AppLocale) {
    if (nextLocale === activeLocale) return;
    setOpen(false);
    router.replace(pathname, { locale: nextLocale });
  }

  return (
    <>
      <div
        ref={containerRef}
        className={cn(
          "fixed top-4 start-4 z-50 sm:top-6 sm:start-6 sm:end-auto sm:w-[430px]",
          session?.user ? "end-[68px]" : "end-4"
        )}
      >
        <header className="flex h-12 items-center justify-between border border-white/10 bg-[#111315]/72 px-4 text-[#F8F7F4] shadow-lg backdrop-blur-xl">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="font-[family-name:var(--font-display)] text-2xl font-bold lowercase tracking-[-0.03em] text-[#F8F7F4] transition-opacity hover:opacity-85"
        >
          skill<span className="text-[#0F766E]"> </span>bridge
        </Link>

        <div className="flex items-center gap-3.5">
          <div
            role="group"
            aria-label={copy.switchLanguage}
            className="flex items-center gap-1 border-e border-white/15 pe-3 text-[11px] font-semibold tracking-wider"
          >
            {routing.locales.map((locale) => {
              const isActive = locale === activeLocale;
              return (
                <button
                  key={locale}
                  type="button"
                  onClick={() => handleLocaleChange(locale)}
                  aria-pressed={isActive}
                  className={cn(
                    "cursor-pointer px-1 py-0.5 transition-colors",
                    isActive
                      ? "text-[#F8F7F4] underline underline-offset-4"
                      : "text-white/45 hover:text-white/85"
                  )}
                >
                  {LOCALE_LABELS[locale]}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
            className="cursor-pointer font-[family-name:var(--font-display)] text-xl font-bold uppercase tracking-[-0.01em] text-[#F8F7F4] transition-opacity hover:opacity-80"
          >
            {open ? copy.closeLabel : copy.menuLabel}
          </button>
        </div>
      </header>

      {open && (
        <nav
          aria-label="Primary"
          className="mt-2 border border-white/10 bg-[#111315]/90 p-6 text-[#F8F7F4] shadow-2xl backdrop-blur-2xl sm:p-7"
        >
          <div className="grid grid-cols-2 gap-6">
            {/* Primary Navigation */}
            <div className="flex flex-col justify-between gap-6">
              <ul className="space-y-1.5 font-[family-name:var(--font-display)] text-[26px] font-bold uppercase leading-[1.06] tracking-[-0.02em] sm:text-[30px]">
                {session?.user && (
                  <li>
                    <Link
                      href="/internships"
                      onClick={() => setOpen(false)}
                      className="block text-[#F8F7F4] underline decoration-[#0F766E] decoration-2 underline-offset-4 transition-opacity hover:opacity-80"
                    >
                      Jobs
                    </Link>
                  </li>
                )}
                <li>
                  <Link
                    href="/roadmaps"
                    onClick={() => setOpen(false)}
                    className="block text-[#0F766E] transition-opacity hover:opacity-80"
                  >
                    {copy.links.roadmaps}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/rooms"
                    onClick={() => setOpen(false)}
                    className="block text-[#5EEAD4] transition-opacity hover:opacity-80"
                  >
                    3D Rooms
                  </Link>
                </li>
                <li>
                  <Link
                    href="/fields"
                    onClick={() => setOpen(false)}
                    className="block transition-opacity hover:opacity-65"
                  >
                    {copy.links.fields}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/partners"
                    onClick={() => setOpen(false)}
                    className="block transition-opacity hover:opacity-65"
                  >
                    {copy.links.partners}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/pricing"
                    onClick={() => setOpen(false)}
                    className="block transition-opacity hover:opacity-65"
                  >
                    {copy.links.pricing}
                  </Link>
                </li>
              </ul>

              <a
                href={`mailto:${copy.contact}`}
                className="text-xs font-medium text-white/75 transition-colors hover:text-white"
              >
                {copy.contact}
              </a>
            </div>

            {/* Dedicated Tracks Column */}
            <div className="flex flex-col justify-between">
              <div>
                <p className="mb-2 text-xs font-medium text-white/60">
                  {copy.groupTracks}
                </p>
                <ul className="space-y-1.5 font-[family-name:var(--font-display)] text-2xl font-bold uppercase leading-[1.08] tracking-[-0.02em]">
                  <li>
                    <Link
                      href="/tracks/it"
                      onClick={() => setOpen(false)}
                      className="block transition-opacity hover:opacity-65"
                    >
                      {copy.tracks.it}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/tracks/management"
                      onClick={() => setOpen(false)}
                      className="block transition-opacity hover:opacity-65"
                    >
                      {copy.tracks.management}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/tracks/economics"
                      onClick={() => setOpen(false)}
                      className="block transition-opacity hover:opacity-65"
                    >
                      {copy.tracks.economics}
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {!session?.user && (
            <div className="mt-6 grid grid-cols-2 gap-2.5 border-t border-white/15 pt-5 sm:hidden">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center justify-center border border-white/25 bg-transparent px-4 text-xs font-bold uppercase tracking-[0.12em] text-[#F8F7F4] transition-colors hover:border-white hover:bg-white/10"
              >
                {copy.links.login}
              </Link>
              <Link
                href="/signup"
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center justify-center bg-[#0F766E] px-4 text-xs font-bold uppercase tracking-[0.12em] text-[#F8F7F4] transition-colors hover:bg-[#14b8a6] hover:text-[#111315]"
              >
                {copy.links.signup}
              </Link>
            </div>
          )}
        </nav>
      )}
      </div>

      {/* Top-Right Auth Buttons (desktop) / Circular Profile Avatar Menu (always) */}
      <div
        className={cn(
          "fixed top-4 end-4 z-50 sm:top-6 sm:end-6",
          !session?.user && "hidden sm:block"
        )}
      >
        <AccountMenuControl variant="floating" />
      </div>
    </>
  );
}
