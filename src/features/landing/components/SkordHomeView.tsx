"use client";

import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Code2,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useState } from "react";
import { Link } from "@/i18n/navigation";
import {
  ECONOMICS_ROADMAP_CATALOG,
  IT_ROADMAP_CATALOG,
  MANAGEMENT_ROADMAP_CATALOG,
} from "@/features/roadmaps/catalog";
import type { LiveHomeJob } from "../live-jobs";
import { AboutCinemaSection } from "@/components/ui/about-cinema-section";
import FilmRidgeGalleryHero from "@/components/ui/film-ridge-gallery-hero";
import { SkillBridgeSplash } from "@/components/ui/skill-bridge-splash";
import { TiltedGridHero } from "@/components/ui/tilted-grid-hero";
import { WorkshopLight } from "@/components/ui/workshop-light";
import {
  SkordNavbar,
  type SkordNavbarCopy,
} from "@/components/layout/SkordNavbar";

const JOB_COVER_IMAGES = [
  "/images/skord-it-studio.jpg",
  "/images/partners/partner-1.jpg",
  "/images/partners/partner-2.jpg",
  "/images/partners/partner-3.jpg",
  "/images/partners/partner-4.jpg",
  "/images/skord-hero.jpg",
];

function countVideos(catalog: typeof IT_ROADMAP_CATALOG): number {
  return catalog.reduce(
    (sum, entry) =>
      sum +
      entry.stages.reduce(
        (sSum, st) =>
          sSum + 1 + st.branches.reduce((bSum, b) => bSum + b.topics.length, 0),
        0
      ),
    0
  );
}

export function SkordHomeView({
  locale,
  navbarCopy,
  liveJobs,
  totalLiveJobs,
}: {
  locale: "fr" | "ar" | "en";
  navbarCopy: SkordNavbarCopy;
  liveJobs: LiveHomeJob[];
  totalLiveJobs: number;
}) {
  const [heroReady, setHeroReady] = useState(false);
  const handleSplashComplete = useCallback(() => setHeroReady(true), []);

  const heroCopy =
    locale === "fr"
      ? {
          line1: "Des carrières qui",
          line2: "ne s'arrêtent jamais",
          body: "Des roadmaps vidéo gratuites, un profil structuré et un matching IA transparent vers des opportunités réelles en Tunisie et en remote.",
          ctaLabel: "Voir les offres live",
          ctaHref: `/${locale}/internships`,
          labels: [
            "Skill Bridge",
            "IT · Management · Économie",
            "Frame",
          ] as [string, string, string],
        }
      : locale === "ar"
        ? {
            line1: "مسارات مهنية",
            line2: "تتطوّر باستمرار",
            body: "خرائط طريق فيديو مجانية، ملف مهني منظم، ومطابقة ذكية وواضحة مع فرص عمل وتربّص حقيقية في تونس وعن بُعد.",
            ctaLabel: "تصفّح الفرص الآن",
            ctaHref: `/${locale}/internships`,
            labels: [
              "Skill Bridge",
              "التكنولوجيا · الإدارة · الاقتصاد",
              "Frame",
            ] as [string, string, string],
          }
        : {
            line1: "Careers that",
            line2: "never sit still",
            body: "Free video roadmaps, structured profiles, and transparent AI matching to real opportunities across Tunisia and remote teams.",
            ctaLabel: "Browse Live Jobs",
            ctaHref: `/${locale}/internships`,
            labels: [
              "Skill Bridge",
              "IT · Management · Economics",
              "Frame",
            ] as [string, string, string],
          };

  const domains = [
    {
      slug: "it",
      href: "/tracks/it",
      num: "01",
      icon: Code2,
      image: "/images/skord-it-studio.jpg",
      source: "freeCodeCamp",
      roadmapsCount: IT_ROADMAP_CATALOG.length,
      videosCount: countVideos(IT_ROADMAP_CATALOG),
      chips: ["Frontend", "Backend", "Data & AI", "Cyber"],
      title:
        locale === "fr"
          ? "Informatique & Logiciel"
          : locale === "ar"
            ? "تكنولوجيا المعلومات"
            : "IT & Software Engineering",
      desc:
        locale === "fr"
          ? "Des roadmaps A–Z structurées pour devenir développeur, data analyst ou ingénieur cybersécurité."
          : locale === "ar"
            ? "خرائط طريق متكاملة من الصفر حتى الاحتراف في البرمجة، البيانات، والأمن السيبراني."
            : "Structured A–Z roadmaps for web, backend, data, cloud, and cybersecurity careers.",
    },
    {
      slug: "management",
      href: "/tracks/management",
      num: "02",
      icon: Briefcase,
      image: "/images/partners/partner-2.jpg",
      source: "Simplilearn",
      roadmapsCount: MANAGEMENT_ROADMAP_CATALOG.length,
      videosCount: countVideos(MANAGEMENT_ROADMAP_CATALOG),
      chips: ["Agile & Scrum", "Marketing", "Product", "Supply Chain"],
      title:
        locale === "fr"
          ? "Management & Gestion"
          : locale === "ar"
            ? "الإدارة وتسيير المشاريع"
            : "Management & Operations",
      desc:
        locale === "fr"
          ? "Chef de projet, marketing digital, SEO, product management et excellence opérationnelle."
          : locale === "ar"
            ? "إدارة المشاريع، التسويق الرقمي، إدارة المنتجات، وسلسلة الإمداد والجودة."
            : "Project management, digital marketing, SEO, product strategy, and supply chain.",
    },
    {
      slug: "economics",
      href: "/tracks/economics",
      num: "03",
      icon: BarChart3,
      image: "/images/partners/partner-3.jpg",
      source: "CrashCourse · Accounting Stuff · Tony Bell",
      roadmapsCount: ECONOMICS_ROADMAP_CATALOG.length,
      videosCount: countVideos(ECONOMICS_ROADMAP_CATALOG),
      chips: ["Macro & Micro", "Bilan", "Cash Flow", "Power BI"],
      title:
        locale === "fr"
          ? "Économie, Finance & Comptabilité"
          : locale === "ar"
            ? "الاقتصاد والمالية والمحاسبة"
            : "Economics, Finance & Accounting",
      desc:
        locale === "fr"
          ? "Micro/macroéconomie, états financiers, comptabilité générale, Excel et tableaux de bord BI."
          : locale === "ar"
            ? "الاقتصاد الجزئي والكلي، القوائم المالية، المحاسبة، وExcel و Power BI."
            : "Macro & microeconomics, financial statements, accounting, Excel, and BI dashboards.",
    },
  ];

  const steps = [
    {
      num: "01",
      icon: UserPlus,
      title:
        locale === "fr"
          ? "Inscription rapide"
          : locale === "ar"
            ? "تسجيل سريع"
            : "Fast Signup",
      desc:
        locale === "fr"
          ? "Google ou e-mail en 10 secondes — aucun long formulaire à l'entrée."
          : locale === "ar"
            ? "عبر Google أو البريد الإلكتروني في ثوانٍ بدون استمارة طويلة."
            : "Sign up with Google or email in 10 seconds — zero long onboarding walls.",
    },
    {
      num: "02",
      icon: ShieldCheck,
      title:
        locale === "fr"
          ? "Profil professionnel"
          : locale === "ar"
            ? "ملف مهني منظم"
            : "Complete Your Profile",
      desc:
        locale === "fr"
          ? "Ajoutez gouvernorat, diplôme, langues, SIVP et expériences à votre rythme."
          : locale === "ar"
            ? "أضف ولايتك، شهادتك، لغاتك، وخبراتك وقتما تشاء."
            : "Add governorate, degree, languages, SIVP, and experience anytime.",
    },
    {
      num: "03",
      icon: Sparkles,
      title:
        locale === "fr"
          ? "Matching IA en direct"
          : locale === "ar"
            ? "مطابقة ذكية مباشرة"
            : "Live AI Matching",
      desc:
        locale === "fr"
          ? "Recevez un score transparent sur les vraies offres et comblez vos lacunes via les roadmaps."
          : locale === "ar"
            ? "احصل على نسبة تطابق واضحة مع الفرص الحقيقية وطوّر مهاراتك عبر خرائط الطريق."
            : "Get transparent match scores on real openings and close gaps with video roadmaps.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#111315]">
      <SkillBridgeSplash onComplete={handleSplashComplete} />
      {/* Untouched Public Skørd Top Navbar */}
      <SkordNavbar copy={navbarCopy} />

      {/* 01 · FILM RIDGE GALLERY HERO (Atmospheric Backdrop + Education Strip) */}
      <FilmRidgeGalleryHero
        line1={heroCopy.line1}
        line2={heroCopy.line2}
        body={heroCopy.body}
        ctaLabel={heroCopy.ctaLabel}
        ctaHref={heroCopy.ctaHref}
        ready={heroReady}
        height="100svh"
        className="pt-16"
        backdrop={
          <>
            <Image
              src="/images/skord-hero.jpg"
              alt="Skill Bridge studio backdrop"
              fill
              priority
              className="object-cover opacity-20"
            />
            <WorkshopLight />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111315] via-transparent to-[#111315]/60" />
          </>
        }
      />

      {/* 02 · ABOUT US (Cinema Preview + Floating Emerald Play Modal) */}
      <AboutCinemaSection locale={locale} />

      {/* Full-width accent divider line between About Us and Live Jobs */}
      <div className="h-[2px] w-full bg-[#0F766E]" />

      {/* 03 · LIVE JOBS (3D Curved TiltedGridHero + See All Button) */}
      <section className="relative bg-[#F8F7F4]">
        <TiltedGridHero
          images={JOB_COVER_IMAGES.map((src, idx) => ({
            src,
            alt: liveJobs[idx]?.title ?? "Live career opportunity",
          }))}
          tileHeight={30}
          aspectRatio={16 / 10}
          axis={54}
          curve={78}
          speed={4}
          className="h-[100svh] w-full bg-[#F8F7F4]"
        >
          <div className="relative z-10 flex h-full flex-col items-center justify-between px-5 py-16 text-center sm:px-10">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0F766E]">
                02 ·{" "}
                {locale === "fr"
                  ? "OFFRES EN DIRECT · TUNISIE & REMOTE"
                  : locale === "ar"
                    ? "فرص حقيقية مباشرة · تونس وعن بُعد"
                    : "LIVE OPPORTUNITIES · TUNISIA & REMOTE"}
              </p>
              <h2 className="mt-3 font-[family-name:var(--font-display)] text-5xl font-bold uppercase leading-[0.94] tracking-[-0.03em] text-[#111315] sm:text-6xl">
                {locale === "fr"
                  ? "Opportunités du moment"
                  : locale === "ar"
                    ? "أحدث الفرص المتاحة الآن"
                    : "Live Jobs Right Now"}
              </h2>
            </div>

            <div className="flex flex-col items-center gap-5">
              <p className="max-w-xl text-sm leading-relaxed text-[#111315]/75 sm:text-base">
                {locale === "fr"
                  ? "Des offres d'emploi, stages et PFE en Tunisie et en télétravail — mises à jour en continu et accessibles en un clic."
                  : locale === "ar"
                    ? "وظائف وفرص تربص ومشاريع تخرج في تونس وعن بُعد — متجددة باستمرار وبرابط تقديم مباشر."
                    : "Jobs, internships, and PFE roles across Tunisia and remote teams — refreshed continuously with direct apply links."}
              </p>
              <Link
                href="/internships"
                className="inline-flex min-h-12 items-center gap-2 bg-[#111315] px-8 text-xs font-bold uppercase tracking-[0.1em] text-[#F8F7F4] transition-colors hover:bg-[#0F766E]"
              >
                <span>
                  {locale === "fr"
                    ? `Voir toutes les offres (${totalLiveJobs})`
                    : locale === "ar"
                      ? `عرض كل الفرص (${totalLiveJobs})`
                      : `See All Jobs (${totalLiveJobs})`}
                </span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
            </div>
          </div>
        </TiltedGridHero>
      </section>

      {/* 04 · THE 3 CAREER DOMAINS (Museum-Grade Editorial Photo Cards!) */}
      <section className="flex min-h-[100svh] flex-col justify-center border-y border-[#111315]/15 bg-[#111315] py-20 text-[#F8F7F4]">
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-10 lg:px-14">
          <div className="flex flex-col items-center gap-4 pb-10 text-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0F766E]">
                03 ·{" "}
                {locale === "fr"
                  ? "3 DOMAINES · ROADMAPS GRATUITES"
                  : locale === "ar"
                    ? "3 مجالات · خرائط طريق مجانية"
                    : "3 CAREER DOMAINS · FREE ROADMAPS"}
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-[0.95] tracking-[-0.025em] sm:text-5xl">
                {locale === "fr"
                  ? "Choisissez votre filière"
                  : locale === "ar"
                    ? "اختر تخصصك"
                    : "Pick Your Career Domain"}
              </h2>
            </div>

            <Link
              href="/roadmaps"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4]/80 hover:text-[#0F766E]"
            >
              <span>All Roadmaps</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {domains.map((d) => {
              const Icon = d.icon;
              return (
                <Link
                  key={d.slug}
                  href={d.href}
                  className="group relative flex min-h-[460px] flex-col justify-between overflow-hidden border border-white/15 bg-[#1E1A18] p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#0F766E]"
                >
                  <Image
                    src={d.image}
                    alt={d.title}
                    fill
                    className="object-cover opacity-35 transition-all duration-700 group-hover:scale-110 group-hover:opacity-50"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111315] via-[#111315]/70 to-[#111315]/40" />

                  <div className="relative z-10 flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center border border-white/25 bg-[#111315]/70 text-[#F8F7F4] backdrop-blur-md transition-colors group-hover:border-[#0F766E] group-hover:bg-[#0F766E]">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-2xl font-bold text-white/35 transition-colors group-hover:text-[#0F766E]">
                      {d.num}
                    </span>
                  </div>

                  <div className="relative z-10 mt-auto space-y-4">
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F766E]">
                      {d.source}
                    </p>
                    <h3 className="font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-[0.95] tracking-[-0.02em]">
                      {d.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#F8F7F4]/80">
                      {d.desc}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {d.chips.map((chip) => (
                        <span
                          key={chip}
                          className="border border-white/20 bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F8F7F4] backdrop-blur-sm"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between border-t border-white/15 pt-4">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#F8F7F4]/75">
                        <PlayCircle className="h-3.5 w-3.5 text-[#0F766E]" />
                        {d.roadmapsCount} paths · {d.videosCount} videos
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F766E] transition-transform group-hover:translate-x-1">
                        <span>Open Roadmap</span>
                        <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 05 · HOW IT WORKS (3 Simple Steps + Company Strip) */}
      <section
        id="how-it-works"
        className="mx-auto flex min-h-[100svh] max-w-[1440px] flex-col justify-center px-5 py-20 sm:px-10 lg:px-14"
      >
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0F766E]">
            04 ·{" "}
            {locale === "fr"
              ? "COMMENT ÇA MARCHE"
              : locale === "ar"
                ? "كيف تعمل المنصة"
                : "HOW IT WORKS"}
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-[0.95] tracking-[-0.025em] sm:text-5xl">
            {locale === "fr"
              ? "Simple. Transparent. Réel."
              : locale === "ar"
                ? "بسيط. شفاف. حقيقي."
                : "Simple. Fair. Real."}
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.num}
                className="border border-[#111315]/15 bg-[#FFFFFF] p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center bg-[#111315] text-[#F8F7F4]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xl font-bold text-[#0F766E]">
                    {s.num}
                  </span>
                </div>
                <h3 className="mt-5 font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#111315]">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#111315]/70">
                  {s.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Company Reverse-Matching Callout Bar */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-6 bg-[#0F766E] p-8 text-[#F8F7F4]">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#F8F7F4]/85">
              {locale === "fr"
                ? "Entreprises & Startups en Tunisie"
                : locale === "ar"
                  ? "الشركات والمؤسسات في تونس"
                  : "Hiring in Tunisia?"}
            </p>
            <h3 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold uppercase">
              {locale === "fr"
                ? "Trouvez des candidats classés par compétences & SIVP."
                : locale === "ar"
                  ? "اعثر على أفضل المرشحين المرتّبين حسب المهارات."
                  : "Get ranked, opted-in student matches for your PFE & junior roles."}
            </h3>
          </div>
          <Link
            href="/signup?role=company"
            className="inline-flex min-h-12 items-center gap-2 bg-[#111315] px-6 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] transition-colors hover:bg-[#F8F7F4] hover:text-[#111315]"
          >
            <span>Post an Opportunity</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      </section>

      {/* 05 · EDITORIAL 4-COLUMN FOOTER */}
      <footer className="border-t border-white/10 bg-[#111315] text-[#F8F7F4]">
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-10 lg:px-14">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
            {/* Brand Column */}
            <div className="space-y-4 lg:col-span-4">
              <Link
                href="/"
                className="font-[family-name:var(--font-display)] text-3xl font-bold lowercase tracking-[-0.03em] text-[#F8F7F4]"
              >
                skill<span className="text-[#0F766E]"> </span>bridge
              </Link>
              <p className="max-w-sm text-sm leading-relaxed text-[#F8F7F4]/70">
                {locale === "fr"
                  ? "La plateforme tunisienne qui relie étudiants, jeunes diplômés et entreprises grâce au matching IA transparent et aux roadmaps gratuites."
                  : locale === "ar"
                    ? "المنصة التونسية التي تربط الطلبة والخريجين بالشركات عبر مطابقة ذكية وواضحة وخرائط طريق مجانية."
                    : "Helping students and graduates across Tunisia connect with real opportunities through transparent AI matching and structured career roadmaps."}
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <Link
                  href="/signup"
                  className="inline-flex min-h-9 items-center bg-[#0F766E] px-4 text-[11px] font-bold uppercase tracking-wider text-[#F8F7F4] transition-colors hover:bg-[#F8F7F4] hover:text-[#111315]"
                >
                  Get Started
                </Link>
                <Link
                  href="/about"
                  className="inline-flex min-h-9 items-center border border-white/25 px-4 text-[11px] font-bold uppercase tracking-wider text-[#F8F7F4] transition-colors hover:border-[#0F766E] hover:text-[#0F766E]"
                >
                  About Us
                </Link>
              </div>
            </div>

            {/* Platform Links */}
            <div className="lg:col-span-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">
                Platform
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-[#F8F7F4]/75">
                <li>
                  <Link href="/internships" className="hover:text-[#F8F7F4]">
                    Jobs & Internships
                  </Link>
                </li>
                <li>
                  <Link href="/jobs" className="hover:text-[#F8F7F4]">
                    Dream Job
                  </Link>
                </li>
                <li>
                  <Link href="/roadmaps" className="hover:text-[#F8F7F4]">
                    Roadmaps
                  </Link>
                </li>
                <li>
                  <Link href="/portfolio" className="hover:text-[#F8F7F4]">
                    Portfolio & Profile
                  </Link>
                </li>
              </ul>
            </div>

            {/* Career Domains */}
            <div className="lg:col-span-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">
                Domains
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-[#F8F7F4]/75">
                <li>
                  <Link href="/tracks/it" className="hover:text-[#F8F7F4]">
                    IT & Software
                  </Link>
                </li>
                <li>
                  <Link href="/tracks/management" className="hover:text-[#F8F7F4]">
                    Management & Operations
                  </Link>
                </li>
                <li>
                  <Link href="/tracks/economics" className="hover:text-[#F8F7F4]">
                    Economics & Finance
                  </Link>
                </li>
                <li>
                  <Link href="/tracks/accounting" className="hover:text-[#F8F7F4]">
                    Accounting & Audit
                  </Link>
                </li>
              </ul>
            </div>

            {/* Company & Contact */}
            <div className="lg:col-span-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">
                Company
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-[#F8F7F4]/75">
                <li>
                  <Link href="/about" className="hover:text-[#F8F7F4]">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/partners" className="hover:text-[#F8F7F4]">
                    Partners
                  </Link>
                </li>
                <li>
                  <Link href="/signup?role=company" className="hover:text-[#F8F7F4]">
                    For Companies
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:text-[#F8F7F4]">
                    Sign In
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#F8F7F4]/55">
            <p>© {new Date().getFullYear()} Skill Bridge. All rights reserved.</p>
            <p>Built for students, graduates & employers in Tunisia.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
