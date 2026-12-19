import { ArrowRight, Briefcase, Compass, Globe, ShieldCheck, Sparkles, Users } from "lucide-react";
import { setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { RoadmapSidebarShell } from "@/components/layout/RoadmapSidebarShell";
import { getRoadmapShellCopy } from "@/features/roadmaps/copy";
import { Link } from "@/i18n/navigation";
import { parseLocale } from "@/server/i18n/locale";

type AboutPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function AboutPage({ params }: AboutPageProps) {
  const { locale: rawLocale } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const sidebarCopy = await getRoadmapShellCopy();

  const pillars = [
    {
      icon: Compass,
      num: "01",
      title:
        locale === "fr"
          ? "Clarté avant tout"
          : locale === "ar"
            ? "الوضوح أولاً"
            : "Clarity Before Applications",
      desc:
        locale === "fr"
          ? "Beaucoup d'étudiants choisissent une filière sans connaître les métiers réels ni les compétences attendues. Nous relions chaque parcours à des offres concrètes."
          : locale === "ar"
            ? "كثير من الطلبة يختارون تخصصاتهم دون رؤية واضحة لسوق العمل. نربط كل مسار بفرص ومهارات حقيقية."
            : "Too many students graduate without seeing what employers actually hire for. Every domain and roadmap connects directly to real job requirements.",
    },
    {
      icon: Sparkles,
      num: "02",
      title:
        locale === "fr"
          ? "Matching IA transparent"
          : locale === "ar"
            ? "مطابقة ذكية شفافة"
            : "Transparent AI Matching",
      desc:
        locale === "fr"
          ? "Notre algorithme explique clairement pourquoi une offre correspond à votre profil : compétences acquises, expériences, langues, diplôme et localisation."
          : locale === "ar"
            ? "خوارزميتنا تشرح بوضوح سبب ملاءمة كل فرصة لملفك: المهارات، الخبرات، اللغات، الشهادة، والموقع."
            : "Our 6-factor scoring model shows why each opening fits — matching skills, missing skills, experience, education, languages, and location preferences.",
    },
    {
      icon: ShieldCheck,
      num: "03",
      title:
        locale === "fr"
          ? "Conçu avec respect de la vie privée"
          : locale === "ar"
            ? "احترام كامل للخصوصية"
            : "Respect & Fairness by Design",
      desc:
        locale === "fr"
          ? "Vos données personnelles sensibles restent protégées et nos classements se basent uniquement sur vos compétences, réalisations et préférences."
          : locale === "ar"
            ? "بياناتك محمية دائماً ويعتمد التصنيف فقط على مهاراتك وإنجازاتك وتفضيلاتك المهنية."
            : "We focus strictly on skills, projects, education, and preferences — never protected personal characteristics — and never submit applications without your consent.",
    },
  ];

  const stats = [
    { value: "3", label: locale === "fr" ? "Domaines clés" : "Core Career Domains" },
    { value: "36", label: locale === "fr" ? "Métiers cartographiés" : "Mapped Target Roles" },
    { value: "100%", label: locale === "fr" ? "Offres réelles & directes" : "Direct Employer Links" },
    { value: "FR · AR · EN", label: locale === "fr" ? "Trilingue" : "Multilingual Experience" },
  ];

  return (
    <RoadmapSidebarShell copy={sidebarCopy}>
      <div className="space-y-16">
        {/* Editorial Hero */}
        <section className="grid items-center gap-10 border-b border-[#111315]/15 pb-14 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0F766E]">
              {locale === "fr" ? "À PROPOS DE SKILL BRIDGE" : locale === "ar" ? "من نحن" : "ABOUT SKILL BRIDGE"}
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-5xl font-bold uppercase leading-[0.94] tracking-[-0.03em] text-[#111315] sm:text-6xl">
              {locale === "fr"
                ? "Bridger le fossé entre études et premier emploi en Tunisie."
                : locale === "ar"
                  ? "جسر حقيقي بين الدراسة وأول فرصة عمل في تونس."
                  : "Closing the gap between university and real careers."}
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-[#111315]/75">
              {locale === "fr"
                ? "Skill Bridge réunit en un seul espace des offres d'emploi et PFE réelles, un profil candidat structuré, un matching IA transparent et des roadmaps vidéo gratuites en IT, Management et Économie."
                : locale === "ar"
                  ? "تجمع Skill Bridge في مكان واحد فرص العمل والتربص الحقيقية، ملف مهني متكامل، مطابقة ذكية بالذكاء الاصطناعي، وخرائط طريق مجانية في تكنولوجيا المعلومات والإدارة والاقتصاد."
                  : "Skill Bridge brings together live job & PFE opportunities, a structured candidate profile, transparent AI matching, and free curated video roadmaps across IT, Management, and Economics."}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/internships"
                className="inline-flex min-h-11 items-center gap-2 bg-[#111315] px-6 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] transition-colors hover:bg-[#0F766E]"
              >
                <Briefcase className="h-4 w-4" />
                <span>Explore Jobs</span>
              </Link>
              <Link
                href="/roadmaps"
                className="inline-flex min-h-11 items-center gap-2 border border-[#111315] bg-[#FFFFFF] px-6 text-xs font-bold uppercase tracking-wider text-[#111315] transition-colors hover:bg-[#111315] hover:text-[#F8F7F4]"
              >
                <span>Browse Roadmaps</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
            </div>
          </div>

          <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#111315]/20 bg-[#111315] lg:col-span-5">
            <Image
              src="/images/skord-hero.jpg"
              alt="Skill Bridge mission"
              fill
              className="object-cover"
            />
          </div>
        </section>

        {/* Key Numbers Strip */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="border border-[#111315]/15 bg-[#FFFFFF] p-6"
            >
              <p className="font-[family-name:var(--font-display)] text-4xl font-bold text-[#0F766E]">
                {s.value}
              </p>
              <p className="mt-2 text-xs font-bold uppercase tracking-wider text-[#111315]/70">
                {s.label}
              </p>
            </div>
          ))}
        </section>

        {/* Mission Pillars */}
        <section className="space-y-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0F766E]">
              OUR PRINCIPLES
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold uppercase text-[#111315]">
              Why we built this differently
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {pillars.map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.num}
                  className="border border-[#111315]/15 bg-[#FFFFFF] p-7"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center bg-[#111315] text-[#F8F7F4]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xl font-bold text-[#0F766E]">
                      {p.num}
                    </span>
                  </div>
                  <h3 className="mt-5 font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#111315]">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#111315]/75">
                    {p.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Two-Sided Community Callout */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="bg-[#111315] p-8 text-[#F8F7F4]">
            <Globe className="h-6 w-6 text-[#0F766E]" />
            <h3 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-bold uppercase">
              For Students & Graduates
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#F8F7F4]/75">
              Build your profile once, discover real local & remote jobs, and follow curated free video roadmaps to close skill gaps at your own pace.
            </p>
            <Link
              href="/signup"
              className="mt-6 inline-flex min-h-10 items-center gap-2 bg-[#0F766E] px-5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#F8F7F4] hover:text-[#111315]"
            >
              <span>Create Student Account</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="bg-[#0F766E] p-8 text-[#F8F7F4]">
            <Users className="h-6 w-6 text-[#111315]" />
            <h3 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-bold uppercase">
              For Companies & Startups
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#F8F7F4]/90">
              Publish your PFE, internship, or junior roles and receive ranked, opted-in student recommendations matched by skills and readiness.
            </p>
            <Link
              href="/signup?role=company"
              className="mt-6 inline-flex min-h-10 items-center gap-2 bg-[#111315] px-5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#F8F7F4] hover:text-[#111315]"
            >
              <span>Partner With Us</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </div>
    </RoadmapSidebarShell>
  );
}
