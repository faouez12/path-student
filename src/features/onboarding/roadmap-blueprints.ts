import { getRoadmapCatalogEntry } from "@/features/landing/it-roadmaps-data";
import type { SupportedLocale } from "@/server/i18n/locale";

export type RoadmapTier = "beginner" | "core" | "intermediate" | "capstone";

export type TreeBranchBox = {
  groupLabel: string;
  topics: string[];
};

export type TreeStageNode = {
  id: string;
  stepNumber: number;
  tier: RoadmapTier;
  phaseBanner?: string;
  coreTitle: string;
  coreSummary: string;
  deliverable: string;
  leftGroup?: TreeBranchBox;
  rightGroup?: TreeBranchBox;
};

type LocalizedTriple = { fr: string; en: string; ar: string };

type RichStageTemplate = {
  id: string;
  tier: RoadmapTier;
  phaseBanner?: LocalizedTriple;
  coreTitle: LocalizedTriple;
  coreSummary: LocalizedTriple;
  deliverable: LocalizedTriple;
  leftGroup?: {
    groupLabel: LocalizedTriple;
    topics: { fr: string[]; en: string[]; ar: string[] };
  };
  rightGroup?: {
    groupLabel: LocalizedTriple;
    topics: { fr: string[]; en: string[]; ar: string[] };
  };
};

const PHASE_BANNERS: Record<RoadmapTier, LocalizedTriple> = {
  beginner: {
    fr: "Phase 01 · Fondations Débutant (De Zéro)",
    en: "Phase 01 · Beginner Foundations (Start Here)",
    ar: "المرحلة 01 · أساسيات المبتدئين (نقطة الانطلاق)",
  },
  core: {
    fr: "Phase 02 · Outils & Exécution Principale",
    en: "Phase 02 · Core Execution & Tooling",
    ar: "المرحلة 02 · الأدوات والتنفيذ الأساسي",
  },
  intermediate: {
    fr: "Phase 03 · Pratique Intermédiaire & Architecture",
    en: "Phase 03 · Intermediate Practice & Systems",
    ar: "المرحلة 03 · الممارسة المتوسطة وبناء الأنظمة",
  },
  capstone: {
    fr: "Phase 04 · Projet Réel & Prêt pour l'Emploi",
    en: "Phase 04 · Real Capstone & Job Readiness",
    ar: "المرحلة 04 · المشروع التطبيقي والجاهزية للتوظيف",
  },
};

function tPick(val: LocalizedTriple, locale: SupportedLocale): string {
  return val[locale] ?? val.en;
}

/**
 * Curated deep Beginner -> Intermediate blueprints for specialized non-IT_ROADMAP_CATALOG roles.
 */
const RICH_ROLE_TREES: Record<string, RichStageTemplate[]> = {
  "mobile-developer": [
    {
      id: "mob-1",
      tier: "beginner",
      phaseBanner: PHASE_BANNERS.beginner,
      coreTitle: {
        fr: "Fondations Web, ES6+ & Logique Mobile",
        en: "JavaScript ES6+, Async Flows & Mobile Mental Model",
        ar: "أساسيات JavaScript ES6+ والمنطق البرمجي للهاتف",
      },
      coreSummary: {
        fr: "Comprendre les promesses async/await, la manipulation de tableaux et le cycle d'exécution mobile.",
        en: "Understand async/await, immutable array transforms, and native UI rendering threads.",
        ar: "فهم البرمجة غير المتزامنة ومعالجة البيانات وتحديث شاشات الهاتف.",
      },
      deliverable: {
        fr: "Script de transformation de données JSON typé",
        en: "Clean typed async JSON client module",
        ar: "وحدة جلب بيانات غير متزامنة ومكتوبة بـ TypeScript",
      },
      leftGroup: {
        groupLabel: { fr: "Bases JavaScript", en: "JS Essentials", ar: "أساسيات جافاسكريبت" },
        topics: {
          fr: ["Variables const/let", "Promises & async/await", "Destructuring & Spread", "Fetch API & JSON"],
          en: ["let/const & Closures", "Promises & async/await", "Map / Filter / Reduce", "Fetch Error Handling"],
          ar: ["المتغيرات والنطاقات", "الوعود و async/await", "تحويل المصفوفات", "معالجة أخطاء الشبكة"],
        },
      },
      rightGroup: {
        groupLabel: { fr: "Environnement & Émulateur", en: "Tooling & Simulators", ar: "أدوات التطوير والمحاكي" },
        topics: {
          fr: ["Node.js & pnpm", "Expo CLI & QR", "Android Studio / Xcode"],
          en: ["Node.js & pnpm", "Expo Dev Client", "Android Studio Emulator"],
          ar: ["إعداد Node.js و pnpm", "تشغيل Expo CLI", "محاكي Android Studio"],
        },
      },
    },
    {
      id: "mob-2",
      tier: "beginner",
      coreTitle: {
        fr: "TypeScript Strict & Composants React",
        en: "Strict TypeScript, Props & Component Architecture",
        ar: "TypeScript الصارم وهيكلة مكونات React",
      },
      coreSummary: {
        fr: "Typage complet des props, interfaces API et hooks sans états incohérents.",
        en: "Enforce clean prop contracts, state hooks, and reusable primitive UI elements.",
        ar: "تعريف واجهات البيانات بدقة وإدارة الحالة عبر Hooks.",
      },
      deliverable: {
        fr: "Kit de 5 composants UI réutilisables typés",
        en: "5 strongly-typed mobile primitive components",
        ar: "مكتبة مصغرة من 5 مكونات هاتف محمولة",
      },
      leftGroup: {
        groupLabel: { fr: "Contrats TypeScript", en: "TypeScript Mastery", ar: "إتقان TypeScript" },
        topics: {
          fr: ["Interfaces vs Types", "Union Types & Guards", "Generics simples"],
          en: ["Interfaces & Unions", "Narrowing & Guards", "Typed Hook Returns"],
          ar: ["الواجهات والأنواع المركبة", "فحص الأنواع الآمن", "الدوال العامة Generics"],
        },
      },
      rightGroup: {
        groupLabel: { fr: "Hooks Essentiels", en: "Core React Hooks", ar: "أهم Hooks" },
        topics: {
          fr: ["useState & Immutabilité", "useEffect Nettoyage", "useMemo / useCallback"],
          en: ["Immutable useState", "Effect Cleanup", "Custom Domain Hooks"],
          ar: ["تحديث الحالة بأمان", "تنظيف التأثيرات", "بناء Hooks مخصصة"],
        },
      },
    },
    {
      id: "mob-3",
      tier: "core",
      phaseBanner: PHASE_BANNERS.core,
      coreTitle: {
        fr: "Layouts Natifs, Flexbox & Safe Areas",
        en: "Native Layouts, Flexbox Direction & Safe Areas",
        ar: "تخطيط الشاشات المتجاوبة و Flexbox على الهاتف",
      },
      coreSummary: {
        fr: "Adapter chaque écran iOS/Android sans débordement ni chevauchement avec l'encoche ou le clavier.",
        en: "Handle SafeAreaView, keyboard avoidance, FlatList virtualization, and RTL mirroring.",
        ar: "ضبط الهوامش الآمنة ولوحة المفاتيح والقوائم الطويلة ودعم RTL.",
      },
      deliverable: {
        fr: "Écran catalogue fluide avec FlatList & clavier géré",
        en: "Virtualized FlatList feed with KeyboardAvoidingView",
        ar: "شاشة عرض قوائم طويلة متجاوبة مع لوحة المفاتيح",
      },
      leftGroup: {
        groupLabel: { fr: "Composants Natifs", en: "Native Primitives", ar: "مكونات النظام" },
        topics: {
          fr: ["View / Text / Image", "ScrollView vs FlatList", "Pressable & Feedback"],
          en: ["View / Text / Image", "FlatList Optimization", "KeyboardAvoidingView"],
          ar: ["View و Text و Image", "تحسين القوائم FlatList", "التحكم بلوحة المفاتيح"],
        },
      },
      rightGroup: {
        groupLabel: { fr: "Design Adaptatif", en: "Responsive UX", ar: "تجربة مستخدم متكيفة" },
        topics: {
          fr: ["SafeAreaProvider", "Support RTL Arabe", "Thème Sombre / Clair"],
          en: ["SafeArea Insets", "RTL Mirroring", "60fps Shadow Hygiene"],
          ar: ["حواف الشاشة الآمنة", "عكس الاتجاه RTL", "أداء الرسوميات السلس"],
        },
      },
    },
    {
      id: "mob-4",
      tier: "core",
      coreTitle: {
        fr: "Navigation Multi-Écrans & Deep Linking",
        en: "Expo Router, Tab Stacks & Deep Linking",
        ar: "التنقل بين الشاشات والتبويبات والروابط العميقة",
      },
      coreSummary: {
        fr: "Structurer piles d'écrans, onglets inférieurs, modales et liens profonds depuis notifications.",
        en: "Design nested Stack/Tab navigators, auth gates, and notification URL deep links.",
        ar: "تنظيم مسارات Stack و Tabs وحماية الصفحات والروابط المباشرة.",
      },
      deliverable: {
        fr: "Architecture complète 6 écrans + onglets protégés",
        en: "6-screen Stack + Tabs navigation hierarchy",
        ar: "هيكل تنقل كامل من 6 شاشات مع حماية الجلسة",
      },
      leftGroup: {
        groupLabel: { fr: "Patrons de Navigation", en: "Navigation Patterns", ar: "أنماط التنقل" },
        topics: {
          fr: ["Stack Navigator", "Bottom Tabs", "Routes Modales", "Auth Guard Stack"],
          en: ["Typed Stack Params", "Bottom Tabs", "Sheet Modals", "Auth Switch Flow"],
          ar: ["مكدس الشاشات Stack", "التبويبات السفلية", "النوافذ المنبثقة", "بوابة المصادقة"],
        },
      },
      rightGroup: {
        groupLabel: { fr: "Liens & Transitions", en: "Links & Transitions", ar: "الروابط والانتقالات" },
        topics: {
          fr: ["Universal Links", "Partage d'URL", "Gestes Retour Natifs"],
          en: ["Deep Link Schemas", "Back Gesture Physics", "Route Prefetching"],
          ar: ["الروابط العميقة", "حركات السحب للعودة", "تحميل المسارات مسبقاً"],
        },
      },
    },
    {
      id: "mob-5",
      tier: "intermediate",
      phaseBanner: PHASE_BANNERS.intermediate,
      coreTitle: {
        fr: "État Serveur, Cache Hors-Ligne & Auth JWT",
        en: "Server Cache, Offline Persistence & Secure Tokens",
        ar: "مزامنة الخادم، العمل دون إنترنت وتأمين الجلسات",
      },
      coreSummary: {
        fr: "Stocker tokens en Keychain/SecureStore, gérer mises à jour optimistes et reconnexion réseau.",
        en: "Persist tokens in SecureStore, configure TanStack Query cache, and retry offline writes.",
        ar: "حفظ التوكنات بشكل مشفر وإدارة الكاش وإعادة الإرسال عند انقطاع الشبكة.",
      },
      deliverable: {
        fr: "Client authentifié avec cache persistant hors-ligne",
        en: "Offline-resilient authenticated TanStack Query client",
        ar: "تطبيق متصل بالخادم يعمل مع الكاش دون إنترنت",
      },
      leftGroup: {
        groupLabel: { fr: "Sécurité Locale", en: "Device Security", ar: "الأمان المحلي" },
        topics: {
          fr: ["SecureStore / Keychain", "Refresh Token Flow", "Biométrie FaceID/TouchID"],
          en: ["Expo SecureStore", "Token Refresh Locks", "Biometric Unlock"],
          ar: ["تخزين المفاتيح الآمن", "تحديث التوكن التلقائي", "القفل بالبصمة والوجه"],
        },
      },
      rightGroup: {
        groupLabel: { fr: "Synchronisation & État", en: "Sync & State", ar: "المزامنة والحالة" },
        topics: {
          fr: ["TanStack Query Persist", "Optimistic Updates", "Détection NetInfo"],
          en: ["Query Cache Hydration", "Optimistic Rollbacks", "Offline Mutation Queue"],
          ar: ["حفظ الكاش محلياً", "التحديث المتفائل", "قائمة المهام المؤجلة"],
        },
      },
    },
    {
      id: "mob-6",
      tier: "capstone",
      phaseBanner: PHASE_BANNERS.capstone,
      coreTitle: {
        fr: "Tests QA, Profiling Mémoire & Release Stores",
        en: "E2E Detox/Maestro Tests, Profiling & Store Releases",
        ar: "الاختبارات التلقائية، قياس الأداء والنشر على المتاجر",
      },
      coreSummary: {
        fr: "Éliminer fuites mémoire, automatiser les parcours critiques et publier builds EAS signés.",
        en: "Audit JS FPS drops, run automated flow tests, and ship signed builds via EAS.",
        ar: "مراقبة استهلاك الذاكرة وتشغيل اختبارات الواجهة ونشر النسخ الموقعة.",
      },
      deliverable: {
        fr: "Build APK/IPA signé + suite de tests automatisés + démo",
        en: "Signed EAS release build + Maestro E2E test suite",
        ar: "نسخة نشر موقعة مع اختبارات شاملة جاهزة للعرض",
      },
      leftGroup: {
        groupLabel: { fr: "Qualité & Stabilité", en: "QA & Diagnostics", ar: "الجودة والاختبار" },
        topics: {
          fr: ["Maestro / Playwright Flows", "Sentry Crash Logs", "React DevTools Profiler"],
          en: ["Maestro E2E Suite", "Sentry Crash Triage", "Memory Leak Audits"],
          ar: ["اختبارات المسار الكامل", "تتبع الأعطال Sentry", "فحص تسرب الذاكرة"],
        },
      },
      rightGroup: {
        groupLabel: { fr: "Déploiement Continu", en: "CI/CD & Stores", ar: "النشر المستمر والمتاجر" },
        topics: {
          fr: ["EAS Build Pipelines", "Over-The-Air Updates", "Checklist Play Store"],
          en: ["EAS Cloud Builds", "OTA JS Patches", "Store Review Assets"],
          ar: ["أتمتة بناء الحزم", "التحديثات الهوائية OTA", "تجهيز ملفات المتجر"],
        },
      },
    },
  ],
};

function buildCuratedBusinessTree(
  fieldSlug: string,
  jobTitle: string,
  dailyTasks: string[],
  skillNames: string[],
  locale: SupportedLocale
): TreeStageNode[] {
  const s = (idx: number, fb: string) => skillNames[idx] ?? fb;
  const d = (idx: number, fb: string) => dailyTasks[idx] ?? fb;

  if (fieldSlug === "management") {
    return [
      {
        id: "mgmt-1",
        stepNumber: 1,
        tier: "beginner",
        phaseBanner: tPick(PHASE_BANNERS.beginner, locale),
        coreTitle:
          locale === "ar"
            ? `1. فهم دورة العمل التنظيمية لدور ${jobTitle}`
            : locale === "fr"
              ? `1. Fondamentaux Métier & Cadre de ${jobTitle}`
              : `1. Core Operations & Foundations for ${jobTitle}`,
        coreSummary:
          locale === "ar"
            ? `استيعاب كيفية ترابط الأهداف والعمليات اليومية والمسؤوليات داخل الفريق.`
            : locale === "fr"
              ? `Comprendre la chaîne de valeur quotidienne, les parties prenantes et les livrables attendus dès le jour 1.`
              : `Understand how day-one responsibilities, stakeholders, and team handoffs operate inside a company.`,
        deliverable: d(0, "Map team workflow & clear scope roles"),
        leftGroup: {
          groupLabel:
            locale === "ar"
              ? "مفاهيم الانطلاق"
              : locale === "fr"
                ? "Notions Débutant"
                : "Beginner Basics",
          topics: [s(0, "Project Frameworks"), s(1, "Stakeholder Roles"), s(2, "Scope Boundaries")],
        },
        rightGroup: {
          groupLabel:
            locale === "ar"
              ? "لغة العمل والأدوات"
              : locale === "fr"
                ? "Vocabulaire & Bases"
                : "Starter Toolkit",
          topics:
            locale === "ar"
              ? ["وثائق المتطلبات", "أولويات المهام", "محاضر الاجتماعات"]
              : locale === "fr"
                ? ["Cahier des charges", "Matrices RACI", "Comptes-rendus structurés"]
                : ["RACI Ownership", "Action Item Logs", "Structured Meeting Notes"],
        },
      },
      {
        id: "mgmt-2",
        stepNumber: 2,
        tier: "beginner",
        coreTitle:
          locale === "ar"
            ? `2. التخطيط، الجدولة وإدارة الوقت بفعالية`
            : locale === "fr"
              ? `2. Planification, Jalons & Priorisation Agile`
              : `2. Milestones, Timelines & Priority Frameworks`,
        coreSummary:
          locale === "ar"
            ? `تحويل الأهداف الكبيرة إلى مهام أسبوعية بمواعيد واضحة ومسؤوليات محددة.`
            : locale === "fr"
              ? `Découper un objectif trimestriel en tâches hebdomadaires traçables avec dates butoirs réalistes.`
              : `Break quarterly goals into trackable weekly deliverables, critical paths, and realistic buffers.`,
        deliverable:
          locale === "ar"
            ? "جدول زمني منظم لمدة 6 أسابيع مع تبعيات المهام"
            : locale === "fr"
              ? "Planning 6 semaines avec dépendances et jalons"
              : "6-week milestone roadmap with dependencies",
        leftGroup: {
          groupLabel:
            locale === "ar"
              ? "طرق التنظيم"
              : locale === "fr"
                ? "Méthodes de Tri"
                : "Prioritization Rules",
          topics:
            locale === "ar"
              ? ["مصفوفة الأولويات", "تقسيم المهام WBS", "كشف العوائق مبكراً"]
              : locale === "fr"
                ? ["Méthode MoSCoW / RICE", "Découpage WBS", "Détection de blocages"]
                : ["MoSCoW & RICE Scoring", "Work Breakdown (WBS)", "Blocker Triage"],
        },
        rightGroup: {
          groupLabel:
            locale === "ar"
              ? "لوحات المتابعة"
              : locale === "fr"
                ? "Outils Visuels"
                : "Board Surfaces",
          topics:
            locale === "ar"
              ? ["لوحات Kanban", "تقويم التسليمات", "تنبيهات التأخير"]
              : locale === "fr"
                ? ["Tableaux Kanban", "Calendriers jalons", "Suivi SLA hebdo"]
                : ["Kanban WIP Limits", "Milestone Calendars", "Weekly SLA Tracking"],
        },
      },
      {
        id: "mgmt-3",
        stepNumber: 3,
        tier: "core",
        phaseBanner: tPick(PHASE_BANNERS.core, locale),
        coreTitle:
          locale === "ar"
            ? `3. التحكم في الجداول، الميزانيات ولوحات المؤشرات KPI`
            : locale === "fr"
              ? `3. Tableaux Excel, Données & Indicateurs KPI`
              : `3. Structured Trackers, Excel Models & Core KPIs`,
        coreSummary:
          locale === "ar"
            ? `استعمال الجداول المحورية والدوال المنطقية لقياس الأداء وتفادي الأخطاء اليدوية.`
            : locale === "fr"
              ? `Construire des trackers propres sans formules cassées pour suivre coûts, conversion et vélocité.`
              : `Build reliable spreadsheets and KPI trackers to monitor cost variance, funnel conversion, and speed.`,
        deliverable: d(1, "Build an auditable weekly KPI tracker sheet"),
        leftGroup: {
          groupLabel:
            locale === "ar"
              ? "معادلات أساسية"
              : locale === "fr"
                ? "Formules Clés Excel"
                : "Excel Formulas",
          topics:
            locale === "ar"
              ? ["جداول محورية Pivot", "دوال XLOOKUP و SUMIFS", "فحص جودة البيانات"]
              : locale === "fr"
                ? ["TCD & Segments", "RECHERCHEX / SOMME.SI.ENS", "Contrôles d'erreurs"]
                : ["Pivot Tables", "XLOOKUP & SUMIFS", "Data Sanity Checks"],
        },
        rightGroup: {
          groupLabel:
            locale === "ar"
              ? "أهم المؤشرات"
              : locale === "fr"
                ? "KPI Opérationnels"
                : "Operational Metrics",
          topics:
            locale === "ar"
              ? ["نسبة الإنجاز بالموعد", "تكلفة الاستحواذ", "معدل استقرار العملاء"]
              : locale === "fr"
                ? ["Taux de respect délais", "CAC / ROAS / Marges", "Taux d'adoption / Churn"]
                : ["On-Time Delivery %", "Unit Cost / ROI", "Retention & Adoption"],
        },
      },
      {
        id: "mgmt-4",
        stepNumber: 4,
        tier: "core",
        coreTitle:
          locale === "ar"
            ? `4. الأنظمة المؤسسية ERP، الأتمتة وتنسيق الفرق`
            : locale === "fr"
              ? `4. Outils Métier (ERP / CRM / Odoo) & Collaboration`
              : `4. Business Systems (ERP / CRM / Odoo) & Team Sync`,
        coreSummary:
          locale === "ar"
            ? `ربط تدفق المبيعات والمخزون وطلبات العملاء داخل بيئة عمل موحدة وواضحة.`
            : locale === "fr"
              ? `Connecter ventes, stocks, support et tâches d'équipe sur des workflows logiciels fiables.`
              : `Connect sales, procurement, inventory, and internal handoffs cleanly inside enterprise suites.`,
        deliverable:
          locale === "ar"
            ? "توثيق تدفق عمل متكامل بين قسمين بدون تداخل"
            : locale === "fr"
              ? "Flux opérationnel documenté de la commande à la livraison"
              : "Documented cross-team workflow from intake to sign-off",
        leftGroup: {
          groupLabel:
            locale === "ar"
              ? "وحدات النظام"
              : locale === "fr"
                ? "Modules Clés"
                : "System Modules",
          topics:
            locale === "ar"
              ? ["إدارة الطلبات CRM", "سير المشتريات والمخزون", "الفوترة والمطابقة"]
              : locale === "fr"
                ? ["Pipeline CRM & Devis", "Achats & Stock", "Facturation & Recettes"]
                : ["CRM Deal Stages", "Inventory & PO Flow", "Invoicing Controls"],
        },
        rightGroup: {
          groupLabel:
            locale === "ar"
              ? "عادات التنسيق"
              : locale === "fr"
                ? "Rituels d'Équipe"
                : "Team Rituals",
          topics:
            locale === "ar"
              ? ["اجتماعات 15 دقيقة", "تقرير المخاطر الأسبوعي", "إدارة التغيير"]
              : locale === "fr"
                ? ["Stand-ups concis", "Escalade risques J-3", "Guides utilisateur"]
                : ["15-Min Stand-ups", "Risk Escalation Rules", "SOP Playbooks"],
        },
      },
      {
        id: "mgmt-5",
        tier: "intermediate",
        stepNumber: 5,
        phaseBanner: tPick(PHASE_BANNERS.intermediate, locale),
        coreTitle:
          locale === "ar"
            ? `5. تحليل المشكلات الجذرية، التفاوض وإدارة الأزمات`
            : locale === "fr"
              ? `5. Résolution Racine, Arbitrages & Gestion Client`
              : `5. Root-Cause Diagnosis, Tradeoffs & Crisis Recovery`,
        coreSummary:
          locale === "ar"
            ? `تشخيص أسباب التأخير أو انخفاض الأداء وصياغة خطط تصحيح قابلة للقياس.`
            : locale === "fr"
              ? `Diagnostiquer un retard ou une dérive budgétaire, négocier les options et aligner la direction.`
              : `Diagnose slippage or budget overruns using root-cause trees and present clean recovery options.`,
        deliverable: d(2, "Write a recovery memo resolving a realistic project blocker"),
        leftGroup: {
          groupLabel:
            locale === "ar"
              ? "التفكير التحليلي"
              : locale === "fr"
                ? "Diagnostic & Décision"
                : "Problem Solving",
          topics:
            locale === "ar"
              ? ["تحليل الأسباب الخمسة", "مقارنة السيناريوهات", "تقييم الأثر المالي"]
              : locale === "fr"
                ? ["Méthode des 5 Pourquoi", "Matrice Coût / Impact", "Plan de contingence"]
                : ["5-Whys Analysis", "Effort vs Impact Matrix", "Contingency Buffers"],
        },
        rightGroup: {
          groupLabel:
            locale === "ar"
              ? "التواصل التنفيذي"
              : locale === "fr"
                ? "Communication FR/EN"
                : "Executive Comms",
          topics:
            locale === "ar"
              ? ["إدارة توقعات العملاء", "مذكرات قرار من صفحة", "التفاوض الهادئ"]
              : locale === "fr"
                ? ["Emails de crise clairs", "Mémos 1 page FR/EN", "Négociation délais"]
                : ["Transparent Delay Emails", "1-Page Exec Briefs", "Scope Negotiation"],
        },
      },
      {
        id: "mgmt-6",
        stepNumber: 6,
        tier: "capstone",
        phaseBanner: tPick(PHASE_BANNERS.capstone, locale),
        coreTitle:
          locale === "ar"
            ? `6. دراسة حالة تطبيقية متكاملة وملف الجاهزية للتربص`
            : locale === "fr"
              ? `6. Cas Réel Bout-en-Bout & Validation Employeur`
              : `6. End-to-End Business Case & Employer Readiness`,
        coreSummary:
          locale === "ar"
            ? `تقديم مشروع عملي موثق بالأرقام واجتياز تقييم المرشد المهني بعلامة ≥70%.`
            : locale === "fr"
              ? `Livrer une étude de cas complète chiffrée et défendre vos arbitrages face à un mentor.`
              : `Deliver a quantified end-to-end case dossier and verify readiness above 70% with mentors.`,
        deliverable:
          locale === "ar"
            ? "ملف مشروع عملي موثق + سيرة ذاتية محدثة"
            : locale === "fr"
              ? "Dossier cas réel vérifié + CV prêt pour stages"
              : "Mentor-verified business dossier + internship-ready CV",
        leftGroup: {
          groupLabel:
            locale === "ar"
              ? "محتوى الملف"
              : locale === "fr"
                ? "Livrables Clés"
                : "Capstone Artifacts",
          topics:
            locale === "ar"
              ? ["ملخص تنفيذي مرقم", "ملف Excel متكامل", "خطة تنفيذ 90 يوماً"]
              : locale === "fr"
                ? ["Executive Summary", "Tracker KPI auditable", "Plan d'action 90 jours"]
                : ["Quantified Case Brief", "Live KPI Dashboard", "90-Day Action Plan"],
        },
        rightGroup: {
          groupLabel:
            locale === "ar"
              ? "مرحلة التوظيف"
              : locale === "fr"
                ? "Passage Entretien"
                : "Interview Prep",
          topics: [s(3, "Problem Framing"), s(4, "FR/EN Delivery"), s(5, "Role Mastery")],
        },
      },
    ];
  }

  if (fieldSlug === "economics") {
    return [
      {
        id: "eco-1",
        stepNumber: 1,
        tier: "beginner",
        phaseBanner: tPick(PHASE_BANNERS.beginner, locale),
        coreTitle:
          locale === "ar"
            ? `1. الأساسيات المحاسبية والمالية لدور ${jobTitle}`
            : locale === "fr"
              ? `1. Fondamentaux Bilans, P&L & Ratios pour ${jobTitle}`
              : `1. Financial Statements, Cash & Core Metrics for ${jobTitle}`,
        coreSummary:
          locale === "ar"
            ? `فهم التوازن المالي بين الأصول والخصوم وقائمة الدخل والتدفقات النقدية.`
            : locale === "fr"
              ? `Maîtriser le lien entre compte de résultat, bilan, BFR et génération réelle de trésorerie.`
              : `Connect income statements, balance sheets, working capital, and actual free cash flow.`,
        deliverable: d(0, "Deconstruct a company balance sheet & P&L cleanly"),
        leftGroup: {
          groupLabel:
            locale === "ar"
              ? "قوائم مالية"
              : locale === "fr"
                ? "États Financiers"
                : "3 Statements Core",
          topics:
            locale === "ar"
              ? ["الميزانية العامة", "جدول حسابات النتائج", "التدفقات النقدية"]
              : locale === "fr"
                ? ["Bilan Actif / Passif", "Compte de résultat (EBITDA)", "Tableau de flux"]
                : ["Income Statement (EBITDA)", "Balance Sheet Health", "Cash Flow Bridge"],
        },
        rightGroup: {
          groupLabel:
            locale === "ar"
              ? "النسب الأولى"
              : locale === "fr"
                ? "Ratios Essentiels"
                : "Starter Ratios",
          topics:
            locale === "ar"
              ? ["نسب السيولة", "رأس المال العامل BFR", "هامش الربح الإجمالي"]
              : locale === "fr"
                ? ["Liquidité & Solvabilité", "Calcul BFR / DSO", "Marges Brute & Nette"]
                : ["Liquidity & Leverage", "Working Capital Days", "Gross vs Net Margin"],
        },
      },
      {
        id: "eco-2",
        stepNumber: 2,
        tier: "beginner",
        coreTitle:
          locale === "ar"
            ? `2. الإحصاء التطبيقي والمفاهيم الاقتصادية للسوق`
            : locale === "fr"
              ? `2. Raisonnement Micro/Macro & Statistiques Appliquées`
              : `2. Market Elasticity, Macro Indicators & Statistics`,
        coreSummary:
          locale === "ar"
            ? `تحليل أثر التضخم وأسعار الفائدة والطلب على قرارات الشركات والأسعار.`
            : locale === "fr"
              ? `Relier inflation, taux directeurs, élasticité-prix et données d'enquête aux décisions d'entreprise.`
              : `Translate inflation trends, central bank rates, demand elasticity, and distributions into insights.`,
        deliverable:
          locale === "ar"
            ? "مذكرة تحليل أثر التضخم على تكلفة القطاع"
            : locale === "fr"
              ? "Note d'impact secteur : coûts, change & demande"
              : "Quantitative sector briefing on demand & cost drivers",
        leftGroup: {
          groupLabel:
            locale === "ar"
              ? "الاقتصاد التطبيقي"
              : locale === "fr"
                ? "Économie Réelle"
                : "Applied Economics",
          topics:
            locale === "ar"
              ? ["مرونة السعر والطلب", "سلاسل القيمة", "أثر أسعار الصرف"]
              : locale === "fr"
                ? ["Élasticité Prix/Demande", "Cycle inflation & taux", "Parité TND/EUR/USD"]
                : ["Price Elasticity", "Rate & Inflation Cycles", "FX Exposure Impact"],
        },
        rightGroup: {
          groupLabel:
            locale === "ar"
              ? "الإحصاء والبيانات"
              : locale === "fr"
                ? "Statistiques Clés"
                : "Statistical Rigor",
          topics:
            locale === "ar"
              ? ["المتوسط والانحراف", "اختبارات الفرضيات", "تمييز الارتباط عن السببية"]
              : locale === "fr"
                ? ["Moyenne vs Médiane", "Intervalles de confiance", "Corrélation vs Causalité"]
                : ["Distributions & Variance", "Hypothesis Testing", "Correlation vs Causation"],
        },
      },
      {
        id: "eco-3",
        stepNumber: 3,
        tier: "core",
        phaseBanner: tPick(PHASE_BANNERS.core, locale),
        coreTitle:
          locale === "ar"
            ? `3. النمذجة المالية الاحترافية عبر Excel و Power Query`
            : locale === "fr"
              ? `3. Modélisation Excel Pro, Scénarios & Sensibilité`
              : `3. Financial Modeling in Excel, Scenarios & Sensitivity`,
        coreSummary:
          locale === "ar"
            ? `بناء جداول توقعات ديناميكية تفصل المدخلات عن الحسابات وتتحمل التدقيق المالي.`
            : locale === "fr"
              ? `Structurer des modèles dynamiques (Hypothèses isolées, XLOOKUP, sensibilité 3 scénarios) zéro erreur.`
              : `Architect clean 3-scenario models separating assumptions, logic, and output audit checks.`,
        deliverable: d(1, "Deliver a 3-scenario dynamic Excel sensitivity model"),
        leftGroup: {
          groupLabel:
            locale === "ar"
              ? "قواعد النمذجة"
              : locale === "fr"
                ? "Architecture Modèle"
                : "Model Architecture",
          topics:
            locale === "ar"
              ? ["فصل الافتراضات", "اختبارات توازن آلية", "جدول الحساسية"]
              : locale === "fr"
                ? ["Onglet Hypothèses clair", "Checks de cohérence", "Tables de sensibilité"]
                : ["Separated Inputs Tab", "Zero-Hardcode Formulas", "2-Way Sensitivity Matrix"],
        },
        rightGroup: {
          groupLabel:
            locale === "ar"
              ? "دوال متقدمة"
              : locale === "fr"
                ? "Boîte à Outils Excel"
                : "Excel Toolbelt",
          topics:
            locale === "ar"
              ? ["INDEX/MATCH و XLOOKUP", "Power Query للبيانات", "دوال القيمة الزمنية NPV"]
              : locale === "fr"
                ? ["XLOOKUP & INDEX/EQUIV", "Power Query nettoyage", "VAN / TRI (NPV/IRR)"]
                : ["XLOOKUP / INDEX-MATCH", "Power Query ETL", "NPV / IRR Functions"],
        },
      },
      {
        id: "eco-4",
        stepNumber: 4,
        tier: "core",
        coreTitle:
          locale === "ar"
            ? `4. تحليل البيانات المالية بـ SQL و Power BI`
            : locale === "fr"
              ? `4. Extraction SQL & Dashboards Décisionnels Power BI`
              : `4. Analytical SQL & Executive BI Reporting`,
        coreSummary:
          locale === "ar"
            ? `استخراج المعطيات الكبيرة من قواعد البيانات وتحويلها إلى تقارير بصرية واضحة للإدارة.`
            : locale === "fr"
              ? `Interroger des volumes transactionnels en SQL et automatiser les tableaux de marge sous Power BI.`
              : `Query transactional ledgers directly with SQL and publish automated P&L visuals in Power BI.`,
        deliverable:
          locale === "ar"
            ? "لوحة متابعة الهوامش والسيولة على Power BI"
            : locale === "fr"
              ? "Dashboard interactif marges, écarts & trésorerie"
              : "Interactive margin, variance & cash dashboard",
        leftGroup: {
          groupLabel:
            locale === "ar"
              ? "أساسيات SQL المالية"
              : locale === "fr"
                ? "SQL Finance"
                : "Finance SQL",
          topics:
            locale === "ar"
              ? ["SELECT و GROUP BY", "الربط LEFT JOIN", "حساب نمو المبيعات"]
              : locale === "fr"
                ? ["Agrégations GROUP BY", "Jointures clients/factures", "Variation YoY / MoM"]
                : ["Ledger Aggregations", "Multi-Table Joins", "YoY Growth Queries"],
        },
        rightGroup: {
          groupLabel:
            locale === "ar"
              ? "تصور البيانات"
              : locale === "fr"
                ? "Visualisation BI"
                : "BI Storytelling",
          topics:
            locale === "ar"
              ? ["رسوم جسر الربح", "مقارنة الفعلي والمقدر", "تجنب الفوضى البصرية"]
              : locale === "fr"
                ? ["Graphiques Waterfall", "Écarts Réel vs Budget", "KPI synthétiques"]
                : ["Waterfall Bridges", "Budget Variance Views", "Clean Card Hierarchy"],
        },
      },
      {
        id: "eco-5",
        stepNumber: 5,
        tier: "intermediate",
        phaseBanner: tPick(PHASE_BANNERS.intermediate, locale),
        coreTitle:
          locale === "ar"
            ? `5. تقييم المخاطر، الاقتصاد القياسي واتخاذ القرار`
            : locale === "fr"
              ? `5. Modèles Prédictifs, Évaluation & Gestion des Risques`
              : `5. Forecasting, Risk Controls & Decision Memos`,
        coreSummary:
          locale === "ar"
            ? `اختبار متانة التوقعات ضد الصدمات السعرية أو التعثر الائتماني وصياغة توصيات محكمة.`
            : locale === "fr"
              ? `Tester la résilience d'une entreprise sous stress-test et rédiger des recommandations d'investissement.`
              : `Stress-test company cash resilience under downside scenarios and author concise board memos.`,
        deliverable: d(2, "Write an executive investment/risk recommendation brief"),
        leftGroup: {
          groupLabel:
            locale === "ar"
              ? "اختبارات الضغط"
              : locale === "fr"
                ? "Analyse Risques & Régression"
                : "Risk & Econometrics",
          topics:
            locale === "ar"
              ? ["تحليل الانحدار", "اختبارات التحمل المالي", "ضوابط المخاطر والامتثال"]
              : locale === "fr"
                ? ["Régression linéaire", "Stress-tests trésorerie", "Contrôles Conformité / KYC"]
                : ["Multiple Regression", "Downside Stress Tests", "Control Audits"],
        },
        rightGroup: {
          groupLabel:
            locale === "ar"
              ? "صياغة القرار"
              : locale === "fr"
                ? "Mémos Décisionnels"
                : "Decision Framing",
          topics:
            locale === "ar"
              ? ["المفاضلة بين الفرص", "عرض الافتراضات بصدق", "التقارير بالفرنسية والإنجليزية"]
              : locale === "fr"
                ? ["Synthèse Pyramide (Minto)", "Hypothèses transparentes", "Défense chiffrée FR/EN"]
                : ["Headline-First Memos", "Explicit Assumptions", "Bilingual Briefing"],
        },
      },
      {
        id: "eco-6",
        stepNumber: 6,
        tier: "capstone",
        phaseBanner: tPick(PHASE_BANNERS.capstone, locale),
        coreTitle:
          locale === "ar"
            ? `6. ملف دراسة مالية كامل ومقابلات الشركات والبنوك`
            : locale === "fr"
              ? `6. Dossier Analyste Complet & Préparation Recruteurs`
              : `6. Capstone Analyst Dossier & Banking/Corporate Interviews`,
        coreSummary:
          locale === "ar"
            ? `دمج النموذج المالي والمذكرة التنفيذية في ملف أعمال يثبت جاهزيتك للعمل من اليوم الأول.`
            : locale === "fr"
              ? `Présenter un dossier complet (modèle auditable + note d'analyse) validé par un praticien.`
              : `Present an auditable financial model + crisp 2-page memo backed by mentor verification.`,
        deliverable:
          locale === "ar"
            ? "ملف تحليل مالي متكامل + جاهزية تتجاوز 70%"
            : locale === "fr"
              ? "Dossier complet vérifié + seuil préparation >70 %"
              : "Audited model dossier + verified 70%+ job readiness",
        leftGroup: {
          groupLabel:
            locale === "ar"
              ? "توثيق الخبرة"
              : locale === "fr"
                ? "Preuves Portfolio"
                : "Portfolio Artifacts",
          topics:
            locale === "ar"
              ? ["نموذج Excel نظيف", "ملخص توصية من صفحتين", "مراجعة خبير مالي"]
              : locale === "fr"
                ? ["Modèle 3 états propre", "Mémo comité 2 pages", "Signature mentor"]
                : ["Auditable Workbook", "2-Page Exec Memo", "Mentor Feedback Loop"],
        },
        rightGroup: {
          groupLabel:
            locale === "ar"
              ? "مهارات التميز"
              : locale === "fr"
                ? "Derniers Réglages"
                : "Final Polish",
          topics: [s(3, "Quantitative Analysis"), s(4, "Business French"), s(5, "Executive English")],
        },
      },
    ];
  }

  // Deep Beginner -> Intermediate IT fallback for general/custom IT roles
  return [
    {
      id: "it-1",
      stepNumber: 1,
      tier: "beginner",
      phaseBanner: tPick(PHASE_BANNERS.beginner, locale),
      coreTitle:
        locale === "ar"
          ? `1. الأساسيات التقنية وبنية الأنظمة لدور ${jobTitle}`
          : locale === "fr"
            ? `1. Fondations Techniques, Terminal & Web pour ${jobTitle}`
            : `1. Core Fundamentals, Terminal & Architecture for ${jobTitle}`,
      coreSummary:
        locale === "ar"
          ? `فهم كيفية عمل الشبكة، التحكم في سطر الأوامر، وهيكلة المشروع البرمجي.`
          : locale === "fr"
            ? `Comprendre requêtes réseau, environnement Git/terminal et bases solides avant les frameworks.`
            : `Master network basics, Git version control, and foundational primitives before complex tooling.`,
      deliverable: d(0, "Set up clean workspace & commit first structured repository"),
      leftGroup: {
        groupLabel:
          locale === "ar"
            ? "البيئة والأوامر"
            : locale === "fr"
              ? "Terminal & Git"
              : "Workspace & Git",
        topics: ["CLI / Bash Basics", "Git Branches & PRs", "Clean Project Structure"],
      },
      rightGroup: {
        groupLabel:
          locale === "ar"
            ? "المهارات الأولى"
            : locale === "fr"
              ? "Briques Débutant"
              : "Starter Pillars",
        topics: [s(0, "Core Language"), s(1, "Syntax & Logic"), "Debugging Tools"],
      },
    },
    {
      id: "it-2",
      stepNumber: 2,
      tier: "beginner",
      coreTitle:
        locale === "ar"
          ? `2. اللغة الأساسية وهيكلة البيانات والخوارزميات العملية`
          : locale === "fr"
            ? `2. Langage Clé, Types Stricts & Structures de Données`
            : `2. Primary Language, Strict Types & Data Structures`,
      coreSummary:
        locale === "ar"
          ? `كتابة دوال واضحة، التعامل مع الأخطاء بأمان وتنظيم تدفق البيانات.`
          : locale === "fr"
            ? `Écrire fonctions testables, gérer les cas limites et typer proprement vos flux.`
            : `Write modular functions, eliminate implicit bugs with strict types, and handle edge cases.`,
      deliverable:
        locale === "ar"
          ? "وحدة برمجية مع معالجة كاملة للحالات الشاذة"
          : locale === "fr"
            ? "Module typé avec gestion complète des erreurs"
            : "Typed starter module with defensive validation",
      leftGroup: {
        groupLabel:
          locale === "ar"
            ? "البرمجة النظيفة"
            : locale === "fr"
              ? "Qualité du Code"
              : "Code Hygiene",
        topics: ["Strict Types / Schemas", "Early Returns", "Async Error Guards"],
      },
      rightGroup: {
        groupLabel:
          locale === "ar"
            ? "البيانات والاختبار"
            : locale === "fr"
              ? "Validation & Tests"
              : "Data & Validation",
        topics: ["JSON Contracts", "Input Sanitization", "Unit Smoke Checks"],
      },
    },
    {
      id: "it-3",
      stepNumber: 3,
      tier: "core",
      phaseBanner: tPick(PHASE_BANNERS.core, locale),
      coreTitle:
        locale === "ar"
          ? `3. قواعد البيانات، واجهات API والتخزين المنظم`
          : locale === "fr"
            ? `3. APIs, Persistance PostgreSQL & Modélisation`
            : `3. APIs, Relational Modeling & Data Persistence`,
      coreSummary:
        locale === "ar"
          ? `ربط الواجهة بالخادم، تصميم الجداول والعلاقات وتأمين الاستعلامات.`
          : locale === "fr"
            ? `Connecter interface et serveur, écrire requêtes SQL propres et sécuriser les accès.`
            : `Design relational schemas, build validated API boundaries, and inspect query performance.`,
      deliverable: d(1, "Connect live API endpoints with persistent database tables"),
      leftGroup: {
        groupLabel:
          locale === "ar"
            ? "قواعد البيانات"
            : locale === "fr"
              ? "Couche Données"
              : "Data Layer",
        topics: ["SQL Joins & Indexes", "Migrations & Seeds", "Pagination"],
      },
      rightGroup: {
        groupLabel:
          locale === "ar"
            ? "واجهات البرمجة"
            : locale === "fr"
              ? "Contrats API"
              : "API Boundaries",
        topics: ["REST / JSON Validation", "Auth Sessions & RBAC", "Rate Limiting"],
      },
    },
    {
      id: "it-4",
      stepNumber: 4,
      tier: "core",
      coreTitle:
        locale === "ar"
          ? `4. الأطر الحديثة وسير العمل التعاوني والأتمتة`
          : locale === "fr"
            ? `4. Framework Principal, Outils d'Équipe & Revue de Code`
            : `4. Core Framework Patterns, Tooling & Code Reviews`,
      coreSummary:
        locale === "ar"
          ? `بناء ميزات متكاملة باتباع معايير الشركات ومراجعة الكود واستعمال المساعد الذكي بوعي.`
          : locale === "fr"
            ? `Livrer des fonctionnalités complètes, relire le code généré par IA et collaborer en équipe.`
            : `Ship real multi-step features, audit AI-generated snippets critically, and keep builds green.`,
      deliverable:
        locale === "ar"
          ? "ميزة كاملة مبنية عبر Pull Request موثقة"
          : locale === "fr"
            ? "Fonctionnalité complète livrée via Pull Request"
            : "End-to-end feature shipped with passing checks",
      leftGroup: {
        groupLabel:
          locale === "ar"
            ? "هيكلة المكونات"
            : locale === "fr"
              ? "Architecture App"
              : "App Architecture",
        topics: [s(2, "Core Framework"), s(3, "State & Routing"), "Error Boundaries"],
      },
      rightGroup: {
        groupLabel:
          locale === "ar"
            ? "التعاون والجودة"
            : locale === "fr"
              ? "Workflow Équipe"
              : "Team Standards",
        topics: ["PR Reviews", "AI Code Auditing", "Lint & Typecheck Gates"],
      },
    },
    {
      id: "it-5",
      stepNumber: 5,
      tier: "intermediate",
      phaseBanner: tPick(PHASE_BANNERS.intermediate, locale),
      coreTitle:
        locale === "ar"
          ? `5. الأداء، الاختبارات الشاملة، والأمن السيبراني`
          : locale === "fr"
            ? `5. Performance, Tests Automatisés & Sécurité Production`
            : `5. Performance Tuning, E2E Testing & Production Security`,
      coreSummary:
        locale === "ar"
          ? `حماية التطبيق من الثغرات الشائعة، قياس سرعة الاستجابة وتثبيت اختبارات التراجع.`
          : locale === "fr"
            ? `Durcir contre OWASP, optimiser latence/rendu et automatiser les scénarios critiques.`
            : `Eliminate bottlenecks, write regression test suites, and verify auth/input security.`,
      deliverable: d(2, "Pass automated test suite & security checklist"),
      leftGroup: {
        groupLabel:
          locale === "ar"
            ? "ضمان الجودة"
            : locale === "fr"
              ? "Tests & Résilience"
              : "Testing & QA",
        topics: ["Unit & Integration Tests", "Edge-Case Suites", "Structured Logging"],
      },
      rightGroup: {
        groupLabel:
          locale === "ar"
            ? "الأمان والأداء"
            : locale === "fr"
              ? "Sécurité & Vitesse"
              : "Security & Speed",
        topics: ["OWASP Basics", "Query / Cache Tuning", "Containerized Env"],
      },
    },
    {
      id: "it-6",
      stepNumber: 6,
      tier: "capstone",
      phaseBanner: tPick(PHASE_BANNERS.capstone, locale),
      coreTitle:
        locale === "ar"
          ? `6. مشروع إنتاجي منشور وتقييم الخبير للتربص`
          : locale === "fr"
            ? `6. Projet Déployé, Défense Technique & Prêt au Recrutement`
            : `6. Deployed Capstone Project & Technical Readiness`,
      coreSummary:
        locale === "ar"
          ? `نشر مشروع حقيقي على بيئة سحابية وتوثيقه بالكامل للحصول على توثيق المرشد.`
          : locale === "fr"
            ? `Déployer un projet complet documenté et défendre vos choix techniques devant un mentor.`
            : `Ship a live production project, document architecture clearly, and validate with a mentor.`,
      deliverable:
        locale === "ar"
          ? "رابط مشروع منشور + كود نظيف + شارة الجاهزية 70%+"
          : locale === "fr"
            ? "Projet déployé + README complet + score >70 %"
            : "Live deployed capstone + documented repo + 70%+ readiness",
      leftGroup: {
        groupLabel:
          locale === "ar"
            ? "النشر والتوثيق"
            : locale === "fr"
              ? "Déploiement"
              : "Deployment",
        topics: ["Docker / Cloud Deploy", "Environment Security", "Clear README"],
      },
      rightGroup: {
        groupLabel:
          locale === "ar"
            ? "الاستعداد للمقابلة"
            : locale === "fr"
              ? "Entretien Technique"
              : "Interview Defense",
        topics: [s(4, "System Decisions"), s(5, "Problem Solving"), "FR/EN Explanation"],
      },
    },
  ];
}

function tierFromIndex(idx: number, total: number): RoadmapTier {
  if (idx === 0) return "beginner";
  if (idx >= total - 1) return "capstone";
  if (idx >= Math.ceil(total / 2)) return "intermediate";
  return "core";
}

/**
 * Generates an organized, long, detailed A-to-Z Tree Roadmap (Beginner -> Core -> Intermediate -> Capstone)
 * with centered spine nodes and left/right grouped branches tailored to each Dream Job.
 */
export function buildJobBlueprintStages(params: {
  jobSlug: string;
  fieldSlug: string;
  jobTitle: string;
  dailyTasks: string[];
  skillNames: string[];
  locale: SupportedLocale;
}): TreeStageNode[] {
  const { jobSlug, fieldSlug, jobTitle, dailyTasks, skillNames, locale } = params;

  // 1. Check verified IT_ROADMAP_CATALOG (has dedicated stages & branched subtopics)
  const itCatalog = getRoadmapCatalogEntry(jobSlug);
  if (itCatalog) {
    const total = itCatalog.stages.length;
    let lastTier: RoadmapTier | null = null;
    return itCatalog.stages.map((stage, idx) => {
      const tier = tierFromIndex(idx, total);
      const showBanner = tier !== lastTier;
      lastTier = tier;

      const leftBranch = stage.branches.find((b) => b.side === "left");
      const rightBranch = stage.branches.find((b) => b.side === "right");

      const allBranchTopics = stage.branches.flatMap((b) => b.topics);
      const fallbackLeft = allBranchTopics.slice(0, Math.ceil(allBranchTopics.length / 2));
      const fallbackRight = allBranchTopics.slice(Math.ceil(allBranchTopics.length / 2));

      return {
        id: stage.id,
        stepNumber: idx + 1,
        tier,
        phaseBanner:
          stage.bannerLabel?.[locale] ??
          (showBanner ? tPick(PHASE_BANNERS[tier], locale) : undefined),
        coreTitle: stage.coreTitle[locale] ?? stage.coreTitle.en,
        coreSummary: stage.coreSummary[locale] ?? stage.coreSummary.en,
        deliverable:
          allBranchTopics.find((t) => t.kind === "mentor_project")?.title[locale] ??
          dailyTasks[idx % Math.max(1, dailyTasks.length)] ??
          stage.coreTitle[locale],
        leftGroup:
          leftBranch || fallbackLeft.length > 0
            ? {
                groupLabel:
                  leftBranch?.groupLabel?.[locale] ??
                  (locale === "ar"
                    ? "مفاهيم وأساسيات"
                    : locale === "fr"
                      ? "Pratiques & Outils"
                      : "Core Topics"),
                topics: (leftBranch?.topics ?? fallbackLeft).map(
                  (t) => t.title[locale] ?? t.title.en
                ),
              }
            : undefined,
        rightGroup:
          rightBranch || fallbackRight.length > 0
            ? {
                groupLabel:
                  rightBranch?.groupLabel?.[locale] ??
                  (locale === "ar"
                    ? "تطبيق ومشاريع"
                    : locale === "fr"
                      ? "Modules & Projets"
                      : "Applied Modules"),
                topics: (rightBranch?.topics ?? fallbackRight).map(
                  (t) => t.title[locale] ?? t.title.en
                ),
              }
            : undefined,
      };
    });
  }

  // 2. Check dedicated specialized role trees
  const richRole = RICH_ROLE_TREES[jobSlug];
  if (richRole) {
    return richRole.map((stage, idx) => ({
      id: stage.id,
      stepNumber: idx + 1,
      tier: stage.tier,
      phaseBanner: stage.phaseBanner ? tPick(stage.phaseBanner, locale) : undefined,
      coreTitle: tPick(stage.coreTitle, locale),
      coreSummary: tPick(stage.coreSummary, locale),
      deliverable: tPick(stage.deliverable, locale),
      leftGroup: stage.leftGroup
        ? {
            groupLabel: tPick(stage.leftGroup.groupLabel, locale),
            topics: stage.leftGroup.topics[locale] ?? stage.leftGroup.topics.en,
          }
        : undefined,
      rightGroup: stage.rightGroup
        ? {
            groupLabel: tPick(stage.rightGroup.groupLabel, locale),
            topics: stage.rightGroup.topics[locale] ?? stage.rightGroup.topics.en,
          }
        : undefined,
    }));
  }

  // 3. Domain-tailored deep Beginner -> Intermediate 6-stage tree
  return buildCuratedBusinessTree(
    fieldSlug,
    jobTitle,
    dailyTasks,
    skillNames,
    locale
  );
}
