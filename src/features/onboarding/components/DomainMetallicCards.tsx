"use client";

/*
 * From Uiverse.io by mihocsaszilard - https://uiverse.io/mihocsaszilard/rare-fox-73
 * MIT License, Copyright (c) mihocsaszilard (Mihocsa Szilard)
 */

import { ArrowLeft, ArrowRight, Compass, Cpu, LineChart } from "lucide-react";
import styles from "./DomainMetallicCards.module.css";

export type DomainCardField = {
  id: string;
  slug: string;
  name: string;
  description: string;
  jobCount: number;
};

const DOMAIN_MEDIA: Record<
  string,
  { image: string; code: string; accent: string }
> = {
  it: {
    image: "/images/skord-it-studio.jpg",
    code: "TRACK 01 · TECH",
    accent: "from-[#141210]/92 via-[#141210]/72 to-[#141210]/45",
  },
  management: {
    image: "/images/partners/partner-1.jpg",
    code: "TRACK 02 · OPS",
    accent: "from-[#141210]/92 via-[#141210]/72 to-[#957D83]/35",
  },
  economics: {
    image: "/images/skord-hero.jpg",
    code: "TRACK 03 · FINANCE",
    accent: "from-[#141210]/92 via-[#141210]/72 to-[#141210]/45",
  },
};

function DomainGlyph({ slug }: { slug: string }) {
  if (slug === "it") return <Cpu className="h-4 w-4 text-[#F6F2E5]" />;
  if (slug === "economics") return <LineChart className="h-4 w-4 text-[#F6F2E5]" />;
  return <Compass className="h-4 w-4 text-[#F6F2E5]" />;
}

export function DomainMetallicCards({
  fields,
  jobsCountTemplate,
  chooseLabel,
  isRtl,
  disabled,
  selectedSlug,
  onSelect,
}: {
  fields: DomainCardField[];
  jobsCountTemplate: string;
  chooseLabel: string;
  isRtl: boolean;
  disabled: boolean;
  selectedSlug?: string;
  onSelect: (field: DomainCardField) => void;
}) {
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div className="grid gap-6 md:grid-cols-3">
      {fields.map((field) => {
        const media = DOMAIN_MEDIA[field.slug] ?? DOMAIN_MEDIA.it;
        const isSelected = selectedSlug === field.slug;
        const countLabel = jobsCountTemplate.replace(
          "{count}",
          String(field.jobCount)
        );

        return (
          <button
            key={field.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(field)}
            className="group text-start focus:outline-none disabled:opacity-60"
          >
            <div
              className={`${styles.mainContainer} ${
                isSelected ? "ring-2 ring-[#957D83] ring-offset-4 ring-offset-[#F6F2E5]" : ""
              }`}
            >
              <div className={styles.border}>
                <div className={styles.card}>
                  <div className={styles.shadowFrame}>
                    <div className={styles.content}>
                      {/* Editorial Domain Photo Backdrop */}
                      <img
                        src={media.image}
                        alt={field.name}
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-700 group-hover:scale-105"
                      />
                      <div
                        className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${media.accent}`}
                      />
                      {/* Subtle metallic brushed stripe overlay */}
                      <div
                        className="pointer-events-none absolute inset-0 opacity-20"
                        style={{
                          backgroundImage:
                            "repeating-linear-gradient(90deg, rgba(246,242,229,0.08) 0px, rgba(246,242,229,0.08) 2px, transparent 2px, transparent 5px)",
                        }}
                      />

                      {/* Card Top Foil Header */}
                      <div className="relative z-10 flex items-center justify-between gap-3 p-5">
                        <span className="inline-flex items-center gap-2 border border-[#F6F2E5]/30 bg-[#141210]/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#F6F2E5] backdrop-blur-sm">
                          <DomainGlyph slug={field.slug} />
                          {media.code}
                        </span>

                        <div className="flex items-center gap-2">
                          <span className="border border-[#957D83]/60 bg-[#957D83]/30 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F6F2E5] backdrop-blur-sm">
                            {countLabel}
                          </span>
                        </div>
                      </div>

                      {/* Bottom Metallic Foil Details + Overlapping Badge Rings */}
                      <div className="relative z-10 space-y-3 p-5 pt-8">
                        <div className="flex items-end justify-between gap-3">
                          <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase leading-[0.98] tracking-[-0.01em] text-[#F6F2E5] drop-shadow-sm sm:text-3xl">
                            {field.name}
                          </h3>
                          <span className={styles.ringsWrap} aria-hidden="true">
                            <span className={`${styles.ring} ${styles.ringOne}`} />
                            <span className={`${styles.ring} ${styles.ringTwo}`} />
                          </span>
                        </div>

                        <p className="line-clamp-2 text-xs leading-relaxed text-[#F6F2E5]/82">
                          {field.description}
                        </p>

                        <div className="flex items-center justify-between border-t border-[#F6F2E5]/20 pt-3 text-xs font-bold uppercase tracking-[0.12em] text-[#F6F2E5]">
                          <span>{chooseLabel}</span>
                          <ArrowIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
