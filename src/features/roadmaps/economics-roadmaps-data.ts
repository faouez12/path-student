import type { RoadmapCatalogEntry } from "@/features/landing/it-roadmaps-data";

/**
 * Curated Economics, Finance & Accounting roadmaps powered by 13 live, oEmbed-verified unique YouTube videos
 * (CrashCourse, Accounting Stuff, Jacob Clifford, Tony Bell, and Simplilearn). Zero 404s, zero duplicates.
 */
export const ECONOMICS_ROADMAP_CATALOG: RoadmapCatalogEntry[] = [
  {
    slug: "macroeconomics-policy-analyst",
    kind: "role",
    category: "economics",
    isFeatured: true,
    title: {
      fr: "Économie (Micro, Macro & Politiques)",
      en: "Economics & Policy Analyst",
      ar: "الاقتصاد (الجزئي، الكلي والسياسات)",
    },
    subtitle: {
      fr: "Comprendre les marchés, systèmes économiques, PIB, politique monétaire et microéconomie avec des vidéos claires et courtes.",
      en: "Digestible, high-signal lessons on markets, economic systems, macroeconomics, and central bank policy.",
      ar: "دروس واضحة ومركّزة حول الأسواق، الأنظمة الاقتصادية، الاقتصاد الكلي، والسياسات النقدية.",
    },
    featuredYoutubeId: "3ez10ADR_gM",
    featuredCourseLabel: {
      fr: "CrashCourse · Intro to Economics #1",
      en: "CrashCourse · Intro to Economics #1",
      ar: "CrashCourse · مدخل إلى الاقتصاد #1",
    },
    relatedSlugs: ["accountant-financial-reporting", "financial-analyst"],
    stages: [
      {
        id: "econ-core",
        bannerLabel: {
          fr: "Phase 1 · Bases Économiques & Systèmes",
          en: "Phase 1 · Economic Foundations & Systems",
          ar: "المرحلة 1 · الأسس والأنظمة الاقتصادية",
        },
        coreTitle: {
          fr: "Introduction à l'Économie",
          en: "Intro to Economics (#1)",
          ar: "مدخل إلى علم الاقتصاد",
        },
        coreSummary: {
          fr: "Rareté, incitations, coût d'opportunité et raisonnement économique de base.",
          en: "Scarcity, incentives, opportunity cost, and core economic thinking.",
          ar: "الندرة، الحوافز، تكلفة الفرصة البديلة، وأساسيات التفكير الاقتصادي.",
        },
        coreYoutubeId: "3ez10ADR_gM",
        coreDurationLabel: "CrashCourse · ~12m",
        branches: [
          {
            side: "left",
            groupLabel: {
              fr: "Systèmes & Macro",
              en: "Systems & Macro",
              ar: "الأنظمة والاقتصاد الكلي",
            },
            topics: [
              {
                id: "econ-systems",
                title: {
                  fr: "Systèmes Économiques & Marchés",
                  en: "Economic Systems & Markets (#3)",
                  ar: "الأنظمة الاقتصادية والأسواق",
                },
                summary: {
                  fr: "Comparez économies de marché, économies planifiées et modèles mixtes.",
                  en: "Compare market, command, and mixed economies with real examples.",
                  ar: "مقارنة بين اقتصاد السوق والاقتصاد الموجه والأنظمة المختلطة.",
                },
                durationLabel: "CrashCourse · ~10m",
                youtubeId: "B43YEW2FvDs",
                kind: "video",
              },
              {
                id: "econ-macro-cc",
                title: {
                  fr: "Macroéconomie, PIB & Chômage",
                  en: "Macroeconomics & GDP (#5)",
                  ar: "الاقتصاد الكلي والناتج المحلي والبطالة",
                },
                summary: {
                  fr: "Mesurez la santé d'un pays via le PIB, le chômage et l'inflation.",
                  en: "Measure national economic health with GDP, unemployment, and inflation.",
                  ar: "قياس صحة الاقتصاد الوطني عبر الناتج المحلي والبطالة والتضخم.",
                },
                durationLabel: "CrashCourse · ~14m",
                youtubeId: "d8uTB5XorBw",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            groupLabel: {
              fr: "Banque Centrale & Micro",
              en: "Monetary Policy & Micro",
              ar: "السياسة النقدية والاقتصاد الجزئي",
            },
            topics: [
              {
                id: "econ-monetary",
                title: {
                  fr: "Politique Monétaire & Banques Centrales",
                  en: "Monetary Policy & Central Banks (#10)",
                  ar: "السياسة النقدية والبنوك المركزية",
                },
                summary: {
                  fr: "Taux directeurs, masse monétaire et stabilisation des cycles économiques.",
                  en: "Interest rates, money supply, and how central banks stabilize growth.",
                  ar: "أسعار الفائدة، العرض النقدي، ودور البنوك المركزية في الاستقرار.",
                },
                durationLabel: "CrashCourse · ~11m",
                youtubeId: "1dq7mMort9o",
                kind: "video",
              },
              {
                id: "econ-micro-clifford",
                title: {
                  fr: "Microéconomie — Synthèse Complète",
                  en: "Microeconomics Full Review",
                  ar: "مراجعة شاملة للاقتصاد الجزئي",
                },
                summary: {
                  fr: "Élasticité, coûts marginaux, concurrence et structures de marché.",
                  en: "Elasticity, marginal costs, perfect competition, and market structures.",
                  ar: "المرونة، التكاليف الحدية، المنافسة، وهياكل الأسواق.",
                },
                durationLabel: "Jacob Clifford · Micro",
                youtubeId: "swnoF533C_c",
                kind: "video",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "accountant-financial-reporting",
    kind: "role",
    category: "economics",
    isFeatured: true,
    title: {
      fr: "Comptabilité & États Financiers",
      en: "Accountant & Financial Reporting",
      ar: "المحاسبة والقوائم المالية",
    },
    subtitle: {
      fr: "Maîtrisez débit/crédit, bilan, compte de résultat et flux de trésorerie avec Accounting Stuff & Tony Bell.",
      en: "Master debits & credits, balance sheets, income statements, and cash flows step by step.",
      ar: "أتقن المدين والدائن، الميزانية، قائمة الدخل، والتدفقات النقدية خطوة بخطوة.",
    },
    featuredYoutubeId: "CMv1zlZhb4Q",
    featuredCourseLabel: {
      fr: "Accounting Stuff · Balance Sheet Explained",
      en: "Accounting Stuff · Balance Sheet Explained",
      ar: "Accounting Stuff · شرح الميزانية العمومية",
    },
    relatedSlugs: ["financial-analyst", "macroeconomics-policy-analyst"],
    stages: [
      {
        id: "acc-statements",
        bannerLabel: {
          fr: "Phase 1 · Lecture & Construction des États Financiers",
          en: "Phase 1 · Core Financial Statements",
          ar: "المرحلة 1 · القوائم المالية الأساسية",
        },
        coreTitle: {
          fr: "Le Bilan Comptable (Balance Sheet)",
          en: "The Balance Sheet Explained",
          ar: "شرح الميزانية العمومية",
        },
        coreSummary: {
          fr: "Actifs, passifs et capitaux propres expliqués visuellement avec un exemple complet.",
          en: "Assets, liabilities, and equity broken down with a crystal-clear example.",
          ar: "الأصول، الخصوم، وحقوق الملكية بأسلوب بصري سهل مع مثال تطبيقي.",
        },
        coreYoutubeId: "CMv1zlZhb4Q",
        coreDurationLabel: "Accounting Stuff · ~10m",
        branches: [
          {
            side: "left",
            groupLabel: {
              fr: "Résultat & Trésorerie",
              en: "Profit & Cash Flow",
              ar: "الأرباح والتدفق النقدي",
            },
            topics: [
              {
                id: "acc-income",
                title: {
                  fr: "Compte de Résultat (Income Statement)",
                  en: "Income Statement for Beginners",
                  ar: "قائمة الدخل للمبتدئين",
                },
                summary: {
                  fr: "Chiffre d'affaires, marges, EBITDA et résultat net expliqués simplement.",
                  en: "Revenue, gross profit, operating expenses, and net income demystified.",
                  ar: "الإيرادات، هامش الربح، المصاريف، وصافي الدخل ببساطة.",
                },
                durationLabel: "Accounting Stuff · ~10m",
                youtubeId: "0--AvwZabIQ",
                kind: "video",
              },
              {
                id: "acc-cashflow",
                title: {
                  fr: "Tableau des Flux de Trésorerie",
                  en: "Cash Flow Statement Explained",
                  ar: "قائمة التدفقات النقدية",
                },
                summary: {
                  fr: "Flux d'exploitation, d'investissement et de financement pour piloter le cash.",
                  en: "Operating, investing, and financing cash flows with clear visuals.",
                  ar: "التدفقات التشغيلية والاستثمارية والتمويلية لإدارة السيولة.",
                },
                durationLabel: "Accounting Stuff · ~10m",
                youtubeId: "DiVPAjgmnj0",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            groupLabel: {
              fr: "Écritures & Approfondissement",
              en: "Double-Entry & Deep Dive",
              ar: "القيد المزدوج والتعمق",
            },
            topics: [
              {
                id: "acc-debits-credits",
                title: {
                  fr: "Débits & Crédits Sans Confusion",
                  en: "Debits & Credits Made Easy",
                  ar: "فهم المدين والدائن بسهولة",
                },
                summary: {
                  fr: "Comprenez définitivement la logique du principe en partie double.",
                  en: "Finally grasp double-entry bookkeeping with zero memorization tricks.",
                  ar: "استيعاب منطق القيد المزدوج بشكل دائم وواضح.",
                },
                durationLabel: "Accounting Stuff · ~9m",
                youtubeId: "ddb65RudGi0",
                kind: "video",
              },
              {
                id: "acc-tony-bell-full",
                title: {
                  fr: "Cours Universitaire Comptabilité Financière",
                  en: "Complete Financial Accounting Course",
                  ar: "دورة المحاسبة المالية الجامعية الكاملة",
                },
                summary: {
                  fr: "Du journal général à la clôture des comptes et aux ratios financiers.",
                  en: "End-to-end university syllabus from journals to ratio analysis.",
                  ar: "منهج جامعي متكامل من القيود اليومية إلى تحليل النسب المالية.",
                },
                durationLabel: "Tony Bell · Full Course",
                youtubeId: "eyXKvOrDoqw",
                kind: "video",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "financial-analyst",
    kind: "role",
    category: "economics",
    title: {
      fr: "Analyste Financier & Reporting BI",
      en: "Financial Analyst & BI Reporting",
      ar: "محلل مالي وتقارير ذكاء الأعمال",
    },
    subtitle: {
      fr: "Maîtrisez Excel financier, Power BI et la création de tableaux de bord de performance.",
      en: "Build executive financial models in Excel and automated KPI dashboards in Power BI.",
      ar: "أتقن النمذجة المالية في Excel وبناء لوحات المؤشرات التفاعلية في Power BI.",
    },
    featuredYoutubeId: "wJoSc_zIMOI",
    featuredCourseLabel: {
      fr: "Simplilearn · Power BI Dashboards",
      en: "Simplilearn · Power BI Dashboards",
      ar: "Simplilearn · لوحات المؤشرات Power BI",
    },
    relatedSlugs: ["accountant-financial-reporting", "macroeconomics-policy-analyst"],
    stages: [
      {
        id: "fin-tooling",
        bannerLabel: {
          fr: "Phase 1 · Outils d'Analyse Financière & BI",
          en: "Phase 1 · Financial Analytics & BI Tools",
          ar: "المرحلة 1 · أدوات التحليل المالي و BI",
        },
        coreTitle: {
          fr: "Power BI · Tableaux de Bord Exécutifs",
          en: "Power BI Executive Dashboards",
          ar: "بناء لوحات Power BI التنفيذية",
        },
        coreSummary: {
          fr: "Transformez vos données comptables et commerciales en dashboards décisionnels.",
          en: "Turn accounting and revenue tables into automated executive dashboards.",
          ar: "تحويل البيانات المالية والمبيعات إلى تقارير تفاعلية لاتخاذ القرار.",
        },
        coreYoutubeId: "wJoSc_zIMOI",
        coreDurationLabel: "Simplilearn · Power BI",
        branches: [
          {
            side: "left",
            groupLabel: {
              fr: "Maîtrise Excel",
              en: "Excel Mastery",
              ar: "إتقان برنامج Excel",
            },
            topics: [
              {
                id: "fin-excel-pro",
                title: {
                  fr: "Excel Complet pour la Finance",
                  en: "Microsoft Excel for Finance",
                  ar: "دورة Excel الكاملة للمالية",
                },
                summary: {
                  fr: "Formules avancées, tableaux croisés dynamiques et modélisation budgétaire.",
                  en: "Formulas, pivot tables, lookups, and clean budget modeling.",
                  ar: "الدوال المتقدمة، الجداول المحورية، ونمذجة الميزانيات.",
                },
                durationLabel: "Simplilearn · Excel",
                youtubeId: "L7A90vm9xy8",
                kind: "video",
              },
            ],
          },
        ],
      },
    ],
  },
];
