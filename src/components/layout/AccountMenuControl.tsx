"use client";

import {
  Briefcase,
  FolderGit2,
  LayoutDashboard,
  LogOut,
  Settings,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { signOut, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export function getRoleDashboardHref(role?: string): string {
  if (role === "admin") return "/admin";
  if (role === "company") return "/company";
  if (role === "mentor") return "/mentor";
  if (role === "university_admin") return "/university";
  return "/internships";
}

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]![0]}${parts[1]![0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

/**
 * Top-right Auth / Account control shared across Public and Authenticated navbars:
 * - Signed out: compact Sign in + Sign up pills
 * - Signed in: circular profile avatar button (photo or monogram) + interactive dropdown menu
 */
export function AccountMenuControl({
  variant = "floating",
  menuPlacement = "down",
}: {
  variant?: "floating" | "inline";
  menuPlacement?: "down" | "sidebar";
}) {
  const t = useTranslations("accountMenu");
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [menuOpen, setMenuOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    function onMouseDown(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, []);

  async function handleSignOut() {
    setMenuOpen(false);
    await signOut();
    router.push("/login");
    router.refresh();
  }

  const user = session?.user as
    | { name?: string | null; email?: string | null; image?: string | null; role?: string }
    | undefined;

  if (isPending) {
    return (
      <div className="flex items-center gap-2" aria-hidden="true">
        <div className="h-9 w-20 animate-pulse bg-[#111315]/40 backdrop-blur-md" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className={cn(
            "inline-flex h-10 items-center px-3.5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] transition-colors",
            variant === "floating"
              ? "border border-white/15 bg-[#111315]/72 shadow-lg backdrop-blur-xl hover:border-[#0F766E]"
              : "border border-white/20 bg-white/5 hover:border-[#0F766E]"
          )}
        >
          {t("signIn")}
        </Link>
        <Link
          href="/signup"
          className="inline-flex h-10 items-center bg-[#0F766E] px-3.5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] shadow-lg transition-colors hover:bg-[#F8F7F4] hover:text-[#111315]"
        >
          {t("signUp")}
        </Link>
      </div>
    );
  }

  const role = user.role ?? "student";
  const roleLabel =
    role === "mentor"
      ? t("roles.mentor")
      : role === "company"
        ? t("roles.company")
        : role === "university_admin"
          ? t("roles.university_admin")
          : role === "admin"
            ? t("roles.admin")
            : t("roles.student");

  const dashboardHref = getRoleDashboardHref(role);
  const showAvatarPhoto = Boolean(user.image) && !imgError;
  const initials = getInitials(user.name, user.email);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setMenuOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label={user.name || user.email || "Account menu"}
        className={cn(
          "relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-[#0F766E] bg-[#0F766E] text-xs font-bold text-[#F8F7F4] shadow-lg transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8F7F4]",
          menuOpen && "ring-2 ring-[#F8F7F4]"
        )}
      >
        {showAvatarPhoto ? (
          <img
            src={user.image!}
            alt={user.name ?? "Profile"}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full rounded-full object-cover"
          />
        ) : (
          <span className="font-[family-name:var(--font-display)] text-sm tracking-wide">
            {initials}
          </span>
        )}
        <span
          aria-hidden="true"
          className="absolute -bottom-0.5 -end-0.5 h-3 w-3 rounded-full border-2 border-[#111315] bg-emerald-400"
        />
      </button>

      {menuOpen && (
        <div
          role="menu"
          className={cn(
            "absolute z-[70] w-64 rounded-[14px] border border-white/15 bg-[#111315]/95 p-2 text-[#F8F7F4] shadow-2xl backdrop-blur-2xl",
            menuPlacement === "sidebar"
              ? "bottom-0 start-full ms-3"
              : "end-0 mt-2.5"
          )}
        >
          {/* Identity Summary Header */}
          <div className="flex items-center gap-3 border-b border-white/10 px-3 py-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#0F766E] bg-[#0F766E] text-xs font-bold text-[#F8F7F4]">
              {showAvatarPhoto ? (
                <img
                  src={user.image!}
                  alt={user.name ?? "Profile"}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-[#F8F7F4]">
                {user.name || "Skill Bridge"}
              </p>
              <p className="truncate text-[11px] text-[#F8F7F4]/60">
                {user.email}
              </p>
              <span className="mt-1 inline-block rounded bg-[#0F766E]/25 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                {roleLabel}
              </span>
            </div>
          </div>

          {/* Role-Aware Quick Navigation */}
          <div className="space-y-0.5 py-1.5">
            {role !== "student" && (
              <Link
                href={dashboardHref}
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-[8px] px-3 py-2 text-xs font-semibold text-[#F8F7F4]/90 transition-colors hover:bg-white/10 hover:text-[#F8F7F4]"
              >
                <LayoutDashboard className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                <span>{t("dashboard")}</span>
              </Link>
            )}

            {role === "student" && (
              <>
                <Link
                  href="/portfolio"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-[8px] px-3 py-2 text-xs font-semibold text-[#F8F7F4]/90 transition-colors hover:bg-white/10 hover:text-[#F8F7F4]"
                >
                  <FolderGit2 className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                  <span>{t("portfolio")}</span>
                </Link>
                <Link
                  href="/internships"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-[8px] px-3 py-2 text-xs font-semibold text-[#F8F7F4]/90 transition-colors hover:bg-white/10 hover:text-[#F8F7F4]"
                >
                  <Briefcase className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                  <span>{t("internships")}</span>
                </Link>
                <Link
                  href="/settings"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-[8px] px-3 py-2 text-xs font-semibold text-[#F8F7F4]/90 transition-colors hover:bg-white/10 hover:text-[#F8F7F4]"
                >
                  <Settings className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                  <span>{t("settings")}</span>
                </Link>
              </>
            )}
          </div>

          {/* Disconnect Footer */}
          <div className="border-t border-white/10 pt-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={handleSignOut}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-3 py-2 text-xs font-bold text-rose-300 transition-colors hover:bg-rose-500/15 hover:text-rose-200"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>{t("signOut")}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
