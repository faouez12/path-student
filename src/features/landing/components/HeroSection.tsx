import { ArrowDown, ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { AdaptiveHeroVisual } from "./AdaptiveHeroVisual";

/**
 * Editorial lenis.dev-inspired Hero: oversized bold typography, 1 Indigo CTA, full-width Obsidian 3D/GSAP stage.
 */
export async function HeroSection() {
  const t = await getTranslations("landing.hero");

  return (
    <section className="relative bg-background pt-10 pb-14 sm:pt-14 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            {t("eyebrow")}
          </p>

          <h1 className="mt-4 text-4xl font-extrabold tracking-[-0.03em] text-foreground sm:text-6xl sm:leading-[1.04]">
            {t("headline")}
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t("subheadline")}
          </p>

          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-5">
            <Link
              href="/demo"
              className={cn(
                buttonVariants({ variant: "primary", size: "lg" }),
                "justify-center rounded-2xl"
              )}
            >
              <span>{t("primaryCta")}</span>
              <ArrowRight
                className="h-4 w-4 rtl:rotate-180"
                aria-hidden="true"
              />
            </Link>

            <Link
              href="/login"
              className="inline-flex min-h-11 items-center justify-center px-3 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              {t("secondaryCta")}
            </Link>

            <a
              href="#specialties"
              aria-label="Scroll to explore"
              className="ms-auto hidden items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground lg:inline-flex"
            >
              <span>SCROLL</span>
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-10 sm:mt-12">
          <AdaptiveHeroVisual
            centerLabel={t("compassCenter")}
            readinessLabel={t("readinessBadge")}
            hint3dLabel={t("compassHint3d")}
            hintGsapLabel={t("compassHintGsap")}
          />
        </div>
      </div>
    </section>
  );
}
