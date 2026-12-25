"use client";

import { CheckCircle2, ShieldAlert, UserCheck, UserX } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  role: "student" | "company" | "mentor" | "university_admin" | "admin";
  preferredLocale: string;
  isActive: boolean;
  createdAt: string;
};

type FilterTab = "pending" | "company" | "mentor" | "student" | "all";

export function AdminUsersView() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<FilterTab>("pending");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/users", { cache: "no-store" })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401 || res.status === 403) {
          setError("Admin access required. Sign in with your owner/admin account.");
          setUsers([]);
          return;
        }
        if (!res.ok) {
          throw new Error("Failed to load users.");
        }
        const data = (await res.json()) as { users: AdminUserRow[] };
        if (active) setUsers(data.users ?? []);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Could not load users.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (tab === "pending") return users.filter((u) => !u.isActive);
    if (tab === "all") return users;
    return users.filter((u) => u.role === tab);
  }, [users, tab]);

  const pendingCount = useMemo(
    () => users.filter((u) => !u.isActive).length,
    [users],
  );

  const updateActive = async (user: AdminUserRow, nextActive: boolean) => {
    setBusyId(user.id);
    setToast(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, isActive: nextActive }),
      });
      if (!res.ok) throw new Error("Update failed.");
      setUsers((prev) =>
        prev.map((row) =>
          row.id === user.id ? { ...row, isActive: nextActive } : row,
        ),
      );
      setToast(
        nextActive
          ? `Approved ${user.name} (${user.role}). Approval email sent.`
          : `Suspended ${user.name}.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update user.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] px-5 py-10 text-[#111315] sm:px-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#111315]/15 pb-6">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#0F766E]">
              SKILL BRIDGE · ADMIN
            </p>
            <h1 className="mt-1 font-[family-name:var(--font-display)] text-4xl font-bold uppercase tracking-[-0.02em] sm:text-5xl">
              Users & Partner Approvals
            </h1>
          </div>
          <Link
            href="/"
            className="border-b border-[#111315] pb-1 text-xs font-bold uppercase tracking-[0.12em] hover:border-[#0F766E] hover:text-[#0F766E]"
          >
            Back to Home
          </Link>
        </header>

        {toast && (
          <div className="flex items-center gap-2 border border-[#0F766E]/40 bg-[#EAF2F0] px-4 py-3 text-sm font-medium text-[#0F766E]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
            <span className="inline-flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              {error}
            </span>
            <Link
              href="/login"
              className="bg-[#111315] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4]"
            >
              Sign In
            </Link>
          </div>
        )}

        {!error && (
          <>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "pending", label: `Pending (${pendingCount})` },
                  { id: "company", label: "Companies" },
                  { id: "mentor", label: "Mentors / Teachers" },
                  { id: "student", label: "Students" },
                  { id: "all", label: `All (${users.length})` },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "cursor-pointer px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.12em] transition-colors",
                    tab === item.id
                      ? "bg-[#111315] text-[#F8F7F4]"
                      : "border border-[#111315]/15 bg-white text-[#111315]/75 hover:border-[#0F766E] hover:text-[#0F766E]",
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto border border-[#111315]/15 bg-white">
              <table className="w-full min-w-[680px] text-start text-sm">
                <thead className="border-b border-[#111315]/15 bg-[#F4F2ED] font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#111315]/65">
                  <tr>
                    <th className="px-5 py-3 text-start">Name</th>
                    <th className="px-5 py-3 text-start">Email</th>
                    <th className="px-5 py-3 text-start">Role</th>
                    <th className="px-5 py-3 text-start">Status</th>
                    <th className="px-5 py-3 text-end">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#111315]/10">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-[#111315]/55">
                        Loading users...
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-[#111315]/55">
                        No users in this view.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((user) => (
                      <tr key={user.id} className="hover:bg-[#F8F7F4]/70">
                        <td className="px-5 py-4 font-semibold">{user.name}</td>
                        <td className="px-5 py-4 font-mono text-xs text-[#111315]/75">
                          {user.email}
                        </td>
                        <td className="px-5 py-4 font-mono text-[11px] uppercase tracking-wider text-[#0F766E]">
                          {user.role.replace("_", " ")}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={cn(
                              "inline-block px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider",
                              user.isActive
                                ? "bg-[#D9EAE6] text-[#0F766E]"
                                : "bg-amber-100 text-amber-900",
                            )}
                          >
                            {user.isActive ? "Active" : "Pending"}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-end">
                          {user.isActive ? (
                            <button
                              type="button"
                              disabled={busyId === user.id || user.role === "admin"}
                              onClick={() => void updateActive(user, false)}
                              className="inline-flex cursor-pointer items-center gap-1.5 border border-[#111315]/20 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#111315]/80 transition-colors hover:border-red-600 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <UserX className="h-3.5 w-3.5" />
                              <span>Suspend</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={busyId === user.id}
                              onClick={() => void updateActive(user, true)}
                              className="inline-flex cursor-pointer items-center gap-1.5 bg-[#0F766E] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F8F7F4] transition-colors hover:bg-[#111315] disabled:opacity-50"
                            >
                              <UserCheck className="h-3.5 w-3.5" />
                              <span>Approve</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
