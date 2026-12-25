import type { RoadmapCatalogEntry } from "@/features/landing/it-roadmaps-data";

/**
 * Curated Economics, Finance & Accounting roadmaps (5 real stages per role)
 * powered by 36 live, oEmbed-verified unique YouTube videos. Zero 404s, zero duplicates.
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
      fr: "Un parcours complet en 5 phases : marchés, croissance, inflation, politiques budgétaire/monétaire, commerce international et économétrie.",
      en: "A complete 5-stage path across markets, growth, inflation, monetary & fiscal policy, trade, and econometrics.",
      ar: "مسار متكامل من 5 مراحل: الأسواق، النمو، التضخم، السياسات النقدية والمالية، التجارة الدولية، والاقتصاد القياسي.",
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
          fr: "Phase 1 · Fondamentaux & Systèmes",
          en: "Phase 1 · Economic Foundations",
          ar: "المرحلة 1 · الأسس الاقتصادية",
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
            groupLabel: { fr: "Systèmes", en: "Systems", ar: "الأنظمة" },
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
            ],
          },
          {
            side: "right",
            groupLabel: { fr: "Offre & Demande", en: "Supply & Demand", ar: "العرض والطلب" },
            topics: [
              {
                id: "econ-supply-demand",
                title: {
                  fr: "Offre, Demande & Équilibre",
                  en: "Supply & Demand (#4)",
                  ar: "العرض والطلب وتوازن السوق",
                },
                summary: {
                  fr: "Comment les prix se forment et s'ajustent aux chocs de marché.",
                  en: "How prices form, clear markets, and shift under real-world shocks.",
                  ar: "كيف تتشكل الأسعار وتتغير عند حدوث صدمات في السوق.",
                },
                durationLabel: "CrashCourse · ~10m",
                youtubeId: "g9aDizJpd_s",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "econ-macro",
        bannerLabel: {
          fr: "Phase 2 · Macroéconomie, PIB & Inflation",
          en: "Phase 2 · Macroeconomics & Inflation",
          ar: "المرحلة 2 · الاقتصاد الكلي والتضخم",
        },
        coreTitle: {
          fr: "Macroéconomie, PIB & Chômage",
          en: "Macroeconomics & GDP (#5)",
          ar: "الاقتصاد الكلي والناتج المحلي",
        },
        coreSummary: {
          fr: "Mesurez la santé d'un pays via le PIB, le chômage et l'inflation.",
          en: "Measure national economic health with GDP, unemployment, and inflation.",
          ar: "قياس صحة الاقتصاد الوطني عبر الناتج المحلي والبطالة والتضخم.",
        },
        coreYoutubeId: "d8uTB5XorBw",
        coreDurationLabel: "CrashCourse · ~14m",
        branches: [
          {
            side: "left",
            groupLabel: { fr: "Croissance", en: "Growth", ar: "النمو" },
            topics: [
              {
                id: "econ-growth",
                title: {
                  fr: "Productivité & Croissance Économique",
                  en: "Productivity & Growth (#6)",
                  ar: "الإنتاجية والنمو الاقتصادي",
                },
                summary: {
                  fr: "Capital humain, technologie et moteurs de la prospérité à long terme.",
                  en: "Human capital, technology, and drivers of long-run living standards.",
                  ar: "رأس المال البشري والتكنولوجيا ومحركات النمو طويل الأجل.",
                },
                durationLabel: "CrashCourse · ~11m",
                youtubeId: "UHiUYj5EA0w",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            groupLabel: { fr: "Prix", en: "Prices", ar: "الأسعار" },
            topics: [
              {
                id: "econ-inflation",
                title: {
                  fr: "Inflation, Bulles & Pouvoir d'Achat",
                  en: "Inflation & Asset Bubbles (#7)",
                  ar: "التضخم والفقاعات الاقتصادية",
                },
                summary: {
                  fr: "Pourquoi les prix montent et comment lire les bulles spéculatives.",
                  en: "Why prices rise over time and how speculative bubbles form and burst.",
                  ar: "لماذا ترتفع الأسعار وكيف تتكون الفقاعات المالية.",
                },
                durationLabel: "CrashCourse · ~12m",
                youtubeId: "T8-85cZRI9o",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "econ-policy",
        bannerLabel: {
          fr: "Phase 3 · Politiques Monétaire & Budgétaire",
          en: "Phase 3 · Monetary & Fiscal Policy",
          ar: "المرحلة 3 · السياسات النقدية والمالية",
        },
        coreTitle: {
          fr: "Politique Monétaire & Banques Centrales",
          en: "Monetary Policy & Central Banks (#10)",
          ar: "السياسة النقدية والبنوك المركزية",
        },
        coreSummary: {
          fr: "Taux directeurs, masse monétaire et stabilisation des cycles économiques.",
          en: "Interest rates, money supply, and how central banks stabilize growth.",
          ar: "أسعار الفائدة، العرض النقدي، ودور البنوك المركزية في الاستقرار.",
        },
        coreYoutubeId: "1dq7mMort9o",
        coreDurationLabel: "CrashCourse · ~11m",
        branches: [
          {
            side: "left",
            groupLabel: { fr: "État", en: "Government", ar: "الحكومة" },
            topics: [
              {
                id: "econ-fiscal",
                title: {
                  fr: "Politique Budgétaire & Relance",
                  en: "Fiscal Policy & Stimulus (#8)",
                  ar: "السياسة المالية والتحفيز الاقتصادي",
                },
                summary: {
                  fr: "Dépenses publiques, impôts et gestion des récessions.",
                  en: "Government spending, taxation, and managing economic downturns.",
                  ar: "الإنفاق الحكومي والضرائب وإدارة فترات الركود.",
                },
                durationLabel: "CrashCourse · ~12m",
                youtubeId: "otmgFQHbaDo",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            groupLabel: { fr: "Défaillances", en: "Market Failures", ar: "إخفاقات السوق" },
            topics: [
              {
                id: "econ-market-failures",
                title: {
                  fr: "Externalités, Taxes & Subventions",
                  en: "Market Failures, Taxes & Subsidies (#21)",
                  ar: "إخفاقات السوق والضرائب والدعم",
                },
                summary: {
                  fr: "Quand les marchés échouent et comment l'intervention publique corrige.",
                  en: "Externalities, public goods, and when policy intervention helps.",
                  ar: "الآثار الخارجية والسلع العامة ومتى تتدخل الدولة.",
                },
                durationLabel: "CrashCourse · ~12m",
                youtubeId: "13JOGWzY8kE",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "econ-micro-trade",
        bannerLabel: {
          fr: "Phase 4 · Microéconomie & Commerce International",
          en: "Phase 4 · Microeconomics & Trade",
          ar: "المرحلة 4 · الاقتصاد الجزئي والتجارة الدولية",
        },
        coreTitle: {
          fr: "Microéconomie — Synthèse Complète",
          en: "Microeconomics Full Review",
          ar: "مراجعة شاملة للاقتصاد الجزئي",
        },
        coreSummary: {
          fr: "Élasticité, coûts marginaux, concurrence et structures de marché.",
          en: "Elasticity, marginal costs, perfect competition, and market structures.",
          ar: "المرونة، التكاليف الحدية، المنافسة، وهياكل الأسواق.",
        },
        coreYoutubeId: "swnoF533C_c",
        coreDurationLabel: "Jacob Clifford · Micro",
        branches: [
          {
            side: "left",
            groupLabel: { fr: "Stratégie", en: "Strategy", ar: "الاستراتيجية" },
            topics: [
              {
                id: "econ-game-theory",
                title: {
                  fr: "Théorie des Jeux & Oligopoles",
                  en: "Game Theory & Oligopoly (#26)",
                  ar: "نظرية الألعاب واحتكار القلة",
                },
                summary: {
                  fr: "Dilemme du prisonnier, équilibre de Nash et concurrence stratégique.",
                  en: "Prisoner's dilemma, Nash equilibrium, and strategic firm behavior.",
                  ar: "معضلة السجين، توازن ناش، والسلوك التنافسي للشركات.",
                },
                durationLabel: "CrashCourse · ~10m",
                youtubeId: "PCcVODWm-oY",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            groupLabel: { fr: "International", en: "Global Trade", ar: "التجارة العالمية" },
            topics: [
              {
                id: "econ-trade-fx",
                title: {
                  fr: "Imports, Exports & Taux de Change",
                  en: "Imports, Exports & Exchange Rates (#15)",
                  ar: "الواردات والصادرات وأسعار الصرف",
                },
                summary: {
                  fr: "Balance commerciale, devises et compétitivité internationale.",
                  en: "Trade balances, currency appreciation, and global competitiveness.",
                  ar: "الميزان التجاري، أسعار العملات، والتنافسية الدولية.",
                },
                durationLabel: "CrashCourse · ~11m",
                youtubeId: "geoe-6NBy10",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "econ-data",
        bannerLabel: {
          fr: "Phase 5 · Économétrie & Données",
          en: "Phase 5 · Econometrics & Quantitative Analysis",
          ar: "المرحلة 5 · الاقتصاد القياسي وتحليل البيانات",
        },
        coreTitle: {
          fr: "Introduction à l'Économétrie",
          en: "Introduction to Econometrics",
          ar: "مدخل إلى الاقتصاد القياسي",
        },
        coreSummary: {
          fr: "Régression, causalité et modélisation empirique des données économiques.",
          en: "Regression modeling, causality, and empirical testing of economic data.",
          ar: "الانحدار الإحصائي والسببية واختبار البيانات الاقتصادية عملياً.",
        },
        coreYoutubeId: "VgwYmSuI5pM",
        coreDurationLabel: "NPTEL · Econometrics",
        branches: [],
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
      fr: "Un parcours complet en 5 phases : équation comptable, écritures, états financiers, audit, fiscalité, IFRS et rapprochement bancaire.",
      en: "A complete 5-stage path from debits & credits to financial statements, audit, tax, reconciliation, and IFRS.",
      ar: "مسار متكامل من 5 مراحل: القيد المزدوج، اليومية، القوائم المالية، التدقيق، الضرائب، والمعايير الدولية IFRS.",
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
        id: "acc-foundations",
        bannerLabel: {
          fr: "Phase 1 · Équation Comptable & Partie Double",
          en: "Phase 1 · Double-Entry Foundations",
          ar: "المرحلة 1 · المعادلة المحاسبية والقيد المزدوج",
        },
        coreTitle: {
          fr: "L'Équation Comptable Expliquée",
          en: "The Accounting Equation for Beginners",
          ar: "المعادلة المحاسبية للمبتدئين",
        },
        coreSummary: {
          fr: "Actif = Passif + Capitaux propres : le socle de toute comptabilité.",
          en: "Assets = Liabilities + Equity: the core logic behind every ledger.",
          ar: "الأصول = الخصوم + حقوق الملكية: أساس كل نظام محاسبي.",
        },
        coreYoutubeId: "56xscQ4viWE",
        coreDurationLabel: "Accounting Stuff · ~6m",
        branches: [
          {
            side: "left",
            groupLabel: { fr: "Écritures", en: "Entries", ar: "القيود" },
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
            ],
          },
          {
            side: "right",
            groupLabel: { fr: "Balance", en: "Trial Balance", ar: "ميزان المراجعة" },
            topics: [
              {
                id: "acc-trial-balance",
                title: {
                  fr: "Journal Général & Balance de Vérification",
                  en: "Trial Balance Explained",
                  ar: "شرح ميزان المراجعة بمثال كامل",
                },
                summary: {
                  fr: "Vérifiez l'équilibre comptable avant d'éditer les états financiers.",
                  en: "Verify debit/credit balance before preparing financial statements.",
                  ar: "التحقق من توازن القيود قبل إعداد القوائم المالية.",
                },
                durationLabel: "Accounting Stuff · ~8m",
                youtubeId: "3_PfoTzSCQE",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "acc-statements",
        bannerLabel: {
          fr: "Phase 2 · Les Trois États Financiers",
          en: "Phase 2 · Core Financial Statements",
          ar: "المرحلة 2 · القوائم المالية الأساسية",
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
            groupLabel: { fr: "Résultat", en: "Profit", ar: "الأرباح" },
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
            ],
          },
          {
            side: "right",
            groupLabel: { fr: "Trésorerie", en: "Cash Flow", ar: "التدفق النقدي" },
            topics: [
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
        ],
      },
      {
        id: "acc-closing",
        bannerLabel: {
          fr: "Phase 3 · Clôture & Rapprochement Bancaire",
          en: "Phase 3 · Closing & Reconciliation",
          ar: "المرحلة 3 · التسويات والمطابقة البنكية",
        },
        coreTitle: {
          fr: "Écritures de Régularisation (Adjusting Entries)",
          en: "Complete Guide to Adjusting Entries",
          ar: "دليل قيود التسوية المحاسبية",
        },
        coreSummary: {
          fr: "Charges à payer, produits constatés d'avance et amortissements de fin de période.",
          en: "Accruals, deferrals, and period-end depreciation adjustments.",
          ar: "المستحقات والمقدمات والإهلاك عند إقفال الفترة المالية.",
        },
        coreYoutubeId: "mrJdVh5MmKI",
        coreDurationLabel: "Accounting Stuff · ~12m",
        branches: [
          {
            side: "left",
            groupLabel: { fr: "Banque", en: "Banking", ar: "البنك" },
            topics: [
              {
                id: "acc-bank-recon",
                title: {
                  fr: "Rapprochement Bancaire",
                  en: "Bank Reconciliation Step by Step",
                  ar: "كيفية إعداد المطابقة البنكية",
                },
                summary: {
                  fr: "Alignez le relevé bancaire avec le grand livre sans erreur.",
                  en: "Match bank statements against cash ledgers cleanly every month.",
                  ar: "مطابقة كشف البنك مع الدفاتر المحاسبية شهرياً بدقة.",
                },
                durationLabel: "Accounting Stuff · ~9m",
                youtubeId: "zhmO3DM3YiY",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "acc-audit-tax",
        bannerLabel: {
          fr: "Phase 4 · Fiscalité & Audit",
          en: "Phase 4 · Taxation & Audit",
          ar: "المرحلة 4 · الضرائب والتدقيق",
        },
        coreTitle: {
          fr: "Audit Interne vs Audit Externe",
          en: "Internal Audit vs External Audit",
          ar: "التدقيق الداخلي مقابل التدقيق الخارجي",
        },
        coreSummary: {
          fr: "Contrôle interne, conformité et certification des comptes.",
          en: "Internal controls, compliance testing, and financial assurance.",
          ar: "الرقابة الداخلية والامتثال واعتماد القوائم المالية.",
        },
        coreYoutubeId: "P1VVzshSSig",
        coreDurationLabel: "Edspira · ~7m",
        branches: [
          {
            side: "left",
            groupLabel: { fr: "Fiscalité", en: "Tax Basics", ar: "الضرائب" },
            topics: [
              {
                id: "acc-tax-basics",
                title: {
                  fr: "Bases de la Fiscalité d'Entreprise",
                  en: "Tax Basics for Beginners",
                  ar: "أساسيات الضرائب للمبتدئين",
                },
                summary: {
                  fr: "Comprenez la TVA, l'impôt sur les sociétés et les obligations fiscales.",
                  en: "Key tax mechanics, deductions, and corporate reporting obligations.",
                  ar: "فهم أساسيات الضرائب والخصومات والالتزامات المحاسبية.",
                },
                durationLabel: "Accounting Stuff · ~10m",
                youtubeId: "AMXGBH7hoJY",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            groupLabel: { fr: "Normes", en: "Standards", ar: "المعايير" },
            topics: [
              {
                id: "acc-ifrs-gaap",
                title: {
                  fr: "Normes IFRS vs GAAP",
                  en: "IFRS vs GAAP Differences",
                  ar: "الفرق بين معايير IFRS و GAAP",
                },
                summary: {
                  fr: "Les 10 différences clés pour travailler à l'international.",
                  en: "The 10 core differences global accounting teams test in interviews.",
                  ar: "أهم 10 فروقات دولية تُسأل في مقابلات المحاسبة.",
                },
                durationLabel: "Global Value · ~11m",
                youtubeId: "Lx96arTBkFM",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "acc-mastery",
        bannerLabel: {
          fr: "Phase 5 · Ratios & Cours Universitaire Complet",
          en: "Phase 5 · Ratios & Full Mastery",
          ar: "المرحلة 5 · النسب المالية والإتقان الكامل",
        },
        coreTitle: {
          fr: "Cours Universitaire Comptabilité Financière",
          en: "Complete Financial Accounting Course",
          ar: "دورة المحاسبة المالية الجامعية الكاملة",
        },
        coreSummary: {
          fr: "Du journal général à la clôture des comptes et aux ratios financiers.",
          en: "End-to-end university syllabus from journals to ratio analysis.",
          ar: "منهج جامعي متكامل من القيود اليومية إلى تحليل النسب المالية.",
        },
        coreYoutubeId: "eyXKvOrDoqw",
        coreDurationLabel: "Tony Bell · Full Course",
        branches: [
          {
            side: "right",
            groupLabel: { fr: "Ratios", en: "Profitability", ar: "الربحية" },
            topics: [
              {
                id: "acc-prof-ratios",
                title: {
                  fr: "6 Ratios de Rentabilité Essentiels",
                  en: "6 Profitability Ratios You Should Know",
                  ar: "6 نسب ربحية أساسية في المحاسبة",
                },
                summary: {
                  fr: "Marge brute, nette, ROA et ROE expliqués avec cas pratiques.",
                  en: "Gross margin, net margin, ROA, and ROE explained clearly.",
                  ar: "هامش الربح الإجمالي والصافي والعائد على الأصول وحقوق الملكية.",
                },
                durationLabel: "Accounting Stuff · ~9m",
                youtubeId: "YxUK0nzf6eg",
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
      fr: "Un parcours complet en 5 phases : valeur temps de l'argent, ratios, Excel & SQL, modélisation 3 états / DCF / WACC, FP&A et Power BI.",
      en: "A complete 5-stage path: TVM, financial ratios, Excel & SQL, 3-statement & DCF valuation, FP&A variance analysis, and Power BI.",
      ar: "مسار متكامل من 5 مراحل: القيمة الزمنية للنقود، النسب المالية، Excel و SQL، نمذجة DCF و WACC، تحليل الانحرافات، و Power BI.",
    },
    featuredYoutubeId: "1KvrQOQPCDI",
    featuredCourseLabel: {
      fr: "Kenji Explains · 3-Statement Model",
      en: "Kenji Explains · 3-Statement Model",
      ar: "Kenji Explains · نموذج القوائم المالية الثلاث",
    },
    relatedSlugs: ["accountant-financial-reporting", "macroeconomics-policy-analyst"],
    stages: [
      {
        id: "fin-foundations",
        bannerLabel: {
          fr: "Phase 1 · Bases Financières & Ratios",
          en: "Phase 1 · Finance Foundations & Ratios",
          ar: "المرحلة 1 · أساسيات المالية والنسب",
        },
        coreTitle: {
          fr: "Valeur Temps de l'Argent (TVM)",
          en: "Time Value of Money Explained",
          ar: "القيمة الزمنية للنقود",
        },
        coreSummary: {
          fr: "Actualisation, capitalisation, VAN (NPV) et TRI (IRR) pour toute valorisation.",
          en: "Present value, future value, and discounting — the foundation of finance.",
          ar: "القيمة الحالية والمستقبلية والخصم المالي كأساس لكل تقييم.",
        },
        coreYoutubeId: "-OinhNhIMG0",
        coreDurationLabel: "Ryan O'Connell CFA",
        branches: [
          {
            side: "left",
            groupLabel: { fr: "Analyse", en: "Statement Analysis", ar: "التحليل" },
            topics: [
              {
                id: "fin-ratios",
                title: {
                  fr: "Analyser les États Financiers par Ratios",
                  en: "Financial Ratios Analysis",
                  ar: "تحليل القوائم المالية عبر النسب",
                },
                summary: {
                  fr: "Liquidité, endettement, efficacité et rentabilité d'une entreprise.",
                  en: "Evaluate liquidity, leverage, efficiency, and profitability fast.",
                  ar: "تقييم السيولة والمديونية والكفاءة والربحية للشركات.",
                },
                durationLabel: "Accounting Stuff · ~11m",
                youtubeId: "3W_LwpeG8c8",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "fin-tooling",
        bannerLabel: {
          fr: "Phase 2 · Excel, SQL & Données Financières",
          en: "Phase 2 · Excel & SQL Analytics",
          ar: "المرحلة 2 · Excel و SQL لتحليل البيانات",
        },
        coreTitle: {
          fr: "Excel Complet pour la Finance",
          en: "Microsoft Excel for Finance",
          ar: "دورة Excel الكاملة للمالية",
        },
        coreSummary: {
          fr: "Formules avancées, tableaux croisés dynamiques et modélisation budgétaire.",
          en: "Formulas, pivot tables, lookups, and clean budget modeling.",
          ar: "الدوال المتقدمة، الجداول المحورية، ونمذجة الميزانيات.",
        },
        coreYoutubeId: "L7A90vm9xy8",
        coreDurationLabel: "Simplilearn · Excel",
        branches: [
          {
            side: "right",
            groupLabel: { fr: "Bases SQL", en: "SQL Data", ar: "SQL" },
            topics: [
              {
                id: "fin-sql",
                title: {
                  fr: "SQL pour l'Analyse Financière",
                  en: "SQL for Data Analytics (Full Course)",
                  ar: "دورة SQL الكاملة لتحليل البيانات",
                },
                summary: {
                  fr: "Extrayez et agrégez de grands volumes de données financières en autonomie.",
                  en: "Query, join, and aggregate financial datasets directly from databases.",
                  ar: "استخراج وتحليل مجموعات البيانات المالية الكبيرة مباشرة من قواعد البيانات.",
                },
                durationLabel: "Luke Barousse · 4h",
                youtubeId: "7mz73uXD9DA",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "fin-modeling",
        bannerLabel: {
          fr: "Phase 3 · Modélisation Financière 3 États",
          en: "Phase 3 · 3-Statement Financial Modeling",
          ar: "المرحلة 3 · النمذجة المالية للقوائم الثلاث",
        },
        coreTitle: {
          fr: "Construire un Modèle 3 États sur Excel",
          en: "Build a 3-Statement Financial Model",
          ar: "بناء نموذج مالي كامل للقوائم الثلاث",
        },
        coreSummary: {
          fr: "Reliez dynamiquement compte de résultat, bilan et flux de trésorerie.",
          en: "Link income statement, balance sheet, and cash flow dynamically in Excel.",
          ar: "ربط قائمة الدخل والميزانية والتدفقات النقدية ديناميكياً في Excel.",
        },
        coreYoutubeId: "1KvrQOQPCDI",
        coreDurationLabel: "Kenji Explains · Full",
        branches: [
          {
            side: "left",
            groupLabel: { fr: "Coût du Capital", en: "Cost of Capital", ar: "تكلفة رأس المال" },
            topics: [
              {
                id: "fin-wacc",
                title: {
                  fr: "Calculer le WACC (CMPC)",
                  en: "Weighted Average Cost of Capital (WACC)",
                  ar: "حساب متوسط تكلفة رأس المال WACC",
                },
                summary: {
                  fr: "Coût de la dette, coût des fonds propres et taux d'actualisation.",
                  en: "Cost of debt, cost of equity, tax shields, and hurdle rates.",
                  ar: "تكلفة الدين وحقوق الملكية والدرع الضريبي ومعدل الخصم.",
                },
                durationLabel: "Edspira · ~7m",
                youtubeId: "46oLXwClvkw",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "fin-valuation",
        bannerLabel: {
          fr: "Phase 4 · Valorisation DCF & Comparables",
          en: "Phase 4 · Valuation (DCF & Comps)",
          ar: "المرحلة 4 · التقييم المالي DCF والمقارنات",
        },
        coreTitle: {
          fr: "Valorisation par Flux Actualisés (DCF)",
          en: "Discounted Cash Flow (DCF) Explained",
          ar: "تقييم الشركات بالتدفقات النقدية المخصومة",
        },
        coreSummary: {
          fr: "Projetez les free cash flows et déterminez la valeur intrinsèque d'une société.",
          en: "Forecast free cash flows and estimate intrinsic enterprise value.",
          ar: "توقع التدفقات النقدية الحرة وتقدير القيمة الحقيقية للشركة.",
        },
        coreYoutubeId: "ZGHBpI5JEyk",
        coreDurationLabel: "Learn to Invest · ~4m",
        branches: [
          {
            side: "right",
            groupLabel: { fr: "Comparables", en: "Comps", ar: "المقارنات" },
            topics: [
              {
                id: "fin-comps",
                title: {
                  fr: "Valorisation par Multiples (Comps)",
                  en: "Comparable Company Analysis (Comps)",
                  ar: "تقييم الشركات بالمضاعفات المقارنة",
                },
                summary: {
                  fr: "EV/EBITDA, P/E et sélection du panel de sociétés comparables.",
                  en: "Use EV/EBITDA and P/E multiples across peer groups in 4 steps.",
                  ar: "استخدام مضاعفات EV/EBITDA و P/E لمقارنة الشركات في 4 خطوات.",
                },
                durationLabel: "Valuation · 4 Steps",
                youtubeId: "Tv0WoZVabrQ",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "fin-fpa-bi",
        bannerLabel: {
          fr: "Phase 5 · FP&A, Écarts & Reporting BI",
          en: "Phase 5 · FP&A & Executive BI Dashboards",
          ar: "المرحلة 5 · التخطيط المالي و Power BI",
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
            groupLabel: { fr: "FP&A", en: "Variance", ar: "تحليل الانحرافات" },
            topics: [
              {
                id: "fin-fpa-variance",
                title: {
                  fr: "Analyse des Écarts (Budget vs Réel)",
                  en: "FP&A Variance Analysis Full Guide",
                  ar: "دليل تحليل الانحرافات المالية FP&A",
                },
                summary: {
                  fr: "Expliquez clairement aux dirigeants les écarts prix, volume et coûts.",
                  en: "Build executive-ready budget vs. actual variance models in Excel.",
                  ar: "إعداد تقارير مقارنة الميزانية بالأداء الفعلي لصناع القرار.",
                },
                durationLabel: "Christian Wattig · FP&A",
                youtubeId: "2QUH1VZuUlI",
                kind: "video",
              },
            ],
          },
        ],
      },
    ],
  },
];
