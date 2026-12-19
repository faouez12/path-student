"use client";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Building2,
  Code2,
  Globe,
  MapPin,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import {
  ECONOMICS_ROADMAP_CATALOG,
  IT_ROADMAP_CATALOG,
  MANAGEMENT_ROADMAP_CATALOG,
} from "@/features/roadmaps/catalog";
import type { LiveHomeJob } from "../live-jobs";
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

function formatCategoryLabel(category: string): string {
  switch (category) {
    case "pfe":
      return "PFE";
    case "internship":
      return "Stage";
    case "graduate":
      return "Graduate";
    case "apprenticeship":
      return "Apprenticeship";
    case "freelance":
      return "Freelance";
    default:
      return "Full-Time";
  }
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
  const [activeSlide, setActiveSlide] = useState<0 | 1>(0);

  const slides = [
    {
      eyebrow:
        locale === "fr"
          ? `${totalLiveJobs > 0 ? totalLiveJobs : "40+"} Opportunités réelles en direct`
          : locale === "ar"
            ? `${totalLiveJobs > 0 ? totalLiveJobs : "+40"} فرصة حقيقية مباشرة الآن`
            : `${totalLiveJobs > 0 ? totalLiveJobs : "40+"} Live Verified Opportunities`,
      title:
        locale === "fr"
          ? "Des jobs réels en Tunisie & en remote adaptés à votre profil."
          : locale === "ar"
            ? "وظائف وفرص تربّص حقيقية في تونس وعن بُعد تناسب ملفك."
            : "Real Tunisia & remote jobs matched to your profile.",
      subtitle:
        locale === "fr"
          ? "Inscription rapide, profil professionnel complet et matching IA transparent vers des offres vérifiées."
          : locale === "ar"
            ? "تسجيل سريع، ملف مهني متكامل، ومطابقة ذكية مع فرص عمل وتربّص حقيقية."
            : "Fast signup, structured career profile, and transparent AI matching to real opportunities.",
      primaryCta:
        locale === "fr"
          ? "Voir les offres live"
          : locale === "ar"
            ? "تصفّح الفرص الآن"
            : "Browse Live Jobs",
      primaryHref: "/internships",
      secondaryCta:
        locale === "fr"
          ? "Créer mon compte"
          : locale === "ar"
            ? "إنشاء حساب مجاني"
            : "Sign Up Free",
      secondaryHref: "/signup",
      image: "/images/skord-hero.jpg",
    },
    {
      eyebrow:
        locale === "fr"
          ? "Recrutement inversé · Entreprises"
          : locale === "ar"
            ? "التوظيف العكسي · للشركات"
            : "Reverse Recruitment · For Companies",
      title:
        locale === "fr"
          ? "Recrutez des talents tunisiens déjà qualifiés pour vos PFE & juniors."
          : locale === "ar"
            ? "وظّف طلبة ومواهب تونسية جاهزة لمشاريع التخرج والوظائف."
            : "Hire ranked, opted-in Tunisian talent for PFE & junior roles.",
      subtitle:
        locale === "fr"
          ? "Publiez une offre une seule fois. Notre moteur IA vous propose des candidats classés par compétences et éligibilité SIVP."
          : locale === "ar"
            ? "انشر عرضك مرة واحدة، وسيقوم الذكاء الاصطناعي بترتيب أنسب المرشحين حسب المهارات والأهلية."
            : "Post once. Our 6-factor matching engine ranks opted-in candidates by verified skills, projects, and SIVP eligibility.",
      primaryCta:
        locale === "fr"
          ? "Publier une offre"
          : locale === "ar"
            ? "نشر فرصة عمل"
            : "Post an Opportunity",
      primaryHref: "/signup?role=company",
      secondaryCta:
        locale === "fr"
          ? "Comment ça marche"
          : locale === "ar"
            ? "كيف تعمل المنصة"
            : "How It Works",
      secondaryHref: "#how-it-works",
      image: "/images/skord-it-studio.jpg",
    },
  ] as const;

  const slide = slides[activeSlide];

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
      {/* Untouched Public Skørd Top Navbar */}
      <SkordNavbar copy={navbarCopy} />

      {/* 01 · 2-SLIDE EDITORIAL HERO */}
      <section className="relative min-h-[100svh] overflow-hidden bg-[#111315] text-[#F8F7F4]">
        <Image
          key={slide.image}
          src={slide.image}
          alt={slide.title}
          fill
          priority
          className="object-cover opacity-45 transition-opacity duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111315] via-[#111315]/55 to-[#111315]/70" />

        <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-[1440px] flex-col justify-end px-5 pb-16 pt-28 sm:px-10 lg:px-14">
          <div className="max-w-4xl space-y-6">
            <span className="inline-flex items-center gap-2 border border-[#F8F7F4]/25 bg-[#111315]/60 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#F8F7F4] backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#0F766E]" />
              {slide.eyebrow}
            </span>

            <h1 className="font-[family-name:var(--font-display)] text-5xl font-bold uppercase leading-[0.94] tracking-[-0.03em] sm:text-7xl">
              {slide.title}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-[#F8F7F4]/85 sm:text-lg">
              {slide.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={slide.primaryHref}
                className="inline-flex min-h-12 items-center gap-2 bg-[#0F766E] px-6 text-xs font-bold uppercase tracking-[0.1em] text-[#F8F7F4] transition-colors hover:bg-[#F8F7F4] hover:text-[#111315]"
              >
                <span>{slide.primaryCta}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
              <Link
                href={slide.secondaryHref}
                className="inline-flex min-h-12 items-center gap-2 border border-[#F8F7F4]/40 bg-transparent px-6 text-xs font-bold uppercase tracking-[0.1em] text-[#F8F7F4] transition-colors hover:bg-[#F8F7F4] hover:text-[#111315]"
              >
                <span>{slide.secondaryCta}</span>
              </Link>
            </div>
          </div>

          {/* 2-Slide Controls */}
          <div className="mt-12 flex items-center justify-between border-t border-white/15 pt-6">
            <div className="flex items-center gap-3">
              {[0, 1].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveSlide(idx as 0 | 1)}
                  aria-label={`Slide ${idx + 1}`}
                  className={cn(
                    "cursor-pointer transition-all",
                    activeSlide === idx
                      ? "h-2 w-12 bg-[#0F766E]"
                      : "h-2 w-6 bg-white/30 hover:bg-white/60"
                  )}
                />
              ))}
              <span className="ms-2 font-mono text-xs text-[#F8F7F4]/70">
                0{activeSlide + 1} / 02 —{" "}
                {activeSlide === 0 ? "Students" : "Companies"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() => setActiveSlide((s) => (s === 0 ? 1 : 0))}
                className="flex h-10 w-10 cursor-pointer items-center justify-center border border-white/25 text-[#F8F7F4] transition-colors hover:bg-white hover:text-[#111315]"
              >
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => setActiveSlide((s) => (s === 0 ? 1 : 0))}
                className="flex h-10 w-10 cursor-pointer items-center justify-center border border-white/25 text-[#F8F7F4] transition-colors hover:bg-white hover:text-[#111315]"
              >
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 02 · LIVE REAL JOBS (Photographic Cards Pulled From Postgres!) */}
      <section className="mx-auto flex min-h-[100svh] max-w-[1440px] flex-col justify-center px-5 py-20 sm:px-10 lg:px-14">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#111315]/15 pb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0F766E]">
              01 ·{" "}
              {locale === "fr"
                ? "OFFRES EN DIRECT · TUNISIE & REMOTE"
                : locale === "ar"
                  ? "فرص حقيقية مباشرة · تونس وعن بُعد"
                  : "LIVE VERIFIED OPPORTUNITIES · TUNISIA & REMOTE"}
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-[0.95] tracking-[-0.025em] sm:text-5xl">
              {locale === "fr"
                ? "Opportunités réelles du moment"
                : locale === "ar"
                  ? "أحدث الفرص المتاحة الآن"
                  : "Live Jobs Right Now"}
            </h2>
          </div>

          <Link
            href="/internships"
            className="inline-flex min-h-11 items-center gap-2 border border-[#111315] bg-[#111315] px-5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] transition-colors hover:bg-[#0F766E] hover:border-[#0F766E]"
          >
            <span>
              {locale === "fr"
                ? `Voir les ${totalLiveJobs} offres`
                : locale === "ar"
                  ? `عرض كل الفرص (${totalLiveJobs})`
                  : `View all ${totalLiveJobs} live jobs`}
            </span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>

        {liveJobs.length > 0 ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {liveJobs.map((job, idx) => {
              const coverImg = JOB_COVER_IMAGES[idx % JOB_COVER_IMAGES.length]!;
              const initials = job.companyName.slice(0, 2).toUpperCase();
              const applyHref = job.externalUrl || "/internships";
              const isExternal = Boolean(job.externalUrl);

              return (
                <article
                  key={job.id}
                  className="group flex flex-col overflow-hidden border border-[#111315]/15 bg-[#FFFFFF] transition-all duration-300 hover:-translate-y-1 hover:border-[#111315] hover:shadow-[0_20px_40px_-24px_rgba(20,18,16,0.35)]"
                >
                  {/* Editorial Photo Header */}
                  <div className="relative h-44 w-full overflow-hidden bg-[#111315]">
                    <Image
                      src={coverImg}
                      alt={job.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#111315]/90 via-[#111315]/30 to-transparent" />

                    <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                      <span className="bg-[#0F766E] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F8F7F4]">
                        {formatCategoryLabel(job.category)}
                      </span>
                      <span className="inline-flex items-center gap-1 border border-white/25 bg-[#111315]/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#F8F7F4] backdrop-blur-sm">
                        {job.workMode === "remote" ? (
                          <Globe className="h-3 w-3 text-[#0F766E]" />
                        ) : (
                          <MapPin className="h-3 w-3 text-[#0F766E]" />
                        )}
                        {job.isTunisia ? "Tunisia" : job.workMode}
                      </span>
                    </div>

                    <div className="absolute inset-x-4 bottom-3 flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#F8F7F4] font-mono text-[11px] font-bold text-[#111315]">
                        {initials}
                      </span>
                      <div className="min-w-0 text-[#F8F7F4]">
                        <p className="truncate text-xs font-bold">{job.companyName}</p>
                        <p className="truncate text-[10px] text-[#F8F7F4]/75">
                          {job.city}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="line-clamp-2 font-[family-name:var(--font-display)] text-2xl font-bold uppercase leading-[1.05] tracking-[-0.015em] text-[#111315]">
                        {job.title}
                      </h3>
                      <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#111315]/55">
                        <Building2 className="h-3 w-3 text-[#0F766E]" />
                        via {job.sourceName}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#111315]/10 pt-4">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
                        Verified Source
                      </span>
                      {isExternal ? (
                        <a
                          href={applyHref}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#111315] transition-colors hover:text-[#0F766E]"
                        >
                          <span>Apply Direct</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <Link
                          href="/internships"
                          className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#111315] transition-colors hover:text-[#0F766E]"
                        >
                          <span>View Offer</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-8 border border-[#111315]/15 bg-[#FFFFFF] p-8 text-center text-sm text-[#111315]/70">
            Live opportunities are syncing — visit{" "}
            <Link href="/internships" className="font-bold underline">
              /internships
            </Link>{" "}
            to explore available offers.
          </div>
        )}
      </section>

      {/* 03 · THE 3 CAREER DOMAINS (Museum-Grade Editorial Photo Cards!) */}
      <section className="flex min-h-[100svh] flex-col justify-center border-y border-[#111315]/15 bg-[#111315] py-20 text-[#F8F7F4]">
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-10 lg:px-14">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0F766E]">
                02 ·{" "}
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

      {/* 04 · HOW IT WORKS (3 Simple Steps + Company Strip) */}
      <section
        id="how-it-works"
        className="mx-auto flex min-h-[100svh] max-w-[1440px] flex-col justify-center px-5 py-20 sm:px-10 lg:px-14"
      >
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0F766E]">
          03 ·{" "}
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
                path<span className="text-[#0F766E]">/</span>student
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
            <p>© {new Date().getFullYear()} PathStudent. All rights reserved.</p>
            <p>Built for students, graduates & employers in Tunisia.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
