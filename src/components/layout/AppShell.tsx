"use client";

import {
  Briefcase,
  Compass,
  FolderGit2,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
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
  ar: "عربي",
  en: "EN",
};

/**
 * Authenticated role-aware shell matching roadmap.sh dark rail + crisp white rounded content canvas,
 * featuring live Student Readiness % pill, NotificationBell, FR/AR/EN RTL switcher, and mobile bottom nav.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const activeLocale = useLocale() as AppLocale;
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();

  const [mobileOpen, setMobileOpen] = useState(false);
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
    setMobileOpen(false);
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
          { label: "Portfolio & CV", href: "/portfolio", icon: FolderGit2 },
        ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-3.5 text-slate-300">
      <div>
        <div className="mb-4 flex items-center justify-between gap-2 px-1.5">
          <Link href="/" className="flex items-center gap-2 text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#0F172A]">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-bold tracking-tight">PathStudent</span>
          </Link>
        </div>

        <div className="mb-4 grid grid-cols-3 gap-1 rounded-lg border border-slate-800 bg-[#090E1A] p-1">
          {routing.locales.map((locale) => (
            <button
              key={locale}
              type="button"
              onClick={() => handleLocaleChange(locale)}
              className={cn(
                "cursor-pointer rounded-md py-1 text-[11px] font-semibold transition-colors",
                locale === activeLocale
                  ? "bg-slate-800 text-white"
                  : "text-slate-400 hover:text-white"
              )}
            >
              {LOCALE_LABELS[locale]}
            </button>
          ))}
        </div>

        {/* Live Student Readiness % Pill always visible */}
        {role === "student" && readiness && (
          <div className="mb-4 rounded-xl border border-slate-800 bg-[#0F172A] p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="truncate font-medium text-slate-300">
                {readiness.dreamJob?.title ?? "Set Dream Job"}
              </span>
              <span
                className={cn(
                  "font-mono font-bold",
                  readiness.readinessPct >= 70
                    ? "text-emerald-400"
                    : "text-indigo-400"
                )}
              >
                {readiness.readinessPct}%
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  readiness.readinessPct >= 70
                    ? "bg-emerald-500"
                    : "bg-indigo-500"
                )}
                style={{ width: `${readiness.readinessPct}%` }}
              />
            </div>
          </div>
        )}

        <nav aria-label="App Navigation" className="space-y-1">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-slate-800/80 text-white"
                    : "text-slate-400 hover:bg-slate-800/45 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4 shrink-0 text-slate-400" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-slate-800/80 pt-3">
        {session?.user ? (
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">
                {user?.name}
              </p>
              <p className="truncate font-mono text-[10px] uppercase text-slate-500">
                {role}
              </p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <Link
            href="/login"
            className="flex h-9 w-full items-center justify-center rounded-lg bg-indigo-600 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Sign in
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0D1322] pb-16 text-slate-100 lg:flex lg:pb-0">
      <aside className="hidden w-[236px] shrink-0 border-e border-slate-800/80 bg-[#0B101D] lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact Top Bar with Notifications & Readiness */}
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-slate-800/80 bg-[#0B101D]/95 px-4 backdrop-blur-md">
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              aria-label="Menu"
              onClick={() => setMobileOpen((o) => !o)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <span className="text-sm font-bold text-white">PathStudent</span>
          </div>

          <div className="hidden items-center gap-2 text-xs text-slate-400 lg:flex">
            {role === "student" && readiness && (
              <span className="font-mono">
                Readiness: <strong className="text-white">{readiness.readinessPct}%</strong>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <NotificationBell
              emptyLabel="No notifications yet."
              markAllLabel="Mark all read"
            />
          </div>
        </header>

        {mobileOpen && (
          <div className="fixed inset-0 top-14 z-40 overflow-y-auto bg-[#0B101D] lg:hidden">
            {sidebarContent}
          </div>
        )}

        <main className="min-w-0 flex-1 p-3 sm:p-5 lg:p-6">
          <div className="min-h-[calc(100vh-7rem)] rounded-2xl bg-white p-5 text-slate-900 shadow-2xl sm:p-8">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Nav (<= 5 Student tabs on < lg) */}
      {role === "student" && (
        <nav
          aria-label="Mobile Bottom Navigation"
          className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-slate-800 bg-[#0B101D]/95 py-1.5 backdrop-blur-md lg:hidden"
        >
          {[
            { label: "Home", href: "/dashboard", icon: LayoutDashboard },
            { label: "Maps", href: "/roadmaps", icon: Map },
            { label: "Quests", href: "/quests", icon: Swords },
            { label: "AI", href: "/examiner", icon: Sparkles },
            { label: "Jobs", href: "/internships", icon: Briefcase },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium",
                  active ? "text-white" : "text-slate-400"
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
