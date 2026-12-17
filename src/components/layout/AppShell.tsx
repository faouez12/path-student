"use client";

import {
  Briefcase,
  Compass,
  FolderGit2,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Settings,
  Shield,
  Sparkles,
  Swords,
  Users,
  X,
} from "lucide-react";
import { useLocale } from "next-intl";
import { type ReactNode, useEffect, useState } from "react";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { apiFetch } from "@/lib/api";
import { signOut, useSession } from "@/lib/auth-client";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

type ReadinessSummary = {
  readinessPct: number;
  dreamJob: { title: string } | null;
};

const LOCALE_LABELS: Record<AppLocale, string> = {
  fr: "FR",
  ar: "AR",
  en: "EN",
};

/**
 * Authenticated Skørd-styled top navigation shell (no left sidebar):
 * Smoked glass floating top bar + Readiness % indicator + NotificationBell + FR/AR/EN + Bone Cream canvas.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const activeLocale = useLocale() as AppLocale;
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();

  const [menuOpen, setMenuOpen] = useState(false);
  const [readiness, setReadiness] = useState<ReadinessSummary | null>(null);

  const user = session?.user as
    | { name?: string; role?: string }
    | undefined;
  const role = user?.role ?? "student";

  useEffect(() => {
    if (role !== "student" || !session?.user) return;
    let cancelled = false;
    apiFetch<ReadinessSummary>(`/api/student/readiness?locale=${activeLocale}`)
      .then((res) => {
        if (!cancelled) setReadiness(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeLocale, role, session?.user]);

  function handleLocaleChange(nextLocale: AppLocale) {
    if (nextLocale === activeLocale) return;
    setMenuOpen(false);
    router.replace(pathname, { locale: nextLocale });
  }

  async function handleSignOut() {
    await signOut();
    router.push("/login");
  }

  const navLinks =
    role === "company"
      ? [
          { label: "Dashboard", href: "/company", icon: LayoutDashboard },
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
          { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
          { label: "Jobs", href: "/jobs", icon: Compass },
          { label: "Roadmaps", href: "/roadmaps", icon: Map },
          { label: "Quests", href: "/quests", icon: Swords },
          { label: "AI Examiner", href: "/examiner", icon: Sparkles },
          { label: "Internships", href: "/internships", icon: Briefcase },
          { label: "Portfolio", href: "/portfolio", icon: FolderGit2 },
          { label: "Settings", href: "/settings", icon: Settings },
        ];

  return (
    <div className="min-h-screen bg-[#F6F2E5] pb-16 text-[#141210] lg:pb-12">
      {/* Top Smoked Glass Skørd Navigation Bar (Zero Left Sidebar) */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#141210]/90 text-[#F6F2E5] backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8">
          <div className="flex items-center gap-6">
            <Link
              href="/"
              className="font-[family-name:var(--font-display)] text-2xl font-bold lowercase tracking-[-0.03em] text-[#F6F2E5] hover:opacity-85"
            >
              path<span className="text-[#957D83]">/</span>student
            </Link>

            <nav aria-label="Portal Navigation" className="hidden items-center gap-1 lg:flex">
              {navLinks.map((item) => {
                const isActive =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.06em] transition-colors",
                      isActive
                        ? "bg-[#957D83] text-[#F6F2E5]"
                        : "text-[#F6F2E5]/70 hover:text-[#F6F2E5]"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {role === "student" && readiness && (
              <Link
                href="/gaps"
                className="hidden items-center gap-2 border border-white/15 bg-white/5 px-3 py-1 text-xs sm:inline-flex"
              >
                <span className="max-w-[120px] truncate text-[#F6F2E5]/75">
                  {readiness.dreamJob?.title ?? "Goal"}
                </span>
                <span className="font-mono font-bold text-[#957D83]">
                  {readiness.readinessPct}%
                </span>
              </Link>
            )}

            <div className="hidden items-center gap-1 border-e border-white/15 pe-3 text-[11px] font-semibold sm:flex">
              {routing.locales.map((locale) => (
                <button
                  key={locale}
                  type="button"
                  onClick={() => handleLocaleChange(locale)}
                  className={cn(
                    "cursor-pointer px-1.5 py-0.5",
                    locale === activeLocale
                      ? "text-[#F6F2E5] underline underline-offset-4"
                      : "text-[#F6F2E5]/50 hover:text-[#F6F2E5]"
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

            {session?.user ? (
              <button
                type="button"
                onClick={handleSignOut}
                aria-label="Sign out"
                className="hidden h-8 cursor-pointer items-center gap-1.5 border border-white/15 px-2.5 text-xs font-semibold text-[#F6F2E5]/85 hover:bg-white/10 sm:inline-flex"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <Link
                href="/login"
                className="bg-[#957D83] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] hover:opacity-90"
              >
                Sign in
              </Link>
            )}

            <button
              type="button"
              aria-label="Menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 text-[#F6F2E5] lg:hidden"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Panel */}
        {menuOpen && (
          <div className="border-t border-white/10 bg-[#141210] px-4 py-4 lg:hidden">
            <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex gap-2">
                {routing.locales.map((locale) => (
                  <button
                    key={locale}
                    type="button"
                    onClick={() => handleLocaleChange(locale)}
                    className={cn(
                      "cursor-pointer px-2 py-1 text-xs font-bold",
                      locale === activeLocale
                        ? "bg-[#957D83] text-[#F6F2E5]"
                        : "text-[#F6F2E5]/60"
                    )}
                  >
                    {LOCALE_LABELS[locale]}
                  </button>
                ))}
              </div>
              {session?.user && (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="text-xs font-semibold text-[#F6F2E5]/80 underline"
                >
                  Sign out
                </button>
              )}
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
                        ? "bg-[#957D83] text-[#F6F2E5]"
                        : "border border-white/10 text-[#F6F2E5]/80"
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
      </header>

      {/* Full-Width Warm Bone Cream Content Stage */}
      <main className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-8 lg:px-12">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      {role === "student" && (
        <nav
          aria-label="Mobile Bottom Navigation"
          className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-white/10 bg-[#141210]/95 py-1.5 text-[#F6F2E5] backdrop-blur-md lg:hidden"
        >
          {[
            { label: "Home", href: "/dashboard", icon: LayoutDashboard },
            { label: "Roadmaps", href: "/roadmaps", icon: Map },
            { label: "Quests", href: "/quests", icon: Swords },
            { label: "AI", href: "/examiner", icon: Sparkles },
            { label: "Jobs", href: "/jobs", icon: Compass },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium",
                  active ? "text-[#957D83]" : "text-[#F6F2E5]/65"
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
