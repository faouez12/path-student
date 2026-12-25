"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useCallback, useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import ReadingMorphCard from "@/components/ui/reading-morph-card";
import { DOMAIN_SCENES } from "@/features/roadmaps/domain-media";
import {
  ECONOMICS_ROADMAP_CATALOG,
  IT_ROADMAP_CATALOG,
  MANAGEMENT_ROADMAP_CATALOG,
} from "@/features/roadmaps/catalog";
import type { LiveHomeJob } from "../live-jobs";
import { AboutCinemaSection } from "@/components/ui/about-cinema-section";
import { CampusShowcaseSection } from "@/components/ui/campus-showcase-section";
import FilmRidgeGalleryHero from "@/components/ui/film-ridge-gallery-hero";
import { SkillBridgeSplash } from "@/components/ui/skill-bridge-splash";
import { WorkshopLight } from "@/components/ui/workshop-light";
import {
  SkordNavbar,
  type SkordNavbarCopy,
} from "@/components/layout/SkordNavbar";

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
}: {
  locale: "fr" | "ar" | "en";
  navbarCopy: SkordNavbarCopy;
  liveJobs?: LiveHomeJob[];
  totalLiveJobs?: number;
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

  const router = useRouter();
  const domains = [
    {
      slug: "it" as const,
      href: "/tracks/it",
      num: "01",
      source: "freeCodeCamp · Curated Paths",
      roadmapsCount: IT_ROADMAP_CATALOG.length,
      videosCount: countVideos(IT_ROADMAP_CATALOG),
      focusLabel: "Web · AI · Cloud",
      title:
        locale === "fr"
          ? "Informatique & Logiciel"
          : locale === "ar"
            ? "تكنولوجيا المعلومات"
            : "IT & Software",
      desc:
        locale === "fr"
          ? "Des roadmaps A–Z structurées pour devenir développeur, data analyst ou ingénieur cybersécurité."
          : locale === "ar"
            ? "خرائط طريق متكاملة من الصفر حتى الاحتراف في البرمجة، البيانات، والأمن السيبراني."
            : "Frontend, Backend, Fullstack, Data, Cybersecurity & DevOps — explore the clean A–Z roadmap and click any topic to stream its video.",
    },
    {
      slug: "management" as const,
      href: "/tracks/management",
      num: "02",
      source: "Simplilearn · Curated Paths",
      roadmapsCount: MANAGEMENT_ROADMAP_CATALOG.length,
      videosCount: countVideos(MANAGEMENT_ROADMAP_CATALOG),
      focusLabel: "Agile · SEO · Ops",
      title:
        locale === "fr"
          ? "Management & Gestion"
          : locale === "ar"
            ? "الإدارة والمشاريع"
            : "Management",
      desc:
        locale === "fr"
          ? "Chef de projet, marketing digital, SEO, product management et excellence opérationnelle."
          : locale === "ar"
            ? "إدارة المشاريع، التسويق الرقمي، إدارة المنتجات، وسلسلة الإمداد والجودة."
            : "Project Management (Agile, Scrum, PMP), Digital Marketing, SEO, Product Management, Supply Chain & Lean Six Sigma.",
    },
    {
      slug: "economics" as const,
      href: "/tracks/economics",
      num: "03",
      source: "CrashCourse · Accounting Stuff",
      roadmapsCount: ECONOMICS_ROADMAP_CATALOG.length,
      videosCount: countVideos(ECONOMICS_ROADMAP_CATALOG),
      focusLabel: "Macro · Audit · BI",
      title:
        locale === "fr"
          ? "Économie & Finance"
          : locale === "ar"
            ? "الاقتصاد والمالية"
            : "Economics & Finance",
      desc:
        locale === "fr"
          ? "Micro/macroéconomie, états financiers, comptabilité générale, Excel et tableaux de bord BI."
          : locale === "ar"
            ? "الاقتصاد الجزئي والكلي، القوائم المالية، المحاسبة، وExcel و Power BI."
            : "Macro & microeconomics, financial statements, accounting, Excel, and BI dashboards.",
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
              src="/images/skord-hero.webp"
              alt="Skill Bridge studio backdrop"
              fill
              priority
              fetchPriority="high"
              sizes="100vw"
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

      {/* 03 · 3D CAMPUS (Interactive Miniature Orbit Demo + Room Presets) */}
      <CampusShowcaseSection locale={locale} />

      {/* 04 · THE 3 CAREER DOMAINS (Museum-Grade Editorial Photo Cards!) */}
      <section className="flex min-h-[100svh] flex-col justify-center border-y border-[#111315]/15 bg-[#111315] py-20 text-[#F8F7F4]">
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-10 lg:px-14">
          <div className="flex flex-col items-center gap-4 pb-10 text-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#5EEAD4]">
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

          <div className="grid gap-7 md:grid-cols-2 xl:grid-cols-3">
            {domains.map((d) => (
              <ReadingMorphCard
                key={d.slug}
                title={d.title}
                author={d.source}
                synopsis={d.desc}
                scenes={DOMAIN_SCENES[d.slug]}
                resumeLabel={
                  locale === "fr"
                    ? "Ouvrir la roadmap"
                    : locale === "ar"
                      ? "افتح المسار"
                      : "Open Roadmap"
                }
                onResume={() => router.push(d.href)}
                stats={[
                  { value: String(d.roadmapsCount), label: "Paths" },
                  { value: String(d.videosCount), label: "Videos" },
                  { value: "Free", label: "Access" },
                  { value: d.num, label: d.focusLabel, restOnly: true },
                ]}
                width="100%"
                height="470px"
              />
            ))}
          </div>
        </div>
      </section>

      {/* 04 · FOR COMPANIES & TEACHERS (Clean Editorial Partner Band) */}
      <section
        id="partners-band"
        className="relative w-full overflow-hidden bg-[#F8F7F4] py-24 text-[#111315] sm:py-32"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ filter: "blur(3px) saturate(0.85)" }}
        >
          <Image
            src="/images/about-bg/03-studio.webp"
            alt=""
            fill
            loading="lazy"
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(248,247,244,0.86)_0%,rgba(244,242,237,0.78)_50%,rgba(248,247,244,0.88)_100%)]"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-10 lg:px-14">
          <div className="grid gap-10 border-t border-[#111315]/15 pt-10 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="space-y-4 lg:col-span-7">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#0F766E]">
                04 ·{" "}
                {locale === "fr"
                  ? "ENTREPRISES & ENSEIGNANTS"
                  : locale === "ar"
                    ? "الشركات والأساتذة"
                    : "FOR COMPANIES & TEACHERS"}
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-[clamp(2.6rem,5.6vw,4.8rem)] font-bold uppercase leading-[0.94] tracking-[-0.03em] text-[#111315]">
                {locale === "fr" ? (
                  <>
                    Publiez vos opportunités.
                    <span className="block text-[#0F766E]">
                      Rencontrez les talents.
                    </span>
                  </>
                ) : locale === "ar" ? (
                  <>
                    انشر فرصك الحقيقية.
                    <span className="block text-[#0F766E]">
                      التقِ بالمواهب مباشرة.
                    </span>
                  </>
                ) : (
                  <>
                    Publish real roles.
                    <span className="block text-[#0F766E]">
                      Meet ready talent.
                    </span>
                  </>
                )}
              </h2>
            </div>

            <div className="space-y-6 lg:col-span-5 lg:pb-1">
              <p className="max-w-md text-sm leading-relaxed text-[#111315]/78 sm:text-base">
                {locale === "fr"
                  ? "Entreprises, universités et formateurs : déposez vos sujets de PFE, stages et offres juniors, et échangez en direct avec les étudiants dans nos salles 3D."
                  : locale === "ar"
                    ? "شركات، جامعات وأساتذة: انشروا مواضيع PFE والتربّصات والوظائف، والتقوا بالطلبة مباشرة داخل غرفنا ثلاثية الأبعاد."
                    : "Companies, universities, and instructors: publish your PFE subjects, internships, and junior roles — and meet ready students face-to-face inside our 3D rooms."}
              </p>

              <div className="flex flex-wrap items-center gap-6">
                <Link
                  href="/partners"
                  className="inline-flex min-h-11 items-center gap-2 bg-[#111315] px-6 text-xs font-bold uppercase tracking-[0.14em] text-[#F8F7F4] transition-colors hover:bg-[#0F766E]"
                >
                  <span>
                    {locale === "fr"
                      ? "Devenir partenaire"
                      : locale === "ar"
                        ? "كن شريكاً معنا"
                        : "Partner with us"}
                  </span>
                  <ArrowUpRight className="h-4 w-4 rtl:rotate-180" />
                </Link>

                <Link
                  href="/signup?role=company"
                  className="group inline-flex items-center gap-1.5 border-b border-[#111315] pb-1 text-xs font-bold uppercase tracking-[0.14em] text-[#111315] transition-colors hover:border-[#0F766E] hover:text-[#0F766E]"
                >
                  <span>
                    {locale === "fr"
                      ? "Créer un compte"
                      : locale === "ar"
                        ? "إنشاء حساب"
                        : "Create account"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-between gap-2 border-b border-[#111315]/15 pb-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[#111315]/55">
            <span>
              {locale === "fr"
                ? "Entreprises · Universités · Formateurs"
                : locale === "ar"
                  ? "شركات · جامعات · أساتذة"
                  : "Companies · Universities · Instructors"}
            </span>
            <span>
              {locale === "fr"
                ? "PFE · Stages · Recrutement direct"
                : locale === "ar"
                  ? "PFE · تربّصات · توظيف مباشر"
                  : "PFE · Internships · Direct hiring"}
            </span>
          </div>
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
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5EEAD4]">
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
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5EEAD4]">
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
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5EEAD4]">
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
