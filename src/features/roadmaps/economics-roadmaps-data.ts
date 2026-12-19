import type { RoadmapCatalogEntry } from "@/features/landing/it-roadmaps-data";

/**
 * Curated Economics, Finance & Accounting roadmaps powered by unique, real full-course YouTube videos
 * (Tony Bell, Jacob Clifford, freeCodeCamp, and Simplilearn). Every youtubeId is globally unique.
 */
export const ECONOMICS_ROADMAP_CATALOG: RoadmapCatalogEntry[] = [
  {
    slug: "financial-analyst",
    kind: "role",
    category: "economics",
    isFeatured: true,
    title: {
      fr: "Analyste Financier",
      en: "Financial Analyst",
      ar: "محلل مالي",
    },
    subtitle: {
      fr: "Finance d'entreprise, valorisation (NPV/IRR/WACC), modélisation Excel & Power BI.",
      en: "Corporate finance, valuation (NPV, IRR, WACC), financial modeling, Excel, and Power BI.",
      ar: "التمويل المؤسسي، التقييم المالي، النمذجة عبر Excel ولوحات Power BI.",
    },
    featuredYoutubeId: "0702a4e_gRI",
    featuredCourseLabel: {
      fr: "Tony Bell · Full Finance Course (11h)",
      en: "Tony Bell · Full Finance Course (11h)",
      ar: "Tony Bell · دورة المالية الكاملة (11 ساعة)",
    },
    relatedSlugs: ["accountant-financial-reporting", "macroeconomics-policy-analyst"],
    stages: [
      {
        id: "fin-core",
        bannerLabel: {
          fr: "Phase 1 · Finance d'Entreprise & Valorisation",
          en: "Phase 1 · Corporate Finance & Valuation",
          ar: "المرحلة 1 · التمويل المؤسسي والتقييم",
        },
        coreTitle: {
          fr: "Cours Complet de Finance (11h)",
          en: "Full Corporate Finance Course (11h)",
          ar: "دورة التمويل المؤسسي الكاملة (11 ساعة)",
        },
        coreSummary: {
          fr: "Valeur temps de l'argent, obligations, actions, CAPM, WACC et choix d'investissement.",
          en: "Time value of money, bonds, stocks, DDM, CAPM, WACC, and capital budgeting.",
          ar: "القيمة الزمنية للنقود، السندات، الأسهم، تكلفة رأس المال، وتقييم الاستثمارات.",
        },
        coreYoutubeId: "0702a4e_gRI",
        coreDurationLabel: "Tony Bell · 11h",
        branches: [
          {
            side: "left",
            groupLabel: {
              fr: "Bases Économiques",
              en: "Business Fundamentals",
              ar: "أساسيات الاقتصاد والمال",
            },
            topics: [
              {
                id: "fin-fcc-crash",
                title: {
                  fr: "Finance & Économie pour l'Entreprise",
                  en: "Finance & Economics Crash Course",
                  ar: "أساسيات المالية والاقتصاد للمؤسسات",
                },
                summary: {
                  fr: "Intérêts composés sur Excel, marchés financiers, stratégie et lecture des états.",
                  en: "Compound interest in Excel, financial markets, business strategy, and statements.",
                  ar: "الفائدة المركبة في Excel، الأسواق المالية، وقراءة القوائم المالية.",
                },
                durationLabel: "freeCodeCamp · Crash Course",
                youtubeId: "k68j5wV9h_Y",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            groupLabel: {
              fr: "Outils Excel & BI",
              en: "Excel & BI Tooling",
              ar: "أدوات Excel و Power BI",
            },
            topics: [
              {
                id: "fin-excel-fcc",
                title: {
                  fr: "Excel pour Débutants (Projets Reels)",
                  en: "Microsoft Excel Full Course (Projects)",
                  ar: "دورة Excel الكاملة مع مشاريع عملية",
                },
                summary: {
                  fr: "Formules, VLOOKUP, tableaux croisés dynamiques et 6 projets concrets.",
                  en: "Formulas, VLOOKUP, pivot tables, and 6 hands-on business spreadsheets.",
                  ar: "الدوال، الجداول المحورية، و6 مشاريع تطبيقية حقيقية.",
                },
                durationLabel: "freeCodeCamp · Full Course",
                youtubeId: "VwBjwxuWOco",
                kind: "video",
              },
              {
                id: "fin-power-bi",
                title: {
                  fr: "Power BI · Tableaux de Bord Financiers",
                  en: "Power BI Full Course (Dashboards)",
                  ar: "دورة Power BI لبناء لوحات المؤشرات",
                },
                summary: {
                  fr: "Créez des reportings automatisés et KPIs exécutifs de bout en bout.",
                  en: "Build automated executive dashboards and interactive financial KPIs.",
                  ar: "بناء تقارير مالية تفاعلية ومؤشرات أداء آلية.",
                },
                durationLabel: "Simplilearn · Power BI",
                youtubeId: "wJoSc_zIMOI",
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
      fr: "Comptabilité & Reporting Financier",
      en: "Accountant & Financial Reporting",
      ar: "المحاسبة والتقارير المالية",
    },
    subtitle: {
      fr: "Comptabilité générale, analytique, états financiers et normes intermédiaires.",
      en: "Master journal entries, financial statements, managerial costing, and intermediate accounting.",
      ar: "أتقن القيود اليومية، القوائم المالية، محاسبة التكاليف، والمحاسبة المتوسطة.",
    },
    featuredYoutubeId: "eyXKvOrDoqw",
    featuredCourseLabel: {
      fr: "Tony Bell · Complete Financial Accounting (11h)",
      en: "Tony Bell · Complete Financial Accounting (11h)",
      ar: "Tony Bell · دورة المحاسبة المالية الكاملة (11 ساعة)",
    },
    relatedSlugs: ["financial-analyst", "macroeconomics-policy-analyst"],
    stages: [
      {
        id: "acc-core",
        bannerLabel: {
          fr: "Phase 1 · Comptabilité Générale & Analytique",
          en: "Phase 1 · Financial & Managerial Accounting",
          ar: "المرحلة 1 · المحاسبة المالية والإدارية",
        },
        coreTitle: {
          fr: "Comptabilité Financière Complète (11h)",
          en: "Complete Financial Accounting (11h)",
          ar: "المحاسبة المالية الكاملة (11 ساعة)",
        },
        coreSummary: {
          fr: "Écritures comptables, bilan, compte de résultat, flux de trésorerie et ratios.",
          en: "Accounting equation, journal entries, balance sheets, cash flows, and ratio analysis.",
          ar: "المعادلة المحاسبية، القيود، الميزانية، التدفقات النقدية، والنسب المالية.",
        },
        coreYoutubeId: "eyXKvOrDoqw",
        coreDurationLabel: "Tony Bell · 11h",
        branches: [
          {
            side: "left",
            groupLabel: {
              fr: "Comptabilité de Gestion",
              en: "Managerial Costing",
              ar: "المحاسبة الإدارية والتكاليف",
            },
            topics: [
              {
                id: "acc-managerial",
                title: {
                  fr: "Comptabilité Analytique & Budgets (10h)",
                  en: "Complete Managerial Accounting (10h)",
                  ar: "دورة المحاسبة الإدارية الكاملة (10 ساعات)",
                },
                summary: {
                  fr: "Coûts, seuil de rentabilité (CVP), budgets et analyse des écarts.",
                  en: "Cost behavior, job/process costing, CVP analysis, budgeting, and variances.",
                  ar: "سلوك التكاليف، تحليل التعادل، الموازنات التقديرية، والانحرافات.",
                },
                durationLabel: "Tony Bell · 10h",
                youtubeId: "7_WZ1kc5o0Y",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            groupLabel: {
              fr: "Niveau Intermédiaire",
              en: "Intermediate Mastery",
              ar: "المحاسبة المتوسطة",
            },
            topics: [
              {
                id: "acc-inter-1",
                title: {
                  fr: "Comptabilité Intermédiaire 1 (12h)",
                  en: "Intermediate Accounting 1 (12h)",
                  ar: "المحاسبة المتوسطة 1 (12 ساعة)",
                },
                summary: {
                  fr: "Reconnaissance des revenus, créances, stocks et immobilisations.",
                  en: "Revenue recognition, receivables, inventory valuation, and fixed assets.",
                  ar: "الاعتراف بالإيرادات، المدينون، تقييم المخزون، والأصول الثابتة.",
                },
                durationLabel: "Tony Bell · 12h",
                youtubeId: "8Vz953GjN3E",
                kind: "video",
              },
              {
                id: "acc-inter-2",
                title: {
                  fr: "Comptabilité Intermédiaire 2 (12h)",
                  en: "Intermediate Accounting 2 (12h)",
                  ar: "المحاسبة المتوسطة 2 (12 ساعة)",
                },
                summary: {
                  fr: "Passifs, dettes à long terme, impôts différés et capitaux propres.",
                  en: "Liabilities, leases, deferred taxes, equity, and earnings per share.",
                  ar: "الالتزامات، الإيجارات، الضرائب المؤجلة، وحقوق الملكية.",
                },
                durationLabel: "Tony Bell · 12h",
                youtubeId: "n-XlJ8_t_c8",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "acc-excel-tools",
        coreTitle: {
          fr: "Excel pour la Comptabilité & Audit",
          en: "Excel Workflows for Accountants",
          ar: "إتقان Excel للمحاسبة والتدقيق",
        },
        coreSummary: {
          fr: "Automatisez les rapprochements bancaires, états de paie et contrôles de cohérence.",
          en: "Automate reconciliations, payroll tracking, and audit checks in Excel.",
          ar: "أتمتة التسويات البنكية، الجداول المالية، وفحوصات التدقيق في Excel.",
        },
        coreYoutubeId: "L7A90vm9xy8",
        coreDurationLabel: "Simplilearn · Excel",
        branches: [],
      },
    ],
  },
  {
    slug: "macroeconomics-policy-analyst",
    kind: "role",
    category: "economics",
    title: {
      fr: "Analyste Économique (Micro & Macro)",
      en: "Economics & Policy Analyst",
      ar: "محلل اقتصادي (جزئي وكلي)",
    },
    subtitle: {
      fr: "Offre et demande, structures de marché, PIB, inflation et politique monétaire.",
      en: "Supply & demand, market structures, GDP, inflation, unemployment, and central banking.",
      ar: "العرض والطلب، هياكل السوق، الناتج المحلي، التضخم، والسياسات النقدية.",
    },
    featuredYoutubeId: "XnFv3d8qllI",
    featuredCourseLabel: {
      fr: "Jacob Clifford · Macroeconomics Review",
      en: "Jacob Clifford · Macroeconomics Review",
      ar: "Jacob Clifford · مراجعة الاقتصاد الكلي",
    },
    relatedSlugs: ["financial-analyst", "accountant-financial-reporting"],
    stages: [
      {
        id: "econ-core",
        bannerLabel: {
          fr: "Phase 1 · Macroéconomie & Microéconomie",
          en: "Phase 1 · Macro & Microeconomics Core",
          ar: "المرحلة 1 · أساسيات الاقتصاد الكلي والجزئي",
        },
        coreTitle: {
          fr: "Macroéconomie — Tout Comprendre",
          en: "Macroeconomics — Everything You Need",
          ar: "الاقتصاد الكلي — كل ما تحتاج معرفته",
        },
        coreSummary: {
          fr: "PIB, chômage, inflation, politique budgétaire et banque centrale expliqués avec clarté.",
          en: "GDP, unemployment, inflation, fiscal policy, and monetary systems clearly mapped.",
          ar: "الناتج المحلي الإجمالي، البطالة، التضخم، السياسة المالية والنقدية.",
        },
        coreYoutubeId: "XnFv3d8qllI",
        coreDurationLabel: "Jacob Clifford · Macro",
        branches: [
          {
            side: "left",
            groupLabel: {
              fr: "Microéconomie",
              en: "Microeconomics",
              ar: "الاقتصاد الجزئي",
            },
            topics: [
              {
                id: "econ-micro-full",
                title: {
                  fr: "Microéconomie — Tout Comprendre",
                  en: "Microeconomics — Everything You Need",
                  ar: "الاقتصاد الجزئي — الدليل الشامل",
                },
                summary: {
                  fr: "Élasticité, coûts marginaux, concurrence parfaite, monopole et théorie des jeux.",
                  en: "Elasticity, marginal costs, perfect competition, monopolies, and game theory.",
                  ar: "المرونة، التكاليف الحدية، المنافسة الكاملة، الاحتكار، ونظرية الألعاب.",
                },
                durationLabel: "Jacob Clifford · Micro",
                youtubeId: "swnoF533C_c",
                kind: "video",
              },
              {
                id: "econ-micro-sprint",
                title: {
                  fr: "Microéconomie en 19 Minutes",
                  en: "Microeconomics 19-Minute Review",
                  ar: "مراجعة الاقتصاد الجزئي في 19 دقيقة",
                },
                summary: {
                  fr: "Synthèse graphique rapide des concepts essentiels avant un examen ou entretien.",
                  en: "Rapid visual review of core micro graphs before exams or interviews.",
                  ar: "مراجعة سريعة للرسوم البيانية الأساسية قبل الامتحانات.",
                },
                durationLabel: "Jacob Clifford · 19m",
                youtubeId: "xVqw_vXo-jA",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            groupLabel: {
              fr: "Synthèse Macro",
              en: "Macro Sprint",
              ar: "مراجعة سريعة للاقتصاد الكلي",
            },
            topics: [
              {
                id: "econ-macro-sprint",
                title: {
                  fr: "Macroéconomie en 15 Minutes",
                  en: "Macroeconomics 15-Minute Review",
                  ar: "مراجعة الاقتصاد الكلي في 15 دقيقة",
                },
                summary: {
                  fr: "Courbes AD/AS, courbe de Phillips et équilibres monétaires en un coup d'œil.",
                  en: "AD/AS curves, Phillips curve, and monetary equilibrium at a glance.",
                  ar: "منحنيات العرض والطلب الكلي ومنحنى فيليبس باختصار واضح.",
                },
                durationLabel: "Jacob Clifford · 15m",
                youtubeId: "nN4rNka5gfo",
                kind: "video",
              },
            ],
          },
        ],
      },
    ],
  },
];
