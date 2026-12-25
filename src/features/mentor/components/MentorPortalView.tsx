"use client";

import { ExternalLink, ShieldAlert, Video } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type ReviewItem = {
  id: string;
  projectTitle: string;
  projectUrl: string | null;
  artifactDownloadUrl: string | null;
  studentNotes: string | null;
  status: "pending" | "approved" | "changes_requested";
  awardedLevel: number | null;
  mentorFeedback: string | null;
  student: { name: string; academicLevel: string };
  skill: { slug: string; name: string };
};

export function MentorPortalView() {
  const [status, setStatus] = useState<"pending" | "approved" | "changes_requested">("pending");
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/mentor/reviews?status=${status}`, { cache: "no-store" })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401 || res.status === 403) {
          setError("Mentor / Teacher account required. Sign in with an approved account.");
          setReviews([]);
          return;
        }
        if (!res.ok) throw new Error("Failed to load reviews.");
        const data = (await res.json()) as { reviews: ReviewItem[] };
        if (active) setReviews(data.reviews ?? []);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load queue.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [status]);

  return (
    <div className="min-h-screen bg-[#F8F7F4] px-5 py-10 text-[#111315] sm:px-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#111315]/15 pb-6">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#0F766E]">
              SKILL BRIDGE · MENTOR & TEACHER PORTAL
            </p>
            <h1 className="mt-1 font-[family-name:var(--font-display)] text-4xl font-bold uppercase tracking-[-0.02em] sm:text-5xl">
              Review Queue & Office Hours
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/rooms"
              className="inline-flex min-h-10 items-center gap-2 bg-[#0F766E] px-4 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#111315]"
            >
              <Video className="h-3.5 w-3.5" />
              <span>Host 3D Session</span>
            </Link>
            <Link
              href="/"
              className="border-b border-[#111315] pb-1 text-xs font-bold uppercase tracking-[0.12em] hover:border-[#0F766E] hover:text-[#0F766E]"
            >
              Home
            </Link>
          </div>
        </header>

        {error ? (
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
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "pending", label: "Pending" },
                  { id: "approved", label: "Approved" },
                  { id: "changes_requested", label: "Changes Requested" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatus(tab.id)}
                  className={cn(
                    "cursor-pointer px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.12em]",
                    status === tab.id
                      ? "bg-[#111315] text-[#F8F7F4]"
                      : "border border-[#111315]/15 bg-white text-[#111315]/75 hover:border-[#0F766E]",
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="divide-y divide-[#111315]/12 border border-[#111315]/15 bg-white">
              {loading ? (
                <p className="px-6 py-12 text-center font-mono text-xs uppercase tracking-widest text-[#111315]/50">
                  Loading queue...
                </p>
              ) : reviews.length === 0 ? (
                <p className="px-6 py-12 text-center text-sm text-[#111315]/60">
                  No submissions in this queue right now.
                </p>
              ) : (
                reviews.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-start justify-between gap-4 px-6 py-5"
                  >
                    <div className="space-y-1">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0F766E]">
                        {item.skill.name} · {item.student.name} ({item.student.academicLevel})
                      </p>
                      <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold">
                        {item.projectTitle}
                      </h3>
                      {item.studentNotes && (
                        <p className="max-w-2xl text-sm text-[#111315]/75">
                          {item.studentNotes}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      {item.projectUrl && (
                        <a
                          href={item.projectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 border border-[#111315]/20 px-3 py-1.5 text-xs font-bold uppercase tracking-wider hover:border-[#0F766E] hover:text-[#0F766E]"
                        >
                          <span>Open Project</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {item.artifactDownloadUrl && (
                        <a
                          href={item.artifactDownloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 bg-[#111315] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E]"
                        >
                          <span>Download</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
