"use client";

import { useLocale } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

export type SkordNavbarCopy = {
  menuLabel: string;
  closeLabel: string;
  contact: string;
  groupPortals: string;
  groupTracks: string;
  switchLanguage: string;
  links: {
    fields: string;
    demo: string;
    pricing: string;
    partners: string;
    login: string;
  };
  portals: {
    student: string;
    company: string;
    mentor: string;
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
 * Skord-inspired slim smoked-glass top bar with tall condensed dropdown panel (LTR & RTL safe).
 */
export function SkordNavbar({ copy }: { copy: SkordNavbarCopy }) {
  const activeLocale = useLocale() as AppLocale;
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
    <div
      ref={containerRef}
      className="fixed top-4 start-4 end-4 z-50 sm:top-6 sm:start-6 sm:end-auto sm:w-[468px]"
    >
      {/* Smoked Glass Top Bar (identical to Skørd's compact bar) */}
      <header className="flex h-12 items-center justify-between border border-white/10 bg-[#141210]/72 px-4 text-[#F6F2E5] shadow-lg backdrop-blur-xl">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="font-[family-name:var(--font-display)] text-2xl font-bold lowercase tracking-[-0.03em] text-[#F6F2E5] transition-opacity hover:opacity-85"
        >
          path<span className="text-[#957D83]">/</span>student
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
                      ? "text-[#F4EFE6] underline underline-offset-4"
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
            className="cursor-pointer font-[family-name:var(--font-display)] text-xl font-bold uppercase tracking-[-0.01em] text-[#F4EFE6] transition-opacity hover:opacity-80"
          >
            {open ? copy.closeLabel : copy.menuLabel}
          </button>
        </div>
      </header>

      {/* Smoked Glass Dropdown Panel with Tall Condensed Typography */}
      {open && (
        <nav
          aria-label="Primary"
          className="mt-2 border border-white/10 bg-[#141210]/88 p-6 text-[#F6F2E5] shadow-2xl backdrop-blur-2xl sm:p-7"
        >
          <div className="grid grid-cols-2 gap-6">
            {/* Primary Pages Column */}
            <div className="flex flex-col justify-between gap-6">
              <ul className="space-y-1.5 font-[family-name:var(--font-display)] text-[28px] font-bold uppercase leading-[1.06] tracking-[-0.02em] sm:text-[32px]">
                <li>
                  <Link
                    href="/roadmaps"
                    onClick={() => setOpen(false)}
                    className="block text-[#957D83] transition-opacity hover:opacity-80"
                  >
                    {copy.tracks.it}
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
                    href="/demo"
                    onClick={() => setOpen(false)}
                    className="block transition-opacity hover:opacity-65"
                  >
                    {copy.links.demo}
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
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="block transition-opacity hover:opacity-65"
                  >
                    {copy.links.login}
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

            {/* Secondary Portals & Tracks Column */}
            <div className="flex flex-col justify-between">
              <div>
                <p className="mb-2 text-xs font-medium text-white/60">
                  {copy.groupPortals}
                </p>
                <ul className="space-y-1 font-[family-name:var(--font-display)] text-2xl font-bold uppercase leading-[1.08] tracking-[-0.02em]">
                  <li>
                    <Link
                      href="/dashboard"
                      onClick={() => setOpen(false)}
                      className="block transition-opacity hover:opacity-65"
                    >
                      {copy.portals.student}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/company"
                      onClick={() => setOpen(false)}
                      className="block transition-opacity hover:opacity-65"
                    >
                      {copy.portals.company}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/mentor"
                      onClick={() => setOpen(false)}
                      className="block transition-opacity hover:opacity-65"
                    >
                      {copy.portals.mentor}
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="mt-6">
                <p className="mb-2 text-xs font-medium text-white/60">
                  {copy.groupTracks}
                </p>
                <ul className="space-y-1 font-[family-name:var(--font-display)] text-2xl font-bold uppercase leading-[1.08] tracking-[-0.02em]">
                  <li>
                    <Link
                      href="/roadmaps"
                      onClick={() => setOpen(false)}
                      className="block transition-opacity hover:opacity-65"
                    >
                      {copy.tracks.it}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/demo"
                      onClick={() => setOpen(false)}
                      className="block transition-opacity hover:opacity-65"
                    >
                      {copy.tracks.management}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/demo"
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
        </nav>
      )}
    </div>
  );
}
