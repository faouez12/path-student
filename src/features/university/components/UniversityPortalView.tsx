"use client";

import { ShieldAlert, Video } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";

type UniversityAnalytics = {
  university: {
    name: string;
    slug: string;
    city?: string | null;
    licenseSeats: number;
  };
  enrolledStudents: number;
  avgReadinessPct: number;
  internshipReadyCount: number;
  applicationsCount: number;
  hiredCount: number;
  placementRatePct: number;
};

export function UniversityPortalView() {
  const [data, setData] = useState<UniversityAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/university/analytics", { cache: "no-store" })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401 || res.status === 403) {
          setError("University admin access required. Sign in with an approved university account.");
          return;
        }
        if (res.status === 404) {
          setError("No university is linked to this account yet. Ask an admin to assign your university.");
          return;
        }
        if (!res.ok) throw new Error("Failed to load analytics.");
        const json = (await res.json()) as UniversityAnalytics;
        if (active) setData(json);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load analytics.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#F8F7F4] px-5 py-10 text-[#111315] sm:px-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#111315]/15 pb-6">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#0F766E]">
              SKILL BRIDGE · UNIVERSITY PORTAL
            </p>
            <h1 className="mt-1 font-[family-name:var(--font-display)] text-4xl font-bold uppercase tracking-[-0.02em] sm:text-5xl">
              {data?.university.name || "Career Center Analytics"}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/rooms"
              className="inline-flex min-h-10 items-center gap-2 bg-[#0F766E] px-4 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#111315]"
            >
              <Video className="h-3.5 w-3.5" />
              <span>3D Rooms</span>
            </Link>
            <Link
              href="/"
              className="border-b border-[#111315] pb-1 text-xs font-bold uppercase tracking-[0.12em] hover:border-[#0F766E] hover:text-[#0F766E]"
            >
              Home
            </Link>
          </div>
        </header>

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

        {loading && !error && (
          <p className="py-12 text-center font-mono text-xs uppercase tracking-widest text-[#111315]/50">
            Loading cohort analytics...
          </p>
        )}

        {data && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Enrolled Students", value: `${data.enrolledStudents} / ${data.university.licenseSeats}` },
              { label: "Internship Ready", value: String(data.internshipReadyCount) },
              { label: "Applications", value: String(data.applicationsCount) },
              { label: "Hired Students", value: String(data.hiredCount) },
            ].map((stat) => (
              <div
                key={stat.label}
                className="border border-[#111315]/15 bg-white p-6"
              >
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#0F766E]">
                  {stat.label}
                </p>
                <p className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold text-[#111315]">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
