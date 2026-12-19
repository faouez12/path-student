import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SkordHeroBackdrop } from "./SkordHeroBackdrop";

/**
 * Full-bleed Skord-inspired Hero: bottom-anchored condensed warm-cream headline + sharp bottom-end CTA blocks.
 */
export async function SkordHeroSection() {
  const t = await getTranslations("landing.hero");

  return (
    <section className="relative flex min-h-screen flex-col justify-end overflow-hidden bg-[#12100E] text-[#F4EFE6]">
      {/* Full-bleed 3D (Desktop) / GSAP SVG (Mobile & Low-GPU) background */}
      <SkordHeroBackdrop />

      {/* Subtle bottom vignette so condensed typography remains crisp over any motion */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0C0A] via-[#0D0C0A]/45 to-transparent"
      />

      {/* Bottom-Anchored Typographic Lockup (matching skord-desktop.png & skord-mobile.png) */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-8 pt-36 sm:px-6 sm:pb-12 lg:px-8">
        <p className="mb-3 text-xs font-medium tracking-wide text-[#F4EFE6]/70">
          {t("eyebrow")}
        </p>

        <h1 className="max-w-6xl font-[family-name:var(--font-display)] text-[clamp(2.8rem,7.6vw,6.25rem)] font-bold uppercase leading-[0.9] tracking-[-0.03em] text-[#F4EFE6]">
          {t("headline")}
        </h1>

        <div className="mt-6 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <p className="max-w-xl text-sm leading-relaxed text-[#F4EFE6]/80 sm:text-base">
            {t("subheadline")}
          </p>

          {/* Stacked sharp rectangular CTAs matching Skord bottom-right controls */}
          <div className="flex flex-col items-stretch gap-2 sm:flex-row lg:flex-col lg:items-end">
            <Link
              href="/demo"
              className="inline-flex h-11 min-w-44 items-center justify-center bg-[#F4EFE6] px-5 text-sm font-semibold text-[#111315] transition-colors hover:bg-white"
            >
              {t("primaryCta")}
            </Link>
            <Link
              href="/login"
              className="inline-flex h-11 min-w-44 items-center justify-center border border-white/15 bg-[#2A2521]/75 px-5 text-sm font-medium text-[#F4EFE6] backdrop-blur-md transition-colors hover:bg-[#2A2521]/95"
            >
              {t("secondaryCta")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
