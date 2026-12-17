import { Building2, Check, ShieldCheck, Zap } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { PricingCopy } from "../copy";

export function PricingView({ copy }: { copy: PricingCopy }) {
  const tiers = [
    {
      id: "free",
      name: copy.freeName,
      price: copy.freePrice,
      period: copy.freePeriod,
      features: copy.freeFeatures,
      cta: copy.freeCta,
      href: "/signup",
      highlighted: false,
    },
    {
      id: "annual",
      name: copy.annualName,
      price: copy.annualPrice,
      period: copy.annualPeriod,
      features: copy.annualFeatures,
      cta: copy.annualCta,
      href: "/signup",
      highlighted: true,
    },
    {
      id: "multi",
      name: copy.multiName,
      price: copy.multiPrice,
      period: copy.multiPeriod,
      features: copy.multiFeatures,
      cta: copy.multiCta,
      href: "/signup",
      highlighted: false,
    },
  ];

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
        <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-900">
          <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          <span>{copy.paymentsBanner}</span>
        </div>
      </header>

      {/* Main 3 Student Plans */}
      <section className="mt-8 grid gap-5 lg:grid-cols-3">
        {tiers.map((tier) => (
          <article
            key={tier.id}
            className={cn(
              "relative flex flex-col justify-between rounded-2xl border p-6",
              tier.highlighted
                ? "border-[#141210] bg-[#141210] text-[#F6F2E5] shadow-lg"
                : "border-[#141210]/15 bg-[#FCF9F0] text-[#141210]"
            )}
          >
            <div>
              {tier.highlighted && (
                <span className="mb-3 inline-block rounded-full bg-[#957D83] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-[#F6F2E5]">
                  {copy.recommendedBadge}
                </span>
              )}
              <h2 className="text-lg font-bold">{tier.name}</h2>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="font-mono text-3xl font-extrabold tracking-tight">
                  {tier.price}
                </span>
                <span
                  className={cn(
                    "text-xs",
                    tier.highlighted ? "text-slate-300" : "text-slate-500"
                  )}
                >
                  {tier.period}
                </span>
              </div>

              <ul className="mt-5 space-y-2.5 text-xs leading-relaxed sm:text-sm">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Check
                      className={cn(
                        "mt-0.5 h-4 w-4 shrink-0",
                        tier.highlighted ? "text-[#FACC15]" : "text-emerald-600"
                      )}
                      aria-hidden="true"
                    />
                    <span
                      className={
                        tier.highlighted ? "text-slate-100" : "text-slate-700"
                      }
                    >
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={tier.href}
              className={cn(
                "mt-6 flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-bold transition-colors",
                tier.highlighted
                  ? "bg-[#957D83] text-[#F6F2E5] hover:opacity-90"
                  : "bg-[#141210] text-[#F6F2E5] hover:bg-[#2C2724]"
              )}
            >
              {tier.cta}
            </Link>
          </article>
        ))}
      </section>

      {/* Micro-Packs + B2B Company Pricing */}
      <section className="mt-10 grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 lg:col-span-7">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
            <Zap className="h-4 w-4 text-amber-600" aria-hidden="true" />
            <span>{copy.microTitle}</span>
          </div>
          <p className="mt-1 text-xs text-slate-600">{copy.microSubtitle}</p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="font-mono text-xl font-extrabold text-slate-900">
                {copy.pfePrice}
              </p>
              <h3 className="mt-1 text-sm font-bold text-slate-900">
                {copy.pfeTitle}
              </h3>
              <p className="mt-1 text-xs text-slate-600">{copy.pfeMeta}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="font-mono text-xl font-extrabold text-slate-900">
                {copy.mockPrice}
              </p>
              <h3 className="mt-1 text-sm font-bold text-slate-900">
                {copy.mockTitle}
              </h3>
              <p className="mt-1 text-xs text-slate-600">{copy.mockMeta}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
              <Building2 className="h-4 w-4 text-slate-700" aria-hidden="true" />
              <span>{copy.b2bTitle}</span>
            </div>
            <p className="mt-3 font-mono text-2xl font-extrabold text-slate-900">
              {copy.b2bPrice}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {copy.b2bMeta}
            </p>
          </div>
          <Link
            href="/partners"
            className="mt-5 inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-xs font-bold text-slate-900 hover:bg-slate-50"
          >
            {copy.b2bCta}
          </Link>
        </div>
      </section>
    </div>
  );
}
