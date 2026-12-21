"use client";

import ReadingMorphCard from "@/components/ui/reading-morph-card";
import type { ItJobCardItem } from "@/features/landing/data";
import {
  ECONOMICS_ROADMAP_CATALOG,
  IT_ROADMAP_CATALOG,
  MANAGEMENT_ROADMAP_CATALOG,
} from "@/features/roadmaps/catalog";
import { DOMAIN_SCENES } from "@/features/roadmaps/domain-media";
import { useRouter } from "@/i18n/navigation";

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
 * 3-Domain ReadingMorphCard Hub for /roadmaps:
 * Hover/tap any card to morph into the rounded photo carousel + synopsis + Open Roadmap button.
 */
export function RoadmapsDirectoryView({
  locale,
}: {
  locale: "fr" | "ar" | "en";
  itJobs: ItJobCardItem[];
  copy: DirectoryCopy;
}) {
  const router = useRouter();

  const domains = [
    {
      slug: "it" as const,
      href: "/tracks/it",
      author: "freeCodeCamp · Curated Paths",
      roadmapCount: IT_ROADMAP_CATALOG.length,
      videoCount: countVideos(IT_ROADMAP_CATALOG),
      title: {
        fr: "Informatique & Logiciel",
        en: "IT & Software",
        ar: "تكنولوجيا المعلومات",
      },
      synopsis: {
        fr: "Frontend, Backend, Fullstack, Data, Cybersécurité & DevOps — parcourez la roadmap A–Z et cliquez sur chaque titre pour ouvrir le cours vidéo.",
        en: "Frontend, Backend, Fullstack, Data, Cybersecurity & DevOps — explore the clean A–Z roadmap and click any topic to stream its video.",
        ar: "تطوير الويب، البيانات، الأمن السيبراني، وDevOps — تصفّح الخريطة الكاملة واضغط على أي عنوان لفتح الدرس بالفيديو.",
      },
      focusLabel: "Web · AI · Cloud",
    },
    {
      slug: "management" as const,
      href: "/tracks/management",
      author: "Simplilearn · Curated Paths",
      roadmapCount: MANAGEMENT_ROADMAP_CATALOG.length,
      videoCount: countVideos(MANAGEMENT_ROADMAP_CATALOG),
      title: {
        fr: "Management & Gestion",
        en: "Management",
        ar: "الإدارة والمشاريع",
      },
      synopsis: {
        fr: "Gestion de projet (Agile, Scrum, PMP), Marketing Digital, SEO, Product Management, Supply Chain et Lean Six Sigma.",
        en: "Project Management (Agile, Scrum, PMP), Digital Marketing, SEO, Product Management, Supply Chain & Lean Six Sigma.",
        ar: "إدارة المشاريع (أجايل، سكرام، PMP)، التسويق الرقمي، إدارة المنتجات، وسلسلة الإمداد والجودة.",
      },
      focusLabel: "Agile · SEO · Ops",
    },
    {
      slug: "economics" as const,
      href: "/tracks/economics",
      author: "CrashCourse · Accounting Stuff",
      roadmapCount: ECONOMICS_ROADMAP_CATALOG.length,
      videoCount: countVideos(ECONOMICS_ROADMAP_CATALOG),
      title: {
        fr: "Économie & Finance",
        en: "Economics & Finance",
        ar: "الاقتصاد والمالية",
      },
      synopsis: {
        fr: "Microéconomie, Macroéconomie, politique monétaire, états financiers, comptabilité générale, Excel & Power BI.",
        en: "Micro & Macroeconomics, monetary policy, financial statements, accounting, Excel & Power BI dashboards.",
        ar: "الاقتصاد الجزئي والكلي، السياسة النقدية، القوائم المالية، المحاسبة، وExcel و Power BI.",
      },
      focusLabel: "Macro · Audit · BI",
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
      ? "Survolez une carte pour découvrir les aperçus, puis ouvrez la roadmap claire — les vidéos s'affichent uniquement au clic."
      : locale === "ar"
        ? "مرّر المؤشر فوق أي بطاقة لاستكشاف التفاصيل ثم افتح خريطة الطريق الواضحة."
        : "Hover or tap any domain card to preview scenes and syllabus details, then open the clean visual roadmap.";

  const ctaLabel =
    locale === "fr"
      ? "Ouvrir la roadmap"
      : locale === "ar"
        ? "افتح المسار"
        : "Open Roadmap";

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

      <section className="grid gap-7 md:grid-cols-2 xl:grid-cols-3">
        {domains.map((domain, idx) => (
          <ReadingMorphCard
            key={domain.slug}
            title={domain.title[locale]}
            author={domain.author}
            synopsis={domain.synopsis[locale]}
            scenes={DOMAIN_SCENES[domain.slug]}
            resumeLabel={ctaLabel}
            onResume={() => router.push(domain.href)}
            stats={[
              { value: String(domain.roadmapCount), label: "Paths" },
              { value: String(domain.videoCount), label: "Videos" },
              { value: "Free", label: "Access" },
              { value: `0${idx + 1}`, label: domain.focusLabel, restOnly: true },
            ]}
            width="100%"
            height="470px"
          />
        ))}
      </section>
    </div>
  );
}
