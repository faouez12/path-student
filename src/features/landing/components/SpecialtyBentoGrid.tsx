import {
  ArrowUpRight,
  Briefcase,
  Calculator,
  Code2,
  TrendingUp,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { getSpecialtyToken } from "@/lib/tokens";
import { cn } from "@/lib/utils";
import type { LandingFieldItem } from "../types";

const FIELD_ICONS = {
  it: Code2,
  management: Briefcase,
  economics: TrendingUp,
  accounting: Calculator,
} as const;

type SpecialtyBentoGridProps = {
  fields: LandingFieldItem[];
};

/**
 * Architectural hairline grid inspired by lenis.dev feature rows, mapped to backend SEED_FIELDS.
 */
export async function SpecialtyBentoGrid({ fields }: SpecialtyBentoGridProps) {
  const t = await getTranslations("landing.specialties");

  return (
    <section id="specialties" className="border-t border-border-subtle py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-reveal="" className="max-w-2xl">
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            {t("subtitle")}
          </p>
        </div>

        {fields.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-border-subtle bg-card p-6 text-sm text-muted-foreground">
            {t("emptyFallback")}
          </div>
        ) : (
          <div
            data-reveal=""
            className="mt-10 grid gap-px overflow-hidden rounded-3xl border border-border-subtle bg-border-subtle sm:grid-cols-2"
          >
            {fields.map((field, index) => {
              const token = getSpecialtyToken(field.slug);
              const Icon =
                FIELD_ICONS[field.slug as keyof typeof FIELD_ICONS] ?? Code2;
              const numLabel = String(index + 1).padStart(2, "0");

              return (
                <article
                  key={field.id}
                  className="group relative flex flex-col justify-between bg-card p-7 transition-colors duration-150 hover:bg-muted/60 sm:p-9"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-semibold text-muted-foreground">
                          {numLabel}
                        </span>
                        <span
                          className={cn(
                            "flex h-10 w-10 items-center justify-center rounded-xl",
                            token.iconBgClass
                          )}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                      </div>

                      {field.isActive ? (
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-3 py-1 font-mono text-xs font-semibold",
                            token.badgeClass
                          )}
                        >
                          {t("jobsAvailable", { count: field.jobCount })}
                        </span>
                      ) : (
                        <Badge variant="neutral">{t("comingSoon")}</Badge>
                      )}
                    </div>

                    <h3 className="mt-6 text-xl font-bold tracking-tight text-card-foreground">
                      {field.name}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                      {field.description}
                    </p>
                  </div>

                  <div className="mt-8 flex items-center justify-between">
                    <span
                      aria-hidden="true"
                      className={cn("h-1 w-10 rounded-full", token.barClass)}
                    />
                    <Link
                      href="/demo"
                      className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-hover"
                    >
                      <span>{t("exploreField")}</span>
                      <ArrowUpRight
                        className="h-4 w-4 rtl:-scale-x-100"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
