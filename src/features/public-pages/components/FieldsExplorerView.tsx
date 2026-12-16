"use client";

import { ArrowUpRight, Briefcase, TrendingUp } from "lucide-react";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { FieldsCopy } from "../copy";
import type { PublicFieldSummary, PublicJobSummary } from "../data";

export function FieldsExplorerView({
  fields,
  jobs,
  copy,
}: {
  fields: PublicFieldSummary[];
  jobs: PublicJobSummary[];
  copy: FieldsCopy;
}) {
  const [selectedField, setSelectedField] = useState<string>("all");

  const filteredJobs =
    selectedField === "all"
      ? jobs
      : jobs.filter((job) => job.fieldSlug === selectedField);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="border-b border-slate-200 pb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
          {copy.eyebrow}
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {copy.title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          {copy.subtitle}
        </p>
      </header>

      {/* Specialty Summary Strip + Filter */}
      <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {fields.map((field) => {
          const isSelected = selectedField === field.slug;
          return (
            <button
              key={field.slug}
              type="button"
              onClick={() =>
                setSelectedField(isSelected ? "all" : field.slug)
              }
              className={cn(
                "cursor-pointer rounded-2xl border p-4 text-start transition-colors",
                isSelected
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                    field.isActive
                      ? isSelected
                        ? "bg-emerald-500/20 text-emerald-200"
                        : "bg-emerald-50 text-emerald-700"
                      : isSelected
                        ? "bg-slate-700 text-slate-200"
                        : "bg-slate-100 text-slate-600"
                  )}
                >
                  {field.isActive ? copy.activeBadge : copy.soonBadge}
                </span>
                <span
                  className={cn(
                    "text-xs font-medium",
                    isSelected ? "text-slate-300" : "text-slate-500"
                  )}
                >
                  {copy.jobsCountTemplate.replace("{count}", String(field.jobCount))}
                </span>
              </div>
              <h2 className="mt-3 text-base font-bold">{field.name}</h2>
              <p
                className={cn(
                  "mt-1 line-clamp-2 text-xs leading-relaxed",
                  isSelected ? "text-slate-300" : "text-slate-600"
                )}
              >
                {field.description}
              </p>
            </button>
          );
        })}
      </section>

      {/* Filter Pills */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedField("all")}
          className={cn(
            "min-h-9 cursor-pointer rounded-full px-3.5 text-xs font-semibold transition-colors",
            selectedField === "all"
              ? "bg-slate-900 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          )}
        >
          {copy.allFilter} ({jobs.length})
        </button>
        {fields.map((field) => (
          <button
            key={field.slug}
            type="button"
            onClick={() => setSelectedField(field.slug)}
            className={cn(
              "min-h-9 cursor-pointer rounded-full px-3.5 text-xs font-semibold transition-colors",
              selectedField === field.slug
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            )}
          >
            {field.name}
          </button>
        ))}
      </div>

      {/* Career Cards */}
      {filteredJobs.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
          <p className="text-sm text-slate-600">{copy.noJobsInField}</p>
          <Link
            href="/demo"
            className="mt-4 inline-flex min-h-10 items-center rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800"
          >
            {copy.tryFieldDemo}
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredJobs.map((job) => (
            <article
              key={job.slug}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                    <Briefcase className="h-3 w-3" aria-hidden="true" />
                    {job.fieldName}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                    {copy.demandLabel}: {job.demandScore}%
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-bold text-slate-900">{job.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {job.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5 text-[11px] font-medium">
                  <span className="rounded-md bg-amber-50 px-2 py-1 font-mono font-semibold text-amber-800">
                    {job.salaryMinTnd}–{job.salaryMaxTnd} {copy.salaryUnit}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-1 text-slate-700">
                    {copy.workModes[job.workMode]}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-1 text-slate-700">
                    {copy.difficulties[job.difficulty]}
                  </span>
                </div>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-3">
                <Link
                  href={job.fieldSlug === "it" ? "/roadmaps" : "/demo"}
                  className="inline-flex min-h-9 items-center gap-1.5 text-xs font-bold text-slate-900 hover:text-amber-700"
                >
                  <span>
                    {job.fieldSlug === "it" ? copy.exploreRoadmap : copy.tryFieldDemo}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
