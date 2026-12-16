import { CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";

/**
 * Electric Indigo AI-assessed vs Emerald Mentor-verified trust comparison + sample Readiness card.
 */
export async function TrustSignalsSection() {
  const t = await getTranslations("landing.trust");

  return (
    <section id="trust" className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-reveal="" className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              {t("title")}
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
              {t("subtitle")}
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-border-subtle bg-card p-6">
                <Badge variant="ai">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  {t("aiTitle")}
                </Badge>
                <p className="mt-3.5 text-sm leading-relaxed text-muted-foreground">
                  {t("aiDesc")}
                </p>
              </div>

              <div className="rounded-3xl border border-border-subtle bg-card p-6">
                <Badge variant="mentor">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {t("mentorTitle")}
                </Badge>
                <p className="mt-3.5 text-sm leading-relaxed text-muted-foreground">
                  {t("mentorDesc")}
                </p>
              </div>
            </div>

            <p className="mt-6 text-xs font-medium text-muted-foreground">
              {t("partnersLabel")}
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-border-subtle bg-card p-7 shadow-sm">
              <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-4">
                <span className="text-xs font-semibold text-muted-foreground">
                  {t("sampleHeading")}
                </span>
                <Badge variant="unlocked">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {t("sampleUnlocked")}
                </Badge>
              </div>

              <div className="mt-5 flex items-baseline justify-between gap-2">
                <p className="text-base font-bold text-card-foreground">
                  {t("sampleRole")}
                </p>
                <span className="font-mono text-2xl font-bold text-[#10B981]">
                  {t("sampleScore")}
                </span>
              </div>

              <div
                aria-hidden="true"
                className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-muted"
              >
                <div className="h-full w-[74%] rounded-full bg-[#10B981]" />
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <Badge variant="mentor">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  React & TypeScript
                </Badge>
                <Badge variant="ai">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Git Workflow
                </Badge>
                <Badge variant="xp">+180 XP</Badge>
              </div>

              <p className="mt-4 text-xs text-muted-foreground">
                {t("sampleNote")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
