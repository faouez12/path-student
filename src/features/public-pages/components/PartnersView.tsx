import {
  BadgeCheck,
  Bot,
  Building2,
  CheckCircle2,
  MapPin,
  UserCheck,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { PartnersCopy } from "../copy";
import type { PublicPartnerCompany } from "../data";

export function PartnersView({
  companies,
  copy,
}: {
  companies: PublicPartnerCompany[];
  copy: PartnersCopy;
}) {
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

      {/* AI-Assessed vs Mentor-Verified Trust Signals */}
      <section className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5">
          <div className="flex items-center gap-2 text-indigo-900">
            <Bot className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-base font-bold">{copy.aiTitle}</h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-indigo-950 sm:text-sm">
            {copy.aiDesc}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
          <div className="flex items-center gap-2 text-emerald-900">
            <UserCheck className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-base font-bold">{copy.mentorTitle}</h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-emerald-950 sm:text-sm">
            {copy.mentorDesc}
          </p>
        </div>
      </section>

      {/* Partner & Mentor Tracks */}
      <section className="mt-8 grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 text-slate-900">
            <Building2 className="h-5 w-5 text-slate-700" aria-hidden="true" />
            <h2 className="text-lg font-bold">{copy.companyTrackTitle}</h2>
          </div>
          <ul className="mt-4 space-y-2.5 text-xs text-slate-700 sm:text-sm">
            {copy.companyTrackPoints.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 text-slate-900">
            <BadgeCheck className="h-5 w-5 text-slate-700" aria-hidden="true" />
            <h2 className="text-lg font-bold">{copy.mentorTrackTitle}</h2>
          </div>
          <ul className="mt-4 space-y-2.5 text-xs text-slate-700 sm:text-sm">
            {copy.mentorTrackPoints.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Active Partner Directory */}
      <section className="mt-8">
        <h2 className="text-lg font-bold text-slate-900">{copy.directoryTitle}</h2>
        {companies.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-600">
            {copy.emptyCompanies}
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {companies.map((company) => (
              <article
                key={company.id}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900">
                    {company.companyName}
                  </h3>
                  {company.isVerifiedPartner && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                      <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                      {copy.verifiedBadge}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  {company.industry}
                </p>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {company.city}
                  </span>
                  <span className="font-mono font-semibold text-slate-900">
                    {copy.offersCountTemplate.replace(
                      "{count}",
                      String(company.activeOffers)
                    )}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-200 pt-6">
        <Link
          href="/signup"
          className="inline-flex min-h-11 items-center rounded-xl bg-[#0F172A] px-5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          {copy.ctaPrimary}
        </Link>
        <Link
          href="/pricing"
          className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
        >
          {copy.ctaSecondary}
        </Link>
      </div>
    </div>
  );
}
