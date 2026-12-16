"use client";

import { ArrowUpRight, ChevronDown, ChevronRight, Menu, Minus, X } from "lucide-react";
import { useLocale } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

type CapabilityItem = {
  title: string;
  highlight: boolean;
};

export type RoxNavbarCopy = {
  brandName: string;
  announcement: string;
  platform: string;
  fields: string;
  pricing: string;
  partners: string;
  resources: string;
  login: string;
  startNow: string;
  switchLanguage: string;
  mega: {
    cardTitle: string;
    cardCta: string;
    categoriesLabel: string;
    capabilitiesLabel: string;
    availableFor: string;
    portalStudent: string;
    portalCompany: string;
    portalMentor: string;
    portalUniversity: string;
    portalAdmin: string;
    categories: Array<{
      id: string;
      label: string;
      items: CapabilityItem[];
    }>;
  };
};

const LOCALE_LABELS: Record<AppLocale, string> = {
  fr: "FR",
  ar: "عربي",
  en: "EN",
};

/**
 * Interactive Rox-style dark frosted glass navbar with 3-column desktop mega-menu and full-screen mobile drawer.
 */
export function RoxNavbar({ copy }: { copy: RoxNavbarCopy }) {
  const activeLocale = useLocale() as AppLocale;
  const router = useRouter();
  const pathname = usePathname();

  const [openMenu, setOpenMenu] = useState<"platform" | "resources" | null>(null);
  const [activeCategoryId, setActiveCategoryId] = useState(
    copy.mega.categories[0]?.id ?? "overview"
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<
    "platform" | "resources" | null
  >("platform");

  const wrapperRef = useRef<HTMLDivElement>(null);

  const activeCategory =
    copy.mega.categories.find((c) => c.id === activeCategoryId) ??
    copy.mega.categories[0];

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    }
    function handleClickOutside(e: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(null);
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
    setOpenMenu(null);
    setMobileOpen(false);
    router.replace(pathname, { locale: nextLocale });
  }

  return (
    <div ref={wrapperRef} className="sticky top-0 z-50 w-full text-white">
      {/* Slim Top Announcement Strip (matching Rox's top band) */}
      <div className="border-b border-white/10 bg-[#0A0A0B] px-4 py-1.5 text-center text-[11px] font-medium tracking-wide text-white/80">
        {copy.announcement}
      </div>

      {/* Main Translucent Dark Navbar Row */}
      <header className="relative border-b border-white/10 bg-[#0C0C0E]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left: Rox-inspired 4-point star Logo + Inline Nav Items */}
          <div className="flex items-center gap-7">
            <Link
              href="/"
              onClick={() => {
                setOpenMenu(null);
                setMobileOpen(false);
              }}
              className="flex min-h-10 items-center gap-2.5 text-white"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 text-white"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 1L14.6 9.4L23 12L14.6 14.6L12 23L9.4 14.6L1 12L9.4 9.4L12 1Z" />
              </svg>
              <span className="text-sm font-bold uppercase tracking-[0.12em]">
                {copy.brandName}
              </span>
            </Link>

            <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
              <button
                type="button"
                aria-expanded={openMenu === "platform"}
                onClick={() =>
                  setOpenMenu((prev) =>
                    prev === "platform" ? null : "platform"
                  )
                }
                className={cn(
                  "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[2px] px-3 text-[13px] font-medium transition-colors",
                  openMenu === "platform"
                    ? "bg-white/15 text-white"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                )}
              >
                <span>{copy.platform}</span>
                {openMenu === "platform" ? (
                  <Minus className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
                ) : (
                  <ChevronDown
                    className="h-3.5 w-3.5 opacity-70"
                    aria-hidden="true"
                  />
                )}
              </button>

              <Link
                href="/fields"
                className="inline-flex h-9 items-center rounded-[2px] px-3 text-[13px] font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                {copy.fields}
              </Link>

              <Link
                href="/pricing"
                className="inline-flex h-9 items-center rounded-[2px] px-3 text-[13px] font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                {copy.pricing}
              </Link>

              <Link
                href="/partners"
                className="inline-flex h-9 items-center rounded-[2px] px-3 text-[13px] font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                {copy.partners}
              </Link>

              <button
                type="button"
                aria-expanded={openMenu === "resources"}
                onClick={() =>
                  setOpenMenu((prev) =>
                    prev === "resources" ? null : "resources"
                  )
                }
                className={cn(
                  "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[2px] px-3 text-[13px] font-medium transition-colors",
                  openMenu === "resources"
                    ? "bg-white/15 text-white"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                )}
              >
                <span>{copy.resources}</span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 opacity-70 transition-transform duration-150",
                    openMenu === "resources" && "rotate-180"
                  )}
                  aria-hidden="true"
                />
              </button>
            </nav>
          </div>

          {/* Right: Language Switcher + Sharp Rectangular Auth/CTA Buttons (matching Rox) */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <div
              role="group"
              aria-label={copy.switchLanguage}
              className="inline-flex items-center rounded-[2px] border border-white/15 bg-white/5 p-0.5"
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
                      "cursor-pointer rounded-[2px] px-2 py-1 text-[11px] font-semibold transition-colors",
                      isActive
                        ? "bg-white/20 text-white"
                        : "text-white/60 hover:text-white"
                    )}
                  >
                    {LOCALE_LABELS[locale]}
                  </button>
                );
              })}
            </div>

            <Link
              href="/login"
              className="inline-flex h-9 items-center rounded-[2px] border border-white/25 px-4 text-xs font-medium text-white transition-colors hover:border-white/50 hover:bg-white/5"
            >
              {copy.login}
            </Link>

            <Link
              href="/demo"
              className="inline-flex h-9 items-center rounded-[2px] bg-white px-4 text-xs font-semibold text-[#0A0A0B] transition-colors hover:bg-white/90"
            >
              {copy.startNow}
            </Link>
          </div>

          {/* Mobile Menu Trigger (matching Rox mobile header) */}
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-[2px] text-white hover:bg-white/10 lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Desktop 3-Column Dark Frosted Mega-Menu (Platform Open) */}
        {openMenu === "platform" && (
          <div className="absolute inset-x-0 top-full hidden px-4 pt-3 lg:block sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-5xl overflow-hidden rounded-[2px] border border-white/15 bg-[#161514]/90 shadow-2xl backdrop-blur-2xl">
              {/* Left Featured Lit Card (matching Rox's lit curve left card) */}
              <div className="relative flex w-[250px] shrink-0 flex-col justify-between overflow-hidden border-e border-white/10 bg-[#0B0B0C] p-6">
                {/* Warm/Gold architectural luminous arc light inspired by Rox */}
                <svg
                  viewBox="0 0 260 320"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-90"
                >
                  <defs>
                    <radialGradient id="roxGlow" cx="65%" cy="55%" r="65%">
                      <stop offset="0%" stopColor="#F5D08A" stopOpacity="0.65" />
                      <stop offset="45%" stopColor="#8A6B3F" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <rect width="260" height="320" fill="url(#roxGlow)" />
                  <path
                    d="M-20,60 Q170,130 220,330"
                    fill="none"
                    stroke="#FDE6B8"
                    strokeOpacity="0.65"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M15,40 Q195,120 250,330"
                    fill="none"
                    stroke="#E5C07B"
                    strokeOpacity="0.25"
                    strokeWidth="1"
                  />
                </svg>

                <p className="relative z-10 text-xl font-medium leading-snug tracking-tight text-white">
                  {copy.mega.cardTitle}
                </p>

                <Link
                  href="/demo"
                  onClick={() => setOpenMenu(null)}
                  className="relative z-10 inline-flex h-9 w-full items-center justify-center rounded-[2px] bg-white px-4 text-xs font-semibold text-[#0A0A0B] transition-colors hover:bg-white/90"
                >
                  {copy.mega.cardCta}
                </Link>
              </div>

              {/* Middle Categories + Right Capabilities + Bottom Access Links */}
              <div className="flex flex-1 flex-col">
                <div className="grid flex-1 grid-cols-12">
                  {/* Categories Column */}
                  <div className="col-span-4 border-e border-white/10 p-5">
                    <p className="mb-3 px-2.5 text-[11px] font-medium text-white/45">
                      {copy.mega.categoriesLabel}
                    </p>
                    <ul className="space-y-1">
                      {copy.mega.categories.map((cat) => {
                        const isActive = cat.id === activeCategory?.id;
                        return (
                          <li key={cat.id}>
                            <button
                              type="button"
                              onMouseEnter={() => setActiveCategoryId(cat.id)}
                              onClick={() => setActiveCategoryId(cat.id)}
                              className={cn(
                                "w-full cursor-pointer rounded-[2px] px-2.5 py-2 text-start text-xs font-medium transition-colors",
                                isActive
                                  ? "bg-white/12 text-white"
                                  : "text-white/75 hover:bg-white/5 hover:text-white"
                              )}
                            >
                              {cat.label}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {/* Capabilities 2-Column List */}
                  <div className="col-span-8 p-5">
                    <p className="mb-3 text-[11px] font-medium text-white/45">
                      {copy.mega.capabilitiesLabel}
                    </p>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-2.5">
                      {(activeCategory?.items ?? []).map((item) => (
                        <Link
                          key={item.title}
                          href="/demo"
                          onClick={() => setOpenMenu(null)}
                          className={cn(
                            "group flex items-center gap-1.5 text-xs transition-colors",
                            item.highlight
                              ? "font-semibold text-white"
                              : "font-normal text-white/65 hover:text-white"
                          )}
                        >
                          {item.highlight ? (
                            <ChevronRight
                              className="h-3 w-3 shrink-0 text-white/80 rtl:rotate-180"
                              aria-hidden="true"
                            />
                          ) : null}
                          <span className="truncate">{item.title}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bottom Quick Portals Bar (matching Rox's "Platforms / Available via" strip) */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 px-5 py-3 text-[11px]">
                  <span className="text-white/45">{copy.mega.availableFor}</span>
                  {[
                    { label: copy.mega.portalStudent, href: "/dashboard" },
                    { label: copy.mega.portalCompany, href: "/company" },
                    { label: copy.mega.portalMentor, href: "/mentor" },
                    { label: copy.mega.portalUniversity, href: "/university" },
                    { label: copy.mega.portalAdmin, href: "/admin" },
                  ].map((portal) => (
                    <Link
                      key={portal.href}
                      href={portal.href}
                      onClick={() => setOpenMenu(null)}
                      className="inline-flex items-center gap-0.5 font-medium text-white/85 transition-colors hover:text-white"
                    >
                      <span>{portal.label}</span>
                      <ArrowUpRight
                        className="h-3 w-3 opacity-60 rtl:-scale-x-100"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Compact Resources Popover (Desktop) */}
        {openMenu === "resources" && (
          <div className="absolute inset-x-0 top-full hidden px-4 pt-3 lg:block sm:px-6 lg:px-8">
            <div className="mx-auto max-w-md overflow-hidden rounded-[2px] border border-white/15 bg-[#161514]/92 p-4 shadow-2xl backdrop-blur-2xl">
              <div className="grid gap-2">
                <Link
                  href="/demo"
                  onClick={() => setOpenMenu(null)}
                  className="flex items-center justify-between rounded-[2px] px-3 py-2 text-xs font-medium text-white/85 hover:bg-white/10 hover:text-white"
                >
                  <span>{copy.mega.cardCta}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-60 rtl:-scale-x-100" />
                </Link>
                <Link
                  href="/partners"
                  onClick={() => setOpenMenu(null)}
                  className="flex items-center justify-between rounded-[2px] px-3 py-2 text-xs font-medium text-white/85 hover:bg-white/10 hover:text-white"
                >
                  <span>{copy.partners}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-60 rtl:-scale-x-100" />
                </Link>
                <Link
                  href="/pricing"
                  onClick={() => setOpenMenu(null)}
                  className="flex items-center justify-between rounded-[2px] px-3 py-2 text-xs font-medium text-white/85 hover:bg-white/10 hover:text-white"
                >
                  <span>{copy.pricing}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-60 rtl:-scale-x-100" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Full-Screen Pitch-Black Mobile Menu (exact match to rox-mobile.png) */}
      {mobileOpen && (
        <div className="fixed inset-x-0 bottom-0 top-[97px] z-50 flex flex-col justify-between bg-[#070708] px-6 py-6 text-white lg:hidden">
          <div className="space-y-4 overflow-y-auto">
            <div>
              <button
                type="button"
                onClick={() =>
                  setMobileExpanded((prev) =>
                    prev === "platform" ? null : "platform"
                  )
                }
                className="flex w-full cursor-pointer items-center justify-between py-2 text-start text-xl font-normal text-white"
              >
                <span>{copy.platform}</span>
                <ChevronDown
                  className={cn(
                    "h-5 w-5 text-white/70 transition-transform",
                    mobileExpanded === "platform" && "rotate-180"
                  )}
                />
              </button>
              {mobileExpanded === "platform" && (
                <div className="mt-2 space-y-2 border-s border-white/15 ps-4">
                  {copy.mega.categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href="/demo"
                      onClick={() => setMobileOpen(false)}
                      className="block py-1 text-sm text-white/70 hover:text-white"
                    >
                      {cat.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/fields"
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-xl font-normal text-white/90 hover:text-white"
            >
              {copy.fields}
            </Link>
            <Link
              href="/pricing"
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-xl font-normal text-white/90 hover:text-white"
            >
              {copy.pricing}
            </Link>
            <Link
              href="/partners"
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-xl font-normal text-white/90 hover:text-white"
            >
              {copy.partners}
            </Link>

            <div>
              <button
                type="button"
                onClick={() =>
                  setMobileExpanded((prev) =>
                    prev === "resources" ? null : "resources"
                  )
                }
                className="flex w-full cursor-pointer items-center justify-between py-2 text-start text-xl font-normal text-white"
              >
                <span>{copy.resources}</span>
                <ChevronDown
                  className={cn(
                    "h-5 w-5 text-white/70 transition-transform",
                    mobileExpanded === "resources" && "rotate-180"
                  )}
                />
              </button>
              {mobileExpanded === "resources" && (
                <div className="mt-2 space-y-2 border-s border-white/15 ps-4">
                  <Link
                    href="/demo"
                    onClick={() => setMobileOpen(false)}
                    className="block py-1 text-sm text-white/70 hover:text-white"
                  >
                    {copy.mega.cardCta}
                  </Link>
                </div>
              )}
            </div>

            {/* Clean Mobile Language Selector */}
            <div className="pt-4">
              <div
                role="group"
                aria-label={copy.switchLanguage}
                className="inline-flex items-center rounded-[2px] border border-white/15 bg-white/5 p-0.5"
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
                        "min-h-9 min-w-11 cursor-pointer rounded-[2px] px-3 text-xs font-semibold transition-colors",
                        isActive
                          ? "bg-white/20 text-white"
                          : "text-white/60 hover:text-white"
                      )}
                    >
                      {LOCALE_LABELS[locale]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Pinned Bottom Dual Rectangular CTAs (matching rox-mobile.png) */}
          <div className="grid grid-cols-2 gap-3 pt-4">
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="flex h-12 items-center justify-center rounded-[2px] border border-white/25 text-sm font-medium text-white hover:bg-white/5"
            >
              {copy.login}
            </Link>
            <Link
              href="/demo"
              onClick={() => setMobileOpen(false)}
              className="flex h-12 items-center justify-center rounded-[2px] bg-white text-sm font-semibold text-[#0A0A0B] hover:bg-white/90"
            >
              {copy.startNow}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
