import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * Obsidian dark closing callout with Electric Indigo primary CTA matching Hero aesthetic.
 */
export async function FinalCtaBanner() {
  const t = await getTranslations("landing.cta");

  return (
    <section className="pb-16 sm:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          data-reveal=""
          className="relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-3xl border border-[#1F2430] bg-[#090A0F] px-7 py-12 text-white shadow-xl sm:px-12 lg:flex-row lg:items-center"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 end-1/4 h-64 w-64 rounded-full bg-[#4F46E5]/25 blur-3xl"
          />

          <div className="relative z-10 max-w-2xl">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
              {t("title")}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
              {t("subtitle")}
            </p>
          </div>

          <Link
            href="/demo"
            className={cn(
              buttonVariants({ variant: "primary", size: "lg" }),
              "relative z-10 shrink-0 rounded-2xl"
            )}
          >
            <span>{t("button")}</span>
            <ArrowRight
              className="h-4 w-4 rtl:rotate-180"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
