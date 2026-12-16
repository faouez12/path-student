import { Compass, Flag, Rocket } from "lucide-react";
import { getTranslations } from "next-intl/server";

/**
 * Sequential 3-step student progression strip styled cleanly over Cool Ice surface.
 */
export async function JourneyStepsStrip() {
  const t = await getTranslations("landing.steps");

  const steps = [
    {
      num: "01",
      title: t("step1Title"),
      desc: t("step1Desc"),
      icon: Compass,
    },
    {
      num: "02",
      title: t("step2Title"),
      desc: t("step2Desc"),
      icon: Rocket,
    },
    {
      num: "03",
      title: t("step3Title"),
      desc: t("step3Desc"),
      icon: Flag,
    },
  ];

  return (
    <section
      id="how-it-works"
      className="border-y border-border-subtle bg-muted/60 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-reveal="" className="max-w-2xl">
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            {t("subtitle")}
          </p>
        </div>

        <ol data-reveal="" className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <li
                key={step.num}
                className="flex flex-col rounded-3xl border border-border-subtle bg-card p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-semibold text-primary">
                    {step.num}
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
                <h3 className="mt-6 text-lg font-bold tracking-tight text-card-foreground">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {step.desc}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
