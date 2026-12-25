"use client";

import { Bell, CheckCheck, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { apiFetch } from "@/lib/api";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type NotificationItem = {
  id: string;
  title: string;
  body: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
};

type NotificationsResponse = {
  unreadCount: number;
  notifications: NotificationItem[];
};

type DrawerTab = "all" | "unread";

function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

/**
 * Notifications trigger + full-height slide-over drawer (portaled to document.body)
 * styled in the Skill Bridge palette (#F8F7F4 · #111315 · #0F766E).
 */
export function NotificationBell({
  emptyLabel = "You're all caught up.",
  markAllLabel = "Mark all read",
  variant = "icon",
}: {
  emptyLabel?: string;
  markAllLabel?: string;
  variant?: "icon" | "sidebar";
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<DrawerTab>("all");
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unauthorized, setUnauthorized] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiFetch<NotificationsResponse>("/api/notifications")
      .then((res) => {
        if (cancelled) return;
        setItems(res.notifications);
        setUnreadCount(res.unreadCount);
      })
      .catch(() => {
        if (!cancelled) setUnauthorized(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (unauthorized) return null;

  const visibleItems =
    tab === "unread" ? items.filter((item) => !item.isRead) : items;

  async function handleMarkAllRead() {
    if (unreadCount === 0 || markingAll) return;
    setMarkingAll(true);
    setUnreadCount(0);
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    try {
      await apiFetch("/api/notifications", {
        method: "PATCH",
        body: JSON.stringify({ markAll: true }),
      });
    } catch {
      // Keep optimistic state simple; next reload resyncs
    } finally {
      setMarkingAll(false);
    }
  }

  async function handleMarkOneRead(id: string) {
    const target = items.find((n) => n.id === id);
    if (!target || target.isRead) return;
    setUnreadCount((c) => Math.max(0, c - 1));
    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
    try {
      await apiFetch("/api/notifications", {
        method: "PATCH",
        body: JSON.stringify({ notificationId: id }),
      });
    } catch {
      // ignore transient errors
    }
  }

  const drawer =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            data-lenis-prevent
            className="fixed inset-0 z-[100] flex items-end justify-center sm:items-stretch sm:justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="Notifications"
          >
            {/* Backdrop */}
            <div
              aria-hidden="true"
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-[#111315]/50 backdrop-blur-[2px] transition-opacity"
            />

            {/* Mobile Bottom Sheet / Desktop Right Slide-Over Drawer */}
            <aside
              data-lenis-prevent
              onWheel={(e) => e.stopPropagation()}
              className="relative z-[101] flex max-h-[84dvh] w-full flex-col overflow-hidden rounded-t-3xl border-t border-[#111315]/15 bg-[#F8F7F4] text-[#111315] shadow-2xl sm:h-[100dvh] sm:max-h-none sm:max-w-md sm:rounded-none sm:border-s sm:border-t-0"
              style={{
                paddingBottom: "env(safe-area-inset-bottom)",
              }}
            >
              {/* Mobile Grab Handle */}
              <div
                aria-hidden="true"
                className="flex justify-center pt-2.5 pb-1 sm:hidden"
              >
                <span className="h-1 w-10 rounded-full bg-[#111315]/20" />
              </div>

              {/* Header */}
              <div className="flex items-center justify-between border-b border-[#111315]/10 px-5 py-3 sm:py-4">
                <div className="flex items-center gap-2.5">
                  <h2 className="font-[family-name:var(--font-display)] text-xl font-bold uppercase tracking-[-0.02em] text-[#111315] sm:text-2xl">
                    Notifications
                  </h2>
                  {unreadCount > 0 && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0F766E] px-1.5 font-mono text-[10px] font-bold text-[#F8F7F4]">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      disabled={markingAll}
                      onClick={handleMarkAllRead}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#111315]/15 bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0F766E] transition-colors hover:border-[#0F766E] disabled:opacity-50 sm:rounded-md"
                    >
                      <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">{markAllLabel}</span>
                      <span className="sm:hidden">Read all</span>
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label="Close notifications"
                    onClick={() => setOpen(false)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#111315]/15 bg-white text-[#111315] transition-colors hover:bg-[#111315] hover:text-[#F8F7F4] sm:h-9 sm:w-9 sm:rounded-md"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="flex gap-5 border-b border-[#111315]/10 px-5">
                <button
                  type="button"
                  onClick={() => setTab("all")}
                  className={cn(
                    "cursor-pointer border-b-2 py-2.5 text-xs font-bold uppercase tracking-[0.08em] transition-colors sm:py-3",
                    tab === "all"
                      ? "border-[#0F766E] text-[#111315]"
                      : "border-transparent text-[#111315]/50 hover:text-[#111315]"
                  )}
                >
                  All <span className="ms-1 font-mono opacity-70">{items.length}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab("unread")}
                  className={cn(
                    "cursor-pointer border-b-2 py-2.5 text-xs font-bold uppercase tracking-[0.08em] transition-colors sm:py-3",
                    tab === "unread"
                      ? "border-[#0F766E] text-[#111315]"
                      : "border-transparent text-[#111315]/50 hover:text-[#111315]"
                  )}
                >
                  Unread{" "}
                  <span className="ms-1 font-mono opacity-70">{unreadCount}</span>
                </button>
              </div>

              {/* Scrollable List */}
              <div
                data-lenis-prevent
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]"
              >
                {visibleItems.length === 0 ? (
                  <div className="flex min-h-[240px] flex-col items-center justify-center px-8 py-12 text-center sm:h-full">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#111315]/15 bg-white text-[#111315]/40">
                      <Bell className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <p className="mt-4 text-sm font-semibold text-[#111315]">
                      {tab === "unread"
                        ? "No unread notifications"
                        : emptyLabel}
                    </p>
                    <p className="mt-1 max-w-[260px] text-xs text-[#111315]/55">
                      {tab === "unread"
                        ? "Switch to All to view past activity."
                        : "Job matches, mentor feedback, and application updates will appear here."}
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-2 p-3 sm:space-y-0 sm:divide-y sm:divide-[#111315]/10 sm:p-0">
                    {visibleItems.slice(0, 30).map((item) => (
                      <li
                        key={item.id}
                        onClick={() => handleMarkOneRead(item.id)}
                        className={cn(
                          "group cursor-pointer rounded-2xl border p-4 transition-colors sm:rounded-none sm:border-0 sm:px-5 sm:py-4",
                          !item.isRead
                            ? "border-[#0F766E]/25 bg-white shadow-sm hover:bg-[#0F766E]/[0.04] sm:shadow-none"
                            : "border-[#111315]/10 bg-white/60 hover:bg-white sm:bg-transparent sm:hover:bg-white/70"
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className={cn(
                              "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                              !item.isRead ? "bg-[#0F766E]" : "bg-[#111315]/15"
                            )}
                            aria-hidden="true"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <p
                                className={cn(
                                  "text-sm leading-snug text-[#111315]",
                                  !item.isRead ? "font-bold" : "font-medium"
                                )}
                              >
                                {item.title}
                              </p>
                              <span className="shrink-0 font-mono text-[10px] text-[#111315]/45">
                                {formatRelativeTime(item.createdAt)}
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-[#111315]/70">
                              {item.body}
                            </p>
                            {item.link && (
                              <Link
                                href={item.link}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleMarkOneRead(item.id);
                                  setOpen(false);
                                }}
                                className="mt-2.5 inline-flex items-center rounded-full bg-[#111315] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F8F7F4] transition-colors hover:bg-[#0F766E] sm:mt-2 sm:rounded-none sm:bg-transparent sm:p-0 sm:text-[11px] sm:text-[#0F766E] sm:hover:bg-transparent sm:hover:underline"
                              >
                                Open →
                              </Link>
                            )}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </aside>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      {variant === "sidebar" ? (
        <button
          type="button"
          aria-label="Notifications"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          className="flex w-full cursor-pointer items-center justify-between px-3.5 py-2.5 text-xs font-bold uppercase tracking-[0.08em] text-[#F8F7F4]/70 transition-colors hover:bg-white/5 hover:text-[#F8F7F4]"
        >
          <span className="inline-flex items-center gap-3">
            <Bell className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Notifications</span>
          </span>
          {unreadCount > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0F766E] px-1.5 font-mono text-[10px] font-bold text-[#F8F7F4]">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>
      ) : (
        <button
          type="button"
          aria-label="Notifications"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          className="relative flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 bg-white/5 text-[#F8F7F4] transition-colors hover:border-[#0F766E] hover:text-white"
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0F766E] px-1 font-mono text-[10px] font-bold text-[#F8F7F4]">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
      )}
      {drawer}
    </>
  );
}
