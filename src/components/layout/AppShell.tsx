"use client";

import {
  Briefcase,
  Compass,
  FolderGit2,
  LayoutDashboard,
  Map,
  Menu,
  Settings,
  Shield,
  Sparkles,
  Swords,
  Users,
  X,
} from "lucide-react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { type ReactNode, useState } from "react";
import { AccountMenuControl } from "@/components/layout/AccountMenuControl";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { useSession } from "@/lib/auth-client";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

const LOCALE_LABELS: Record<AppLocale, string> = {
  fr: "FR",
  ar: "AR",
  en: "EN",
};

/**
 * Authenticated Skørd LEFT sidebar shell (keeps public top navbar untouched):
 * Clean student workspace without Dashboard tracker, Quests, AI Examiner, or Goal % pill.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const activeLocale = useLocale() as AppLocale;
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);

  const user = session?.user as
    | { name?: string; role?: string }
    | undefined;
  const role = user?.role ?? "student";

  function handleLocaleChange(nextLocale: AppLocale) {
    if (nextLocale === activeLocale) return;
    setMenuOpen(false);
    router.replace(pathname, { locale: nextLocale });
  }

  const navLinks =
    role === "company"
      ? [
          { label: "Company Hub", href: "/company", icon: LayoutDashboard },
          { label: "Offers", href: "/company/offers", icon: Briefcase },
          { label: "Candidates", href: "/company/candidates", icon: Users },
          { label: "Pipeline", href: "/company/pipeline", icon: Swords },
        ]
      : role === "mentor"
        ? [
            { label: "Review Queue", href: "/mentor", icon: Shield },
            { label: "Q&A Inbox", href: "/mentor/questions", icon: Sparkles },
            { label: "Earnings", href: "/mentor/earnings", icon: Briefcase },
          ]
        : role === "university_admin"
          ? [
              { label: "Analytics", href: "/university", icon: LayoutDashboard },
              { label: "Students", href: "/university/students", icon: Users },
            ]
          : role === "admin"
            ? [
                { label: "Overview", href: "/admin", icon: LayoutDashboard },
                { label: "Content CMS", href: "/admin/content", icon: Map },
                { label: "Users", href: "/admin/users", icon: Users },
              ]
            : [
                { label: "Jobs", href: "/internships", icon: Briefcase },
                { label: "Dream Job", href: "/jobs", icon: Compass },
                { label: "Roadmaps", href: "/roadmaps", icon: Map },
                { label: "3D Rooms", href: "/rooms", icon: Users },
                { label: "Portfolio", href: "/portfolio", icon: FolderGit2 },
                { label: "Settings", href: "/settings", icon: Settings },
              ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7F4] text-[#111315] lg:flex-row">
      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-e border-white/10 bg-[#111315] text-[#F8F7F4] lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="flex flex-col p-5">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2.5 font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.02em] text-[#F8F7F4] hover:opacity-85"
          >
            <Image
              src="/images/skillbridge-logo-light.png"
              alt="Skill Bridge logo"
              width={32}
              height={22}
              priority
              className="h-[21px] w-auto object-contain"
            />
            <span>Skill Bridge</span>
          </Link>

          <nav aria-label="Workspace Navigation" className="space-y-1.5">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3.5 py-2.5 text-xs font-bold uppercase tracking-[0.08em] transition-colors",
                    isActive
                      ? "bg-[#0F766E] text-[#F8F7F4]"
                      : "text-[#F8F7F4]/70 hover:bg-white/5 hover:text-[#F8F7F4]"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer: Language, Notifications & Account */}
        <div className="space-y-4 border-t border-white/10 p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 text-[11px] font-semibold">
              {routing.locales.map((locale) => (
                <button
                  key={locale}
                  type="button"
                  onClick={() => handleLocaleChange(locale)}
                  className={cn(
                    "cursor-pointer px-2 py-1",
                    locale === activeLocale
                      ? "bg-white/10 text-[#F8F7F4]"
                      : "text-[#F8F7F4]/50 hover:text-[#F8F7F4]"
                  )}
                >
                  {LOCALE_LABELS[locale]}
                </button>
              ))}
            </div>
            <NotificationBell
              emptyLabel="No notifications yet."
              markAllLabel="Mark all read"
            />
          </div>

          <div className="flex items-center justify-between border-t border-white/10 pt-3">
            <span className="truncate text-xs text-[#F8F7F4]/70">
              {user?.name || "Account"}
            </span>
            <AccountMenuControl variant="inline" />
          </div>
        </div>
      </aside>

      {/* Mobile Compact Header */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-white/10 bg-[#111315]/95 px-4 text-[#F8F7F4] backdrop-blur-xl lg:hidden">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-[family-name:var(--font-display)] text-xl font-bold tracking-[-0.02em] text-[#F8F7F4]"
        >
          <Image
            src="/images/skillbridge-logo-light.png"
            alt="Skill Bridge logo"
            width={28}
            height={19}
            priority
            className="h-[18px] w-auto object-contain"
          />
          <span>Skill Bridge</span>
        </Link>
        <div className="flex items-center gap-2">
          <NotificationBell
            emptyLabel="No notifications yet."
            markAllLabel="Mark all read"
          />
          <AccountMenuControl variant="inline" />
          <button
            type="button"
            aria-label="Menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 text-[#F8F7F4]"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Slide-Down Drawer */}
      {menuOpen && (
        <div className="border-b border-white/10 bg-[#111315] px-4 py-4 text-[#F8F7F4] lg:hidden">
          <div className="mb-3 flex gap-2 border-b border-white/10 pb-3">
            {routing.locales.map((locale) => (
              <button
                key={locale}
                type="button"
                onClick={() => handleLocaleChange(locale)}
                className={cn(
                  "cursor-pointer px-2.5 py-1 text-xs font-bold",
                  locale === activeLocale
                    ? "bg-[#0F766E] text-[#F8F7F4]"
                    : "text-[#F8F7F4]/60"
                )}
              >
                {LOCALE_LABELS[locale]}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "flex min-h-10 items-center gap-2 px-3 text-xs font-bold uppercase tracking-wider",
                    active
                      ? "bg-[#0F766E] text-[#F8F7F4]"
                      : "border border-white/10 text-[#F8F7F4]/80"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Content Stage */}
      <main className="min-w-0 flex-1 px-4 py-8 pb-20 sm:px-8 lg:px-10 lg:pb-10">
        <div className="mx-auto max-w-[1280px]">{children}</div>
      </main>

      {/* Clean 5-Tab Mobile Bottom Nav */}
      {role === "student" && (
        <nav
          aria-label="Mobile Bottom Navigation"
          className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-white/10 bg-[#111315]/95 py-1.5 text-[#F8F7F4] backdrop-blur-md lg:hidden"
        >
          {navLinks.map((tab) => {
            const Icon = tab.icon;
            const active =
              pathname === tab.href || pathname.startsWith(`${tab.href}/`);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium",
                  active ? "text-[#0F766E]" : "text-[#F8F7F4]/65"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
