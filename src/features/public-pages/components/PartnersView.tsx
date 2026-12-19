import {
  Bot,
  Building2,
  CheckCircle2,
  BadgeCheck,
  UserCheck,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { PartnersCopy } from "../copy";
import type { PublicPartnerCompany } from "../data";
import {
  PartnerShaderGrid,
  type PartnerShowcaseCard,
} from "./PartnerShaderGrid";

const PARTNER_IMAGE_POOL = [
  "/images/partners/partner-1.jpg",
  "/images/partners/partner-2.jpg",
  "/images/partners/partner-3.jpg",
  "/images/partners/partner-4.jpg",
  "/images/skord-hero.jpg",
  "/images/skord-it-studio.jpg",
];

const SAMPLE_PARTNERS: Array<{
  id: string;
  name: string;
  industry: string;
  city: string;
  offers: number;
}> = [
  {
    id: "sample-1",
    name: "Numidia Cloud Engineering",
    industry: "Cloud & DevOps · Tunisia",
    city: "Tunis (Lac 2)",
    offers: 4,
  },
  {
    id: "sample-2",
    name: "Carthage FinTech Studio",
    industry: "FinTech & Konnect Payments",
    city: "Tunis / Remote",
    offers: 3,
  },
  {
    id: "sample-3",
    name: "Bizerte AI Lab",
    industry: "Applied AI & Data Systems",
    city: "Remote / Tunisia",
    offers: 5,
  },
  {
    id: "sample-4",
    name: "Medina Product Collective",
    industry: "Full-Stack Product Studio",
    city: "Sousse / Hybrid",
    offers: 2,
  },
  {
    id: "sample-5",
    name: "Sfax ERP & Ops Partners",
    industry: "Management & Operations",
    city: "Sfax",
    offers: 3,
  },
  {
    id: "sample-6",
    name: "Maghreb Cyber Defense",
    industry: "Security & QA Audits",
    city: "Ariana (El Ghazala)",
    offers: 2,
  },
];

export function PartnersView({
  companies,
  copy,
}: {
  companies: PublicPartnerCompany[];
  copy: PartnersCopy;
}) {
  const showcaseCards: PartnerShowcaseCard[] =
    companies.length > 0
      ? companies.slice(0, 6).map((c, idx) => ({
          id: c.id,
          name: c.companyName,
          industry: c.industry,
          city: c.city,
          openRolesLabel: copy.offersCountTemplate.replace(
            "{count}",
            String(c.activeOffers)
          ),
          verifiedLabel: c.isVerifiedPartner ? copy.verifiedBadge : "Partner",
          imageUrl: PARTNER_IMAGE_POOL[idx % PARTNER_IMAGE_POOL.length],
        }))
      : SAMPLE_PARTNERS.map((p, idx) => ({
          id: p.id,
          name: p.name,
          industry: p.industry,
          city: p.city,
          openRolesLabel: copy.offersCountTemplate.replace(
            "{count}",
            String(p.offers)
          ),
          verifiedLabel: copy.verifiedBadge,
          imageUrl: PARTNER_IMAGE_POOL[idx % PARTNER_IMAGE_POOL.length],
          isSamplePreview: true,
        }));

  return (
    <div className="space-y-10">
      <header className="bg-[#0F766E] p-6 text-[#F8F7F4] sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#F8F7F4]/80">
          {copy.eyebrow}
        </p>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-[0.95] tracking-[-0.025em] sm:text-6xl">
          {copy.title}
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#F8F7F4]/90 sm:text-base">
          {copy.subtitle}
        </p>
      </header>

      {/* AI-Assessed vs Mentor-Verified Trust Signals */}
      <section className="grid gap-5 md:grid-cols-2">
        <div className="border border-[#111315]/15 bg-[#FFFFFF] p-6">
          <div className="flex items-center gap-2 text-[#111315]">
            <Bot className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">
              {copy.aiTitle}
            </h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#111315]/75 sm:text-sm">
            {copy.aiDesc}
          </p>
        </div>

        <div className="border border-[#111315] bg-[#111315] p-6 text-[#F8F7F4]">
          <div className="flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">
              {copy.mentorTitle}
            </h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#F8F7F4]/80 sm:text-sm">
            {copy.mentorDesc}
          </p>
        </div>
      </section>

      {/* Three.js + GSAP Scroll-Velocity RGB Distortion Partner Showcase (6 cards) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#111315]/15 pb-3">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase text-[#111315]">
            {copy.directoryTitle}
          </h2>
          {companies.length === 0 && (
            <span className="font-mono text-[11px] uppercase text-[#0F766E]">
              Sample Partner Showcase (Scroll for WebGL Motion)
            </span>
          )}
        </div>

        <PartnerShaderGrid cards={showcaseCards} />
      </section>

      {/* Company & Mentor Track Details */}
      <section className="grid gap-5 md:grid-cols-2">
        <div className="border border-[#111315]/15 bg-[#FFFFFF] p-6">
          <div className="flex items-center gap-2 text-[#111315]">
            <Building2 className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">
              {copy.companyTrackTitle}
            </h2>
          </div>
          <ul className="mt-4 space-y-2.5 text-xs text-[#111315]/80 sm:text-sm">
            {copy.companyTrackPoints.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                  aria-hidden="true"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border border-[#111315]/15 bg-[#FFFFFF] p-6">
          <div className="flex items-center gap-2 text-[#111315]">
            <BadgeCheck className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">
              {copy.mentorTrackTitle}
            </h2>
          </div>
          <ul className="mt-4 space-y-2.5 text-xs text-[#111315]/80 sm:text-sm">
            {copy.mentorTrackPoints.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                  aria-hidden="true"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="flex flex-wrap gap-3 border-t border-[#111315]/15 pt-6">
        <Link
          href="/signup"
          className="inline-flex min-h-11 items-center bg-[#111315] px-6 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E]"
        >
          {copy.ctaPrimary}
        </Link>
        <Link
          href="/pricing"
          className="inline-flex min-h-11 items-center border border-[#111315] bg-white px-6 text-xs font-bold uppercase tracking-wider text-[#111315] hover:bg-[#FFFFFF]"
        >
          {copy.ctaSecondary}
        </Link>
      </div>
    </div>
  );
}
