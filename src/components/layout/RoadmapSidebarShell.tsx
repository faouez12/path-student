"use client";

import {
  Briefcase,
  Compass,
  FolderGit2,
  Home,
  Map,
  Menu,
  PlaySquare,
  Sparkles,
  X,
} from "lucide-react";
import { useLocale } from "next-intl";
import { type ReactNode, useState } from "react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

export type RoadmapSidebarCopy = {
  brandName: string;
  home: string;
  roadmaps: string;
  aiTutor: string;
  courses: string;
  internships: string;
  portfolio: string;
  promoTitle: string;
  promoDesc: string;
  promoCta: string;
  login: string;
  switchLanguage: string;
};

const LOCALE_LABELS: Record<AppLocale, string> = {
  fr: "FR",
  ar: "عربي",
  en: "EN",
};

/**
 * Persistent left navigation rail inspired directly by roadmap.sh (desktop sidebar + mobile drawer).
 */
export function RoadmapSidebarShell({
  copy,
  children,
}: {
  copy: RoadmapSidebarCopy;
  children: ReactNode;
}) {
  const activeLocale = useLocale() as AppLocale;
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function handleLocaleChange(nextLocale: AppLocale) {
    if (nextLocale === activeLocale) return;
    setMobileMenuOpen(false);
    router.replace(pathname, { locale: nextLocale });
  }

  const navItems = [
    { label: copy.home, href: "/", icon: Home, active: pathname === "/" },
    {
      label: copy.roadmaps,
      href: "/roadmaps",
      icon: Map,
      active: pathname.startsWith("/roadmaps"),
    },
    { label: copy.aiTutor, href: "/demo", icon: Sparkles, active: false },
    { label: copy.courses, href: "/roadmaps/frontend-developer", icon: PlaySquare, active: false },
    { label: copy.internships, href: "/internships", icon: Briefcase, active: false },
    { label: copy.portfolio, href: "/login", icon: FolderGit2, active: false },
  ];

  const sidebarBody = (
    <div className="flex h-full flex-col justify-between p-3.5 text-slate-300">
      <div>
        {/* Brand Row + Compact Language Switcher */}
        <div className="mb-4 flex items-center justify-between gap-2 px-1.5">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#0F172A]">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-bold tracking-tight">
              {copy.brandName}
            </span>
          </Link>
        </div>

        {/* Always-Visible FR / AR (RTL) / EN Switcher */}
        <div
          role="group"
          aria-label={copy.switchLanguage}
          className="mb-4 grid grid-cols-3 gap-1 rounded-lg border border-slate-800 bg-[#090E1A] p-1"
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
                  "cursor-pointer rounded-md py-1 text-[11px] font-semibold transition-colors",
                  isActive
                    ? "bg-slate-800 text-white"
                    : "text-slate-400 hover:text-white"
                )}
              >
                {LOCALE_LABELS[locale]}
              </button>
            );
          })}
        </div>

        {/* Navigation Links */}
        <nav aria-label="Sidebar Navigation" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isAnchor = item.href.startsWith("/#");
            const linkClass = cn(
              "flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors",
              item.active
                ? "bg-slate-800/80 text-white"
                : "text-slate-400 hover:bg-slate-800/45 hover:text-white"
            );

            if (isAnchor) {
              return (
                <a
                  key={item.label}
                  href={item.href.slice(1)}
                  onClick={() => setMobileMenuOpen(false)}
                  className={linkClass}
                >
                  <Icon className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <span>{item.label}</span>
                </a>
              );
            }

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={linkClass}
              >
                <Icon className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Mauve Highlight Card (Skørd Mauve #957D83 accent) */}
      <div className="space-y-2.5 pt-4">
        <div className="rounded-xl bg-[#957D83] p-3.5 text-[#F6F2E5]">
          <p className="text-xs font-extrabold uppercase tracking-wide">
            ⚡ {copy.promoTitle}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#F6F2E5]/90">
            {copy.promoDesc}
          </p>
          <Link
            href="/demo"
            onClick={() => setMobileMenuOpen(false)}
            className="mt-3 flex h-9 w-full items-center justify-center rounded-lg bg-[#141210] text-xs font-semibold text-[#F6F2E5] transition-opacity hover:opacity-90"
          >
            {copy.promoCta}
          </Link>
        </div>

        <Link
          href="/login"
          onClick={() => setMobileMenuOpen(false)}
          className="flex h-9 w-full items-center justify-center rounded-lg border border-white/10 bg-[#1B1815] text-xs font-semibold text-[#F6F2E5]/85 transition-colors hover:border-white/25 hover:text-[#F6F2E5]"
        >
          {copy.login}
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#141210] text-[#F6F2E5] lg:flex">
      {/* Desktop Left Sidebar Rail */}
      <aside className="hidden w-[236px] shrink-0 border-e border-white/10 bg-[#141210] lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarBody}
      </aside>

      {/* Mobile Compact Header Bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-white/10 bg-[#141210]/95 px-4 backdrop-blur-md lg:hidden">
        <Link href="/" className="flex items-center gap-2 text-[#F6F2E5]">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F6F2E5] text-[#141210]">
            <Compass className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-sm font-bold">{copy.brandName}</span>
        </Link>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-white/15 bg-[#1B1815] p-0.5">
            {routing.locales.map((locale) => (
              <button
                key={locale}
                type="button"
                onClick={() => handleLocaleChange(locale)}
                className={cn(
                  "cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold",
                  locale === activeLocale ? "bg-[#957D83] text-[#F6F2E5]" : "text-[#F6F2E5]/60"
                )}
              >
                {LOCALE_LABELS[locale]}
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-label="Menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[#F6F2E5] hover:bg-white/10"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-14 z-40 overflow-y-auto bg-[#141210] lg:hidden">
          {sidebarBody}
        </div>
      )}

      {/* Main Content Stage (Skørd Warm Bone Cream #F6F2E5) */}
      <main className="min-w-0 flex-1 bg-[#F6F2E5] text-[#141210]">{children}</main>
    </div>
  );
}
