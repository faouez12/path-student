"use client";

import { ArrowRight, BarChart3, Briefcase, Code2, PlayCircle } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { ItJobCardItem } from "@/features/landing/data";
import {
  ECONOMICS_ROADMAP_CATALOG,
  IT_ROADMAP_CATALOG,
  MANAGEMENT_ROADMAP_CATALOG,
} from "@/features/roadmaps/catalog";

export type DirectoryCopy = {
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  catAll: string;
  catBeginners: string;
  catWeb: string;
  catBackend: string;
  catData: string;
  catSecurity: string;
  catSkills: string;
  groupFeatured: string;
  groupRoles: string;
  groupSkills: string;
  aiBannerPrefix: string;
  aiBannerCta: string;
  emptySearch: string;
  salaryUnit: string;
};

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

/**
 * Clean 3-Domain Card Hub for /roadmaps:
 * Pick IT, Management, or Economics & Finance -> opens the clean visual roadmap first (videos open on click).
 */
export function RoadmapsDirectoryView({
  locale,
}: {
  locale: "fr" | "ar" | "en";
  itJobs: ItJobCardItem[];
  copy: DirectoryCopy;
}) {
  const domains = [
    {
      slug: "it",
      href: "/tracks/it",
      icon: Code2,
      tag: "freeCodeCamp",
      roadmapCount: IT_ROADMAP_CATALOG.length,
      videoCount: countVideos(IT_ROADMAP_CATALOG),
      title: {
        fr: "Informatique & Logiciel",
        en: "IT & Software Engineering",
        ar: "تكنولوجيا المعلومات والبرمجة",
      },
      description: {
        fr: "Frontend, Backend, Fullstack, Data, Cybersécurité & DevOps — parcourez la roadmap A–Z et cliquez sur chaque titre pour ouvrir le cours vidéo.",
        en: "Frontend, Backend, Fullstack, Data, Cybersecurity & DevOps — explore the clean A–Z roadmap and click any topic to stream its video.",
        ar: "تطوير الويب، البيانات، الأمن السيبراني، وDevOps — تصفّح الخريطة الكاملة واضغط على أي عنوان لفتح الدرس بالفيديو.",
      },
      highlights: ["Frontend", "Backend", "Fullstack", "Data & AI", "Cybersecurity"],
    },
    {
      slug: "management",
      href: "/tracks/management",
      icon: Briefcase,
      tag: "Simplilearn",
      roadmapCount: MANAGEMENT_ROADMAP_CATALOG.length,
      videoCount: countVideos(MANAGEMENT_ROADMAP_CATALOG),
      title: {
        fr: "Management & Gestion",
        en: "Management & Operations",
        ar: "الإدارة وتسيير المشاريع",
      },
      description: {
        fr: "Gestion de projet (Agile, Scrum, PMP), Marketing Digital, SEO, Product Management, Supply Chain et Lean Six Sigma.",
        en: "Project Management (Agile, Scrum, PMP), Digital Marketing, SEO, Product Management, Supply Chain & Lean Six Sigma.",
        ar: "إدارة المشاريع (أجايل، سكرام، PMP)، التسويق الرقمي، إدارة المنتجات، وسلسلة الإمداد والجودة.",
      },
      highlights: ["Agile & Scrum", "PMP", "Digital Marketing", "Product", "Supply Chain"],
    },
    {
      slug: "economics",
      href: "/tracks/economics",
      icon: BarChart3,
      tag: "CrashCourse · Accounting Stuff · Tony Bell",
      roadmapCount: ECONOMICS_ROADMAP_CATALOG.length,
      videoCount: countVideos(ECONOMICS_ROADMAP_CATALOG),
      title: {
        fr: "Économie, Finance & Comptabilité",
        en: "Economics, Finance & Accounting",
        ar: "الاقتصاد والمالية والمحاسبة",
      },
      description: {
        fr: "Microéconomie, Macroéconomie, politique monétaire, états financiers, comptabilité générale, Excel & Power BI.",
        en: "Micro & Macroeconomics, monetary policy, financial statements, accounting, Excel & Power BI dashboards.",
        ar: "الاقتصاد الجزئي والكلي، السياسة النقدية، القوائم المالية، المحاسبة، وExcel و Power BI.",
      },
      highlights: ["Macro & Micro", "Balance Sheet", "Cash Flow", "Power BI", "Excel"],
    },
  ];

  const heading =
    locale === "fr"
      ? "Choisissez votre domaine"
      : locale === "ar"
        ? "اختر مجالك"
        : "Choose your domain";

  const subheading =
    locale === "fr"
      ? "Ouvrez d'abord la roadmap claire et structurée. Les vidéos s'affichent uniquement quand vous cliquez sur un titre."
      : locale === "ar"
        ? "افتح خريطة الطريق الواضحة أولاً. تظهر الفيديوهات فقط عند الضغط على أي عنوان."
        : "Start with the clean, structured roadmap first. Videos open smoothly only when you click a topic title.";

  return (
    <div className="space-y-8">
      <header className="border-b border-[#111315]/15 pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0F766E]">
          {locale === "fr"
            ? "PARCOURS A–Z · 3 DOMAINES"
            : locale === "ar"
              ? "مسارات A–Z · 3 مجالات"
              : "A–Z ROADMAPS · 3 DOMAINS"}
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-[0.95] tracking-[-0.025em] text-[#111315] sm:text-6xl">
          {heading}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#111315]/75 sm:text-base">
          {subheading}
        </p>
      </header>

      <section className="grid gap-6 lg:grid-cols-3">
        {domains.map((domain, idx) => {
          const Icon = domain.icon;
          return (
            <Link
              key={domain.slug}
              href={domain.href}
              className="group flex flex-col justify-between border border-[#111315]/20 bg-[#FFFFFF] p-7 transition-all hover:border-[#111315] hover:bg-[#111315] hover:text-[#F8F7F4]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center border border-[#111315]/20 bg-[#F8F7F4] text-[#111315] group-hover:border-[#0F766E] group-hover:bg-[#0F766E] group-hover:text-[#F8F7F4]">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-bold text-[#0F766E]">
                    0{idx + 1}
                  </span>
                </div>

                <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#0F766E]">
                  {domain.tag}
                </p>

                <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold uppercase leading-[1.0] tracking-[-0.02em] text-[#111315] group-hover:text-[#F8F7F4]">
                  {domain.title[locale]}
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-[#111315]/75 group-hover:text-[#F8F7F4]/80">
                  {domain.description[locale]}
                </p>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {domain.highlights.map((chip) => (
                    <span
                      key={chip}
                      className="border border-[#111315]/15 bg-[#F8F7F4] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#111315] group-hover:border-white/20 group-hover:bg-white/10 group-hover:text-[#F8F7F4]"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-[#111315]/15 pt-4 group-hover:border-white/15">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#111315]/70 group-hover:text-[#F8F7F4]/75">
                  <PlayCircle className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  {domain.roadmapCount} paths · {domain.videoCount} videos
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#111315] group-hover:text-[#0F766E]">
                  <span>
                    {locale === "fr"
                      ? "Ouvrir"
                      : locale === "ar"
                        ? "افتح المسار"
                        : "Explore"}
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" />
                </span>
              </div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
