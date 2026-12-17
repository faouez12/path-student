import { getRoadmapCatalogEntry } from "@/features/landing/it-roadmaps-data";
import type { SupportedLocale } from "@/server/i18n/locale";

export type AToZStage = {
  id: string;
  stepNumber: number;
  title: string;
  summary: string;
  deliverable: string;
  subtopics: string[];
  formationBadge: string;
  youtubeId?: string;
};

type LocalizedTriple = { fr: string; en: string; ar: string };
type CuratedBlueprintStage = {
  id: string;
  title: LocalizedTriple;
  summary: LocalizedTriple;
  deliverable: LocalizedTriple;
  subtopics: { fr: string[]; en: string[]; ar: string[] };
  formationBadge: string;
  youtubeId?: string;
};

const ROLE_BLUEPRINTS: Record<string, CuratedBlueprintStage[]> = {
  "mobile-developer": [
    {
      id: "mob-1",
      title: {
        fr: "1. JavaScript ES6, TypeScript & DOM",
        en: "1. Modern JS, TypeScript & State",
        ar: "1. أساسيات JavaScript و TypeScript",
      },
      summary: {
        fr: "Maîtriser promesses async/await, typage strict et gestion d'état asynchrone.",
        en: "Master async/await flows, strict TypeScript interfaces, and predictable state.",
        ar: "إتقان البرمجة غير المتزامنة والأنواع الصارمة وإدارة الحالة.",
      },
      deliverable: {
        fr: "Mini-app météo asynchrone typée",
        en: "Typed async weather & offline cache mini-app",
        ar: "تطبيق مصغر متزامن ومكتوب بـ TypeScript",
      },
      subtopics: {
        fr: ["Types TypeScript", "Hooks & Lifecycle", "Fetch & Cache"],
        en: ["TypeScript Generics", "Hooks & Lifecycle", "Async Storage"],
        ar: ["أنواع TypeScript", "دورة حياة المكونات", "التخزين المحلي"],
      },
      formationBadge: "freeCodeCamp · React & TS",
      youtubeId: "SqcY0GlETPk",
    },
    {
      id: "mob-2",
      title: {
        fr: "2. Navigation Native & Layouts Mobiles",
        en: "2. React Native Navigation & UI",
        ar: "2. التنقل وواجهات الهاتف المتجاوبة",
      },
      summary: {
        fr: "Construire écrans fluides 60fps, listes virtualisées et gestes tactiles.",
        en: "Build smooth 60fps screens, FlatLists, deep links, and safe-area layouts.",
        ar: "بناء شاشات سريعة وقوائم طويلة وتجربة تنقل طبيعية.",
      },
      deliverable: {
        fr: "Prototype app e-learning 4 écrans",
        en: "4-screen mobile learning navigation prototype",
        ar: "نموذج تطبيق تعليمي من 4 شاشات",
      },
      subtopics: {
        fr: ["Stack & Tabs", "Responsive Flex", "Animations fluides"],
        en: ["Stack & Tab Nav", "Safe Area Flex", "Gesture Smoothness"],
        ar: ["مسارات التنقل", "التصميم المرن", "حركات اللمس"],
      },
      formationBadge: "freeCodeCamp · Mobile Core",
      youtubeId: "pQN-pnXPaVg",
    },
    {
      id: "mob-3",
      title: {
        fr: "3. APIs REST, Auth JWT & Mode Hors-Ligne",
        en: "3. APIs, Secure Auth & Offline Sync",
        ar: "3. واجهات API والمصادقة والمزامنة",
      },
      summary: {
        fr: "Connecter l'application à un backend sécurisé et gérer la perte de réseau.",
        en: "Wire secure token refresh, optimistic UI, and clean error boundaries.",
        ar: "ربط التطبيق بالخادم وتأمين الجلسات ومعالجة انقطاع الإنترنت.",
      },
      deliverable: {
        fr: "App connectée avec authentification complète",
        en: "Authenticated API-connected mobile app",
        ar: "تطبيق متصل بواجهة برمجة مع مصادقة كاملة",
      },
      subtopics: {
        fr: ["Tokens & Sécurité", "Form Validation", "Network Retry"],
        en: ["JWT Refresh", "Form Validation", "Retry Queues"],
        ar: ["تأمين الجلسات", "التحقق من النماذج", "إعادة المحاولة"],
      },
      formationBadge: "freeCodeCamp · Next.js & APIs",
      youtubeId: "KjY94sAKLlw",
    },
    {
      id: "mob-4",
      title: {
        fr: "4. Tests E2E, Build EAS & Déploiement Store",
        en: "4. QA Testing, Builds & Store Release",
        ar: "4. الاختبارات وبناء النسخ النهائية",
      },
      summary: {
        fr: "Écrire tests composants, profiler la mémoire et publier sur Play Store / App Store.",
        en: "Write integration checks, profile bundle weight, and ship signed builds.",
        ar: "كتابة الاختبارات وتقليص حجم الحزمة وتجهيز النشر للمتاجر.",
      },
      deliverable: {
        fr: "APK signé + pipeline CI GitHub",
        en: "Signed APK build + GitHub Actions check",
        ar: "حزمة تثبيت موقعة مع فحص CI تلقائي",
      },
      subtopics: {
        fr: ["Tests QA", "Profiling", "Git Release Tags"],
        en: ["E2E Flows", "Bundle Profiling", "Release Checklists"],
        ar: ["اختبارات الواجهة", "قياس الأداء", "إدارة الإصدارات"],
      },
      formationBadge: "freeCodeCamp · QA & Git",
      youtubeId: "jydYq7oAtD8",
    },
  ],
  "ui-ux-product-designer": [
    {
      id: "ux-1",
      title: {
        fr: "1. Recherche Utilisateur & Architecture d'Information",
        en: "1. User Research & Information Architecture",
        ar: "1. أبحاث المستخدم وهيكلة المعلومات",
      },
      summary: {
        fr: "Conduire entretiens courts, définir personas et cartographier les parcours critiques.",
        en: "Run user interviews, craft crisp user flows, and eliminate navigation friction.",
        ar: "فهم احتياجات المستخدمين ورسم مسارات الاستخدام الواضحة.",
      },
      deliverable: {
        fr: "User Flow complet + audit heuristique",
        en: "End-to-end user flow & usability teardown",
        ar: "خريطة تدفق المستخدم وتقرير تقييم تجربة الاستخدام",
      },
      subtopics: {
        fr: ["Heuristiques Nielsen", "Parcours Client", "Wireframes basse fidélité"],
        en: ["Nielsen Heuristics", "User Journeys", "Low-Fi Wireframes"],
        ar: ["مبادئ قابلية الاستخدام", "رحلة المستخدم", "النماذج الأولية"],
      },
      formationBadge: "freeCodeCamp · Product Craft",
      youtubeId: "pQN-pnXPaVg",
    },
    {
      id: "ux-2",
      title: {
        fr: "2. Hiérarchie Typographique, Grille & Accessibilité",
        en: "2. Typography, Grids & WCAG Accessibility",
        ar: "2. التدرج البصري والشبكات وإمكانية الوصول",
      },
      summary: {
        fr: "Appliquer contrastes WCAG AA, rythmes d'espacement et composants responsives.",
        en: "Enforce WCAG contrast, modular type scales, and bilingual RTL/LTR layout safety.",
        ar: "تطبيق التباين اللوني والتنسيق المرن ثنائي الاتجاه RTL و LTR.",
      },
      deliverable: {
        fr: "Système typographique + grille responsive",
        en: "Accessible design token & grid starter kit",
        ar: "دليل الألوان والخطوط المتوافق مع RTL",
      },
      subtopics: {
        fr: ["Contraste WCAG AA", "Grilles 12 colonnes", "Design RTL/LTR"],
        en: ["WCAG Contrast", "8px Spacing Grid", "RTL Typography"],
        ar: ["تباين الألوان", "شبكة التنظيم", "دعم العربية"],
      },
      formationBadge: "freeCodeCamp · CSS & a11y",
      youtubeId: "OXGznpKZ_sA",
    },
    {
      id: "ux-3",
      title: {
        fr: "3. Design Systems & Prototypage Interactif",
        en: "3. Design Systems & Interactive Prototyping",
        ar: "3. أنظمة التصميم والنماذج التفاعلية",
      },
      summary: {
        fr: "Structurer tokens réutilisables, états hover/focus/erreur et micro-interactions.",
        en: "Build multi-state components (hover, error, loading) ready for developer handoff.",
        ar: "بناء مكونات تفاعلية جاهزة لتسليم المطورين.",
      },
      deliverable: {
        fr: "Librairie de composants interactive + prototype",
        en: "Interactive component library & handoff spec",
        ar: "مكتبة مكونات تفاعلية ومواصفات تسليم واضحة",
      },
      subtopics: {
        fr: ["Tokens CSS", "États d'erreur UI", "Handoff Développeur"],
        en: ["Design Tokens", "Interactive States", "Dev Handoff"],
        ar: ["رموز التصميم", "حالات الخطأ والتحميل", "التسليم للمطورين"],
      },
      formationBadge: "Curated UX Practice",
    },
    {
      id: "ux-4",
      title: {
        fr: "4. Tests d'Utilisabilité & Étude de Cas Portfolio",
        en: "4. Usability Testing & Portfolio Case Studies",
        ar: "4. اختبارات الاستخدام وتوثيق ملف الأعمال",
      },
      summary: {
        fr: "Mesurer taux de complétion tâche et présenter vos décisions avec clarté.",
        en: "Validate prototypes with 5 real users and publish measurable before/after outcomes.",
        ar: "اختبار النموذج مع المستخدمين وتقديم دراسة حالة بالنتائج.",
      },
      deliverable: {
        fr: "2 études de cas chiffrées prêtes pour entretien",
        en: "2 quantified product design case studies",
        ar: "دراستا حالة موثقتان بالأرقام لملف الأعمال",
      },
      subtopics: {
        fr: ["Tests 5 utilisateurs", "Métriques conversion", "Storytelling Produit"],
        en: ["5-User Tests", "Funnel Metrics", "Case Study Deck"],
        ar: ["اختبار 5 مستخدمين", "مؤشرات التحويل", "عرض القرارات التصميمية"],
      },
      formationBadge: "OpenClassrooms · Communication",
    },
  ],
  "data-engineer": [
    {
      id: "de-1",
      title: {
        fr: "1. SQL Relationnel & Modélisation Analytique",
        en: "1. Relational SQL & Warehouse Schemas",
        ar: "1. قواعد البيانات العلائقية ونمذجة المستودعات",
      },
      summary: {
        fr: "Maîtriser jointures complexes, window functions, schémas en étoile et indexation.",
        en: "Write complex joins, CTEs, window functions, and star schemas in PostgreSQL.",
        ar: "إتقان استعلامات SQL المتقدمة ونماذج الجداول التحليلية.",
      },
      deliverable: {
        fr: "Schéma entrepôt PostgreSQL optimisé",
        en: "Indexed PostgreSQL star-schema warehouse",
        ar: "تصميم مستودع بيانات PostgreSQL مفهرس",
      },
      subtopics: {
        fr: ["CTEs & Windows", "Normalisation vs Étoile", "Plans EXPLAIN"],
        en: ["CTEs & Window Fns", "Star Schema", "EXPLAIN ANALYZE"],
        ar: ["استعلامات CTE", "النموذج النجمي", "تحليل خطة الاستعلام"],
      },
      formationBadge: "freeCodeCamp · PostgreSQL",
      youtubeId: "HXV3zeQKqGY",
    },
    {
      id: "de-2",
      title: {
        fr: "2. Python Data Pipelines & Nettoyage",
        en: "2. Python ETL Scripts & Data Cleaning",
        ar: "2. مسارات Python وتنظيف البيانات",
      },
      summary: {
        fr: "Construire scripts idempotents pour ingérer CSV, APIs JSON et détecter doublons.",
        en: "Build reproducible Python ingestion jobs handling dirty CSVs, APIs, and schemas.",
        ar: "كتابة نصوص بايثون متكررة لسحب وتنظيف البيانات من APIs.",
      },
      deliverable: {
        fr: "Pipeline Python API -> PostgreSQL",
        en: "Automated Python API -> PostgreSQL loader",
        ar: "مسار بايثون آلي من API إلى PostgreSQL",
      },
      subtopics: {
        fr: ["Pandas / Polars", "Validation Schéma", "Retry Idempotent"],
        en: ["Pandas Cleaning", "Schema Checks", "Idempotent Loads"],
        ar: ["معالجة الجداول", "التحقق من البنية", "التحميل الآمن"],
      },
      formationBadge: "freeCodeCamp · Python Data",
      youtubeId: "r-uOLxNrNk8",
    },
    {
      id: "de-3",
      title: {
        fr: "3. Orchestration, Qualité & Logs",
        en: "3. Orchestration, Observability & Testing",
        ar: "3. جدولة المهام وجودة البيانات",
      },
      summary: {
        fr: "Planifier tâches récurrentes, alerter sur anomalies nulles et versionner sous Git.",
        en: "Schedule batch pipelines, enforce freshness checks, and version transforms in Git.",
        ar: "جدولة التدفقات والتنبيه عند غياب البيانات وحفظ الكود عبر Git.",
      },
      deliverable: {
        fr: "Suite de contrôles qualité automatisés",
        en: "Automated freshness & row-count check suite",
        ar: "اختبارات جودة وحداثة البيانات",
      },
      subtopics: {
        fr: ["Tests de fraîcheur", "Cron / Workers", "Git Workflows"],
        en: ["Data Contracts", "Scheduled Jobs", "Git Versioning"],
        ar: ["عقود البيانات", "المهام المجدولة", "تتبع الإصدارات"],
      },
      formationBadge: "freeCodeCamp · Git & Linux",
      youtubeId: "USjZcfj8yxE",
    },
    {
      id: "de-4",
      title: {
        fr: "4. Architecture Cloud & Livraison Analytique",
        en: "4. Cloud Pipelines & Analytics Delivery",
        ar: "4. النشر السحابي وتجهيز البيانات للقرار",
      },
      summary: {
        fr: "Conteneuriser vos workers Docker et documenter les dictionnaires KPI pour l'équipe BI.",
        en: "Containerize workers with Docker and publish reliable metric layers for BI.",
        ar: "تغليف المهام عبر Docker وتوثيق المؤشرات لفريق ذكاء الأعمال.",
      },
      deliverable: {
        fr: "Pipeline bout-en-bout conteneurisé",
        en: "Dockerized end-to-end data pipeline project",
        ar: "مشروع خط بيانات متكامل داخل Docker",
      },
      subtopics: {
        fr: ["Docker Compose", "Vues Matérialisées", "Documentation BI"],
        en: ["Docker Containers", "Materialized Views", "KPI Lineage"],
        ar: ["حاويات Docker", "العروض المادية", "توثيق المؤشرات"],
      },
      formationBadge: "freeCodeCamp · Docker & Cloud",
      youtubeId: "fqMOX6JJhGo",
    },
  ],
};

function buildDomainFallbackStages(
  fieldSlug: string,
  jobTitle: string,
  dailyTasks: string[],
  skillNames: string[],
  locale: SupportedLocale
): AToZStage[] {
  const s1 = skillNames[0] ?? "Core Foundations";
  const s2 = skillNames[1] ?? "Applied Tools";
  const s3 = skillNames[2] ?? "Analysis & Delivery";
  const s4 = skillNames[3] ?? "Business Communication";
  const t1 = dailyTasks[0] ?? `Apply ${s1} in a structured scenario`;
  const t2 = dailyTasks[1] ?? `Deliver clean analysis with ${s2}`;
  const t3 = dailyTasks[2] ?? `Present executive outcomes clearly`;

  if (fieldSlug === "management") {
    return [
      {
        id: "mgmt-1",
        stepNumber: 1,
        title:
          locale === "ar"
            ? `1. الأساس التنظيمي لـ ${jobTitle}`
            : locale === "fr"
              ? `1. Socle Méthode & ${s1}`
              : `1. Core Frameworks & ${s1}`,
        summary:
          locale === "ar"
            ? `استيعاب قواعد العمل اليومية وربط ${s1} بأهداف المؤسسة.`
            : locale === "fr"
              ? `Structurer les bases opérationnelles de ${jobTitle} autour de ${s1}.`
              : `Master the foundational workflows of ${jobTitle} anchored on ${s1}.`,
        deliverable: t1,
        subtopics: skillNames.slice(0, 3),
        formationBadge: "Coursera / OpenClassrooms · Core",
      },
      {
        id: "mgmt-2",
        stepNumber: 2,
        title:
          locale === "ar"
            ? `2. الأدوات العملية: ${s2}`
            : locale === "fr"
              ? `2. Maîtrise Outils : ${s2}`
              : `2. Applied Tooling: ${s2}`,
        summary:
          locale === "ar"
            ? `التحكم في الجداول والمؤشرات ولوحات القيادة لتتبع الإنجاز بدقة.`
            : locale === "fr"
              ? `Utiliser tableaux structurés, KPI et workflows collaboratifs sans friction.`
              : `Run structured trackers, KPIs, and operational workflows with clean data.`,
        deliverable: t2,
        subtopics: skillNames.slice(1, 4),
        formationBadge: "Odoo / Microsoft Learn / HubSpot",
      },
      {
        id: "mgmt-3",
        stepNumber: 3,
        title:
          locale === "ar"
            ? `3. التنسيق الميداني وحل الإشكالات: ${s3}`
            : locale === "fr"
              ? `3. Pilotage & Résolution : ${s3}`
              : `3. Execution & Problem Solving: ${s3}`,
        summary:
          locale === "ar"
            ? `تطبيق دراسة حالة واقعية لقياس الفوارق واقتراح خطط تصحيح عملية.`
            : locale === "fr"
              ? `Traduire les incidents quotidiens en plans d'action chiffrés et réalistes.`
              : `Convert real operational bottlenecks into measurable execution plans.`,
        deliverable: t3,
        subtopics: skillNames.slice(2, 5),
        formationBadge: "Case Study Simulation",
      },
      {
        id: "mgmt-4",
        stepNumber: 4,
        title:
          locale === "ar"
            ? `4. ملف الإنجازات والتحقق المهني: ${s4}`
            : locale === "fr"
              ? `4. Synthèse Direction & Portfolio : ${s4}`
              : `4. Executive Reporting & Readiness`,
        summary:
          locale === "ar"
            ? `تقديم تقرير تنفيذي بالفرنسية والإنجليزية وتوثيق جاهزيتك للتدريب.`
            : locale === "fr"
              ? `Défendre vos résultats devant un mentor ou recruteur en FR/EN.`
              : `Present verified project metrics clearly in French and English interviews.`,
        deliverable:
          locale === "ar"
            ? "تقرير قيادة عملي + تقييم خبير"
            : locale === "fr"
              ? "Dossier de cas livré + validation mentor"
              : "Delivered case portfolio + mentor sign-off",
        subtopics: skillNames.slice(-3),
        formationBadge: "Mentor Verification Track",
      },
    ];
  }

  if (fieldSlug === "economics") {
    return [
      {
        id: "eco-1",
        stepNumber: 1,
        title:
          locale === "ar"
            ? `1. المفاهيم المالية والاقتصادية: ${s1}`
            : locale === "fr"
              ? `1. Fondamentaux Chiffrés & ${s1}`
              : `1. Quantitative Core & ${s1}`,
        summary:
          locale === "ar"
            ? `فهم النسب المالية والتوازن الاقتصادي ومؤشرات السوق التونسي والدولي.`
            : locale === "fr"
              ? `Lire bilans, flux et dynamiques de marché avec rigueur analytique.`
              : `Analyze financial statements, unit margins, and market equilibrium reliably.`,
        deliverable: t1,
        subtopics: skillNames.slice(0, 3),
        formationBadge: "CFI Free / FUN MOOC",
      },
      {
        id: "eco-2",
        stepNumber: 2,
        title:
          locale === "ar"
            ? `2. النمذجة عبر Excel و BI: ${s2}`
            : locale === "fr"
              ? `2. Modélisation Excel & Données : ${s2}`
              : `2. Modeling & Analytics: ${s2}`,
        summary:
          locale === "ar"
            ? `بناء نماذج توقعات واختبار الحساسيات والسيناريوهات دون أخطاء حسابية.`
            : locale === "fr"
              ? `Construire des modèles dynamiques, scénarios de sensibilité et tableaux de suivi.`
              : `Build auditable dynamic spreadsheets, sensitivity tables, and KPI tracking.`,
        deliverable: t2,
        subtopics: skillNames.slice(1, 4),
        formationBadge: "Excel / Power BI / SQL",
        youtubeId: "HXV3zeQKqGY",
      },
      {
        id: "eco-3",
        stepNumber: 3,
        title:
          locale === "ar"
            ? `3. تقييم المخاطر والجدوى: ${s3}`
            : locale === "fr"
              ? `3. Études de Cas & Décision : ${s3}`
              : `3. Applied Case Modeling: ${s3}`,
        summary:
          locale === "ar"
            ? `صياغة توصيات استثمارية أو تسعيرية مدعومة بالأرقام والأدلة.`
            : locale === "fr"
              ? `Rédiger des mémos financiers argumentés sous contrainte de risque et délai.`
              : `Author crisp investment, risk, or pricing memos backed by clear assumptions.`,
        deliverable: t3,
        subtopics: skillNames.slice(2, 5),
        formationBadge: "Khan Academy / Coursera",
      },
      {
        id: "eco-4",
        stepNumber: 4,
        title:
          locale === "ar"
            ? `4. التقرير المالي النهائي والمقابلات: ${s4}`
            : locale === "fr"
              ? `4. Restitution Comité & Validation`
              : `4. Committee Memo & Portfolio Proof`,
        summary:
          locale === "ar"
            ? `تقديم خلاصة تنفيذية مقنعة بالفرنسية والإنجليزية والالتحاق بالتربص.`
            : locale === "fr"
              ? `Présenter une note de synthèse claire et valider votre profil employeur.`
              : `Present a clear 2-page executive memo ready for junior analyst interviews.`,
        deliverable:
          locale === "ar"
            ? "نموذج Excel موثّق + مذكرة تحليل"
            : locale === "fr"
              ? "Modèle financier vérifié + note de synthèse"
              : "Verified financial model + executive brief",
        subtopics: skillNames.slice(-3),
        formationBadge: "Mentor Finance Track",
      },
    ];
  }

  return [
    {
      id: "gen-1",
      stepNumber: 1,
      title:
        locale === "ar"
          ? `1. الأساسيات العملية: ${s1}`
          : locale === "fr"
            ? `1. Fondations Techniques : ${s1}`
            : `1. Core Technical Foundations: ${s1}`,
      summary:
        locale === "ar"
          ? `إتقان المبادئ الأساسية وبناء أول تمرين تطبيقي في ${jobTitle}.`
          : locale === "fr"
            ? `Maîtriser les briques essentielles et réaliser un premier projet ${jobTitle}.`
            : `Master core principles and ship a structured starter deliverable for ${jobTitle}.`,
      deliverable: t1,
      subtopics: skillNames.slice(0, 3),
      formationBadge: "freeCodeCamp · Foundations",
      youtubeId: "pQN-pnXPaVg",
    },
    {
      id: "gen-2",
      title:
        locale === "ar"
          ? `2. الممارسة المتقدمة: ${s2}`
          : locale === "fr"
            ? `2. Pratique Guidée : ${s2}`
            : `2. Applied Workflow: ${s2}`,
      stepNumber: 2,
      summary:
        locale === "ar"
          ? `تطبيق المهارات على حالات عمل حقيقية باستخدام أدوات احترافية.`
          : locale === "fr"
            ? `Mettre en pratique sur des scénarios réels avec outils et bonnes pratiques.`
            : `Apply engineering workflows with version control, schemas, and tests.`,
      deliverable: t2,
      subtopics: skillNames.slice(1, 4),
      formationBadge: "freeCodeCamp · Practice",
      youtubeId: "USjZcfj8yxE",
    },
    {
      id: "gen-3",
      stepNumber: 3,
      title:
        locale === "ar"
          ? `3. مشروع متكامل وحل المشكلات: ${s3}`
          : locale === "fr"
            ? `3. Projet Métier & Qualité : ${s3}`
            : `3. Real Project & Verification: ${s3}`,
      summary:
        locale === "ar"
          ? `بناء مشروع عملي يعكس مهام ${jobTitle} اليومية مع مراجعة الجودة.`
          : locale === "fr"
            ? `Livrer un projet complet reflétant le quotidien de ${jobTitle}.`
            : `Deliver an end-to-end project mirroring real daily tasks of ${jobTitle}.`,
      deliverable: t3,
      subtopics: skillNames.slice(2, 5),
      formationBadge: "freeCodeCamp · Project",
      youtubeId: "KjY94sAKLlw",
    },
    {
      id: "gen-4",
      stepNumber: 4,
      title:
        locale === "ar"
          ? `4. الجاهزية المهنية والتقييم: ${s4}`
          : locale === "fr"
            ? `4. Portfolio & Prêt pour l'Emploi`
            : `4. Career Readiness & Interviews`,
      summary:
        locale === "ar"
          ? `توثيق المشروع وتدقيق المهارات قبل التقديم على التربصات.`
          : locale === "fr"
            ? `Documenter votre projet et valider le score de préparation employeur.`
            : `Document your work clearly and verify interview readiness with AI & Mentors.`,
      deliverable:
        locale === "ar"
          ? "ملف أعمال موثق + شارة الجاهزية"
          : locale === "fr"
            ? "Portfolio documenté + validation mentor"
            : "Documented portfolio + readiness sign-off",
      subtopics: skillNames.slice(-3),
      formationBadge: "PathStudent Readiness",
    },
  ];
}

/**
 * Returns an authentic A-to-Z progression blueprint for any seeded or custom job role.
 */
export function buildJobBlueprintStages(params: {
  jobSlug: string;
  fieldSlug: string;
  jobTitle: string;
  dailyTasks: string[];
  skillNames: string[];
  locale: SupportedLocale;
}): AToZStage[] {
  const { jobSlug, fieldSlug, jobTitle, dailyTasks, skillNames, locale } = params;

  // 1. Check dedicated freeCodeCamp IT Roadmap catalog
  const itCatalog = getRoadmapCatalogEntry(jobSlug);
  if (itCatalog) {
    return itCatalog.stages.map((stage, idx) => ({
      id: stage.id,
      stepNumber: idx + 1,
      title: stage.coreTitle[locale],
      summary: stage.coreSummary[locale],
      deliverable:
        stage.branches
          .flatMap((b) => b.topics)
          .find((t) => t.kind === "mentor_project")?.title[locale] ??
        dailyTasks[idx % Math.max(1, dailyTasks.length)] ??
        stage.coreTitle[locale],
      subtopics: stage.branches
        .flatMap((b) => b.topics)
        .slice(0, 4)
        .map((t) => t.title[locale]),
      formationBadge: stage.coreDurationLabel,
      youtubeId: stage.coreYoutubeId,
    }));
  }

  // 2. Check curated extra IT/specialized role blueprints
  const curated = ROLE_BLUEPRINTS[jobSlug];
  if (curated) {
    return curated.map((stage, idx) => ({
      id: stage.id,
      stepNumber: idx + 1,
      title: stage.title[locale],
      summary: stage.summary[locale],
      deliverable: stage.deliverable[locale],
      subtopics: stage.subtopics[locale],
      formationBadge: stage.formationBadge,
      youtubeId: stage.youtubeId,
    }));
  }

  // 3. Structured domain-specific A-to-Z blueprint grounded on live DB tasks & skills
  return buildDomainFallbackStages(fieldSlug, jobTitle, dailyTasks, skillNames, locale);
}
