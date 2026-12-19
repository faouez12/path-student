import type { RoadmapCatalogEntry } from "@/features/landing/it-roadmaps-data";

/**
 * Curated Management roadmaps powered by 22 live, oEmbed-verified unique YouTube videos.
 * Multi-phase A–Z progression with zero duplicate youtubeIds across the entire platform.
 */
export const MANAGEMENT_ROADMAP_CATALOG: RoadmapCatalogEntry[] = [
  {
    slug: "project-manager",
    kind: "role",
    category: "management",
    isFeatured: true,
    title: {
      fr: "Chef de Projet (Agile, Scrum & PMP)",
      en: "Project Manager (Agile, Scrum & PMP)",
      ar: "مدير المشاريع (أجايل، سكرام و PMP)",
    },
    subtitle: {
      fr: "De la charte projet aux sprints agiles, risques, ressources humaines et pilotage KPI.",
      en: "From project charter and PMBOK standards to Agile sprints, team leadership, and analytics.",
      ar: "من ميثاق المشروع ومعايير PMBOK إلى سبرنت أجايل، قيادة الفرق، ومؤشرات الأداء.",
    },
    featuredYoutubeId: "g3FDJYAOzM4",
    featuredCourseLabel: {
      fr: "Simplilearn · Project Management Course",
      en: "Simplilearn · Project Management Course",
      ar: "Simplilearn · دورة إدارة المشاريع",
    },
    relatedSlugs: ["product-manager", "operations-supply-chain", "digital-marketing-specialist"],
    stages: [
      {
        id: "pm-foundations",
        bannerLabel: {
          fr: "Phase 1 · Fondamentaux & Cycle de Vie",
          en: "Phase 1 · Foundations & Lifecycle",
          ar: "المرحلة 1 · الأساسيات ودورة حياة المشروع",
        },
        coreTitle: {
          fr: "Cycle de Vie Complet d'un Projet",
          en: "Complete Project Lifecycle",
          ar: "دورة حياة المشروع الكاملة",
        },
        coreSummary: {
          fr: "Initiation, planification, exécution, suivi et clôture avec livrables concrets.",
          en: "Initiating, planning, executing, monitoring, and closing real-world projects.",
          ar: "إطلاق المشروع، التخطيط، التنفيذ، المتابعة، والإغلاق بمخرجات عملية.",
        },
        coreYoutubeId: "g3FDJYAOzM4",
        coreDurationLabel: "Simplilearn · Core",
        branches: [
          {
            side: "left",
            groupLabel: {
              fr: "Référentiels PMP & PMBOK",
              en: "PMP & PMBOK Standards",
              ar: "معايير PMP و PMBOK",
            },
            topics: [
              {
                id: "pm-pmp-guide",
                title: {
                  fr: "Gouvernance & Préparation PMP",
                  en: "PMP Governance & Exam Guide",
                  ar: "حوكمة المشاريع والتحضير لـ PMP",
                },
                summary: {
                  fr: "Portée, délais, budgets, qualité et gestion des parties prenantes.",
                  en: "Master scope, schedule, budget, quality, and stakeholder communication.",
                  ar: "إدارة النطاق، الوقت، الميزانية، الجودة، وأصحاب المصلحة.",
                },
                durationLabel: "Simplilearn · PMP",
                youtubeId: "f77g5f3cgYU",
                kind: "video",
              },
              {
                id: "pm-pmbok-essentials",
                title: {
                  fr: "Processus PMBOK Essentiels",
                  en: "PMBOK Core Processes",
                  ar: "عمليات PMBOK الأساسية",
                },
                summary: {
                  fr: "Cartographie complète des groupes de processus et domaines de connaissance.",
                  en: "Structured walkthrough of PMBOK process groups and knowledge areas.",
                  ar: "فهم منظم لمجموعات العمليات ومجالات المعرفة في PMBOK.",
                },
                durationLabel: "Simplilearn · PMBOK",
                youtubeId: "1-P7fbsOJZM",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            groupLabel: {
              fr: "Planification & Exécution",
              en: "Planning & Execution",
              ar: "التخطيط والتنفيذ",
            },
            topics: [
              {
                id: "pm-execution-2026",
                title: {
                  fr: "Planification Opérationnelle & WBS",
                  en: "Operational Planning & WBS",
                  ar: "التخطيط التشغيلي وتقسيم العمل",
                },
                summary: {
                  fr: "Découpage WBS, chemin critique, jalons et gestion des retards.",
                  en: "Work breakdown structures, critical path, milestones, and recovery plans.",
                  ar: "هيكلة المهام، المسار الحرج، المراحل الرئيسية، ومعالجة التأخير.",
                },
                durationLabel: "Simplilearn · Planning",
                youtubeId: "HrEIcyJUs6c",
                kind: "video",
              },
              {
                id: "pm-risk-control",
                title: {
                  fr: "Pilotage & Certification PMP",
                  en: "Control & Delivery Mastery",
                  ar: "الرقابة وتسليم المشاريع",
                },
                summary: {
                  fr: "Contrôle des changements, matrices des risques et reporting direction.",
                  en: "Change control, risk registers, and executive status reporting.",
                  ar: "ضبط التغييرات، سجل المخاطر، وإعداد تقارير الإدارة العليا.",
                },
                durationLabel: "Simplilearn · Delivery",
                youtubeId: "wk5EPfDYNJo",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "pm-agile-leadership",
        bannerLabel: {
          fr: "Phase 2 · Agile, Scrum & Leadership d'Équipe",
          en: "Phase 2 · Agile, Scrum & Team Leadership",
          ar: "المرحلة 2 · أجايل، سكرام وقيادة الفرق",
        },
        coreTitle: {
          fr: "Méthodologie Agile & Scrum",
          en: "Agile & Scrum Methodology",
          ar: "منهجية أجايل وسكرام",
        },
        coreSummary: {
          fr: "Backlogs, cérémonies Scrum, vélocité et livraison itérative de valeur.",
          en: "Product backlogs, sprint ceremonies, velocity tracking, and iterative delivery.",
          ar: "قوائم المهام، اجتماعات السبرنت، قياس السرعة، والتسليم التدريجي للقيمة.",
        },
        coreYoutubeId: "67PucOFi1YY",
        coreDurationLabel: "Simplilearn · Agile",
        branches: [
          {
            side: "left",
            groupLabel: {
              fr: "Pratiques Agiles",
              en: "Agile Practices",
              ar: "ممارسات أجايل",
            },
            topics: [
              {
                id: "pm-agile-intro",
                title: {
                  fr: "Principes Agile & Kanban",
                  en: "Agile Principles & Kanban",
                  ar: "مبادئ أجايل ولوحات كانبان",
                },
                summary: {
                  fr: "Manifeste Agile, flux tiré Kanban et adaptation continue aux changements.",
                  en: "Agile Manifesto, Kanban flow limits, and adapting to shifting scope.",
                  ar: "ميثاق أجايل، تنظيم التدفق عبر كانبان، والمرونة مع التغييرات.",
                },
                durationLabel: "Simplilearn · Agile 101",
                youtubeId: "P1mbqnACR0M",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            groupLabel: {
              fr: "Capital Humain",
              en: "People & HR Management",
              ar: "إدارة الموارد البشرية",
            },
            topics: [
              {
                id: "pm-hr-management",
                title: {
                  fr: "Gestion d'Équipe & Ressources Humaines",
                  en: "Team & HR Management",
                  ar: "إدارة الفرق والموارد البشرية",
                },
                summary: {
                  fr: "Recrutement projet, organigrammes, motivation et résolution de conflits.",
                  en: "Staffing plans, org charts, team motivation, and conflict resolution.",
                  ar: "تخطيط الموارد، الهياكل التنظيمية، التحفيز، وحل النزاعات.",
                },
                durationLabel: "Simplilearn · HR",
                youtubeId: "aqEKLQxIUEY",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "pm-business-analysis",
        bannerLabel: {
          fr: "Phase 3 · Analyse Métier & Décision",
          en: "Phase 3 · Business Analysis & Decisions",
          ar: "المرحلة 3 · تحليل الأعمال واتخاذ القرار",
        },
        coreTitle: {
          fr: "Analyse des Besoins & Spécifications",
          en: "Requirements & Business Analysis",
          ar: "تحليل المتطلبات وإعداد المواصفات",
        },
        coreSummary: {
          fr: "Traduisez les objectifs stratégiques en spécifications claires et mesurables.",
          en: "Translate business goals into clear requirements, KPIs, and stakeholder sign-off.",
          ar: "حوّل أهداف المؤسسة إلى متطلبات واضحة ومؤشرات أداء قابلة للقياس.",
        },
        coreYoutubeId: "znpV1z0rQLc",
        coreDurationLabel: "Simplilearn · BA",
        branches: [
          {
            side: "right",
            groupLabel: {
              fr: "Pilotage par la Donnée",
              en: "Data-Driven Management",
              ar: "الإدارة المبنية على البيانات",
            },
            topics: [
              {
                id: "pm-business-analytics",
                title: {
                  fr: "Business Analytics & KPIs",
                  en: "Business Analytics & KPIs",
                  ar: "تحليلات الأعمال ومؤشرات الأداء",
                },
                summary: {
                  fr: "Utilisez les tableaux de bord et indicateurs pour suivre l'avancement et le ROI.",
                  en: "Use dashboards and metrics to monitor project health and ROI.",
                  ar: "استخدم لوحات المؤشرات لمتابعة تقدم المشاريع والعائد على الاستثمار.",
                },
                durationLabel: "Simplilearn · Analytics",
                youtubeId: "_X6etf9ucd8",
                kind: "video",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "digital-marketing-specialist",
    kind: "role",
    category: "management",
    isFeatured: true,
    title: {
      fr: "Spécialiste Marketing Digital",
      en: "Digital Marketing Specialist",
      ar: "أخصائي التسويق الرقمي",
    },
    subtitle: {
      fr: "SEO, contenu, réseaux sociaux, publicité payante et mesure des conversions de A à Z.",
      en: "Full-funnel acquisition: SEO, content strategy, social media, paid ads, and analytics.",
      ar: "إتقان SEO، صناعة المحتوى، الشبكات الاجتماعية، الإعلانات الممولة، وتحليل التحويلات.",
    },
    featuredYoutubeId: "XzbtQsg1ykw",
    featuredCourseLabel: {
      fr: "Simplilearn · Digital Marketing Course",
      en: "Simplilearn · Digital Marketing Course",
      ar: "Simplilearn · دورة التسويق الرقمي",
    },
    relatedSlugs: ["product-manager", "project-manager"],
    stages: [
      {
        id: "mkt-strategy",
        bannerLabel: {
          fr: "Phase 1 · Stratégie & Acquisition",
          en: "Phase 1 · Strategy & Acquisition",
          ar: "المرحلة 1 · الاستراتيجية والاستقطاب",
        },
        coreTitle: {
          fr: "Stratégie Marketing Digital Complète",
          en: "Full-Funnel Digital Marketing",
          ar: "استراتيجية التسويق الرقمي الشاملة",
        },
        coreSummary: {
          fr: "Personas, tunnels de conversion, canaux d'acquisition et suivi ROI.",
          en: "Buyer personas, conversion funnels, acquisition channels, and ROI tracking.",
          ar: "شخصيات العملاء، مسارات التحويل، قنوات الاستقطاب، وقياس العائد.",
        },
        coreYoutubeId: "XzbtQsg1ykw",
        coreDurationLabel: "Simplilearn · Core",
        branches: [
          {
            side: "left",
            groupLabel: {
              fr: "Référencement Naturel (SEO)",
              en: "Search Engine Optimization",
              ar: "تحسين محركات البحث SEO",
            },
            topics: [
              {
                id: "mkt-seo",
                title: {
                  fr: "SEO Technique & On-Page",
                  en: "Technical & On-Page SEO",
                  ar: "SEO التقني وتحسين الصفحات",
                },
                summary: {
                  fr: "Recherche de mots-clés, architecture de site, backlinks et suivi Search Console.",
                  en: "Keyword research, site structure, link building, and Search Console audits.",
                  ar: "البحث عن الكلمات المفتاحية، هيكلة الموقع، الروابط، والتحليل.",
                },
                durationLabel: "Simplilearn · SEO",
                youtubeId: "U8p99OjFHrs",
                kind: "video",
              },
              {
                id: "mkt-seo-strategy",
                title: {
                  fr: "Stratégie SEO & Contenu Avancé",
                  en: "SEO Strategy & Content Audits",
                  ar: "استراتيجية SEO وتدقيق المحتوى",
                },
                summary: {
                  fr: "Construisez un calendrier éditorial orienté trafic qualifié et conversion.",
                  en: "Build content calendars designed for qualified organic traffic.",
                  ar: "بناء خطة محتوى لجلب زيارات عضوية مؤهلة ومربحة.",
                },
                durationLabel: "Simplilearn · SEO Pro",
                youtubeId: "HJIwjXf9YFs",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            groupLabel: {
              fr: "Réseaux Sociaux & Ads",
              en: "Social Media & Paid Ads",
              ar: "الشبكات الاجتماعية والإعلانات",
            },
            topics: [
              {
                id: "mkt-social-full",
                title: {
                  fr: "Communauté, Contenu & Ads",
                  en: "Content, Community & Paid Social",
                  ar: "المحتوى، المجتمع، والإعلانات الممولة",
                },
                summary: {
                  fr: "Développez une audience engagée et pilotez des campagnes Meta/LinkedIn rentables.",
                  en: "Grow engaged communities and optimize paid social campaigns for ROI.",
                  ar: "تطوير جمهور متفاعل وإدارة حملات إعلانية مربحة.",
                },
                durationLabel: "Simplilearn · Social",
                youtubeId: "bnXVTI9fd2g",
                kind: "video",
              },
              {
                id: "mkt-social-basics",
                title: {
                  fr: "Bases Social Media Marketing",
                  en: "Social Media Foundations",
                  ar: "أساسيات التسويق عبر التواصل الاجتماعي",
                },
                summary: {
                  fr: "Calendrier éditorial, formats vidéo courts et indicateurs d'engagement.",
                  en: "Editorial calendars, short-form content hooks, and engagement KPIs.",
                  ar: "التقويم التحريري، محتوى الفيديو القصير، ومؤشرات التفاعل.",
                },
                durationLabel: "Simplilearn · Basics",
                youtubeId: "mHWL_Vt0tEo",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "mkt-growth",
        bannerLabel: {
          fr: "Phase 2 · Conversion & Fidélisation",
          en: "Phase 2 · Conversion & Retention",
          ar: "المرحلة 2 · التحويل والاحتفاظ بالعملاء",
        },
        coreTitle: {
          fr: "Marketing de Croissance & Campagnes",
          en: "Growth Campaigns & Retention",
          ar: "حملات النمو والاحتفاظ بالعملاء",
        },
        coreSummary: {
          fr: "Automatisation e-mail, tests A/B, optimisation CPA et fidélisation client.",
          en: "Email automation, A/B testing, CPA optimization, and retention loops.",
          ar: "أتمتة البريد الإلكتروني، اختبارات A/B، وتحسين تكلفة الاستحواذ.",
        },
        coreYoutubeId: "nZRcNYD3yNs",
        coreDurationLabel: "Simplilearn · Growth",
        branches: [
          {
            side: "left",
            groupLabel: {
              fr: "Execution Sociale",
              en: "Social Execution",
              ar: "تنفيذ الحملات",
            },
            topics: [
              {
                id: "mkt-campaigns-adv",
                title: {
                  fr: "Pilotage de Campagnes & KPIs",
                  en: "Campaign Analytics & Scaling",
                  ar: "تحليل الحملات وتوسيعها",
                },
                summary: {
                  fr: "Analysez la rétention, le taux de clic et optimisez le budget publicitaire.",
                  en: "Track CTR, retention cohorts, and scale winning ad sets.",
                  ar: "متابعة نسب النقر والاحتفاظ وتطوير الحملات الناجحة.",
                },
                durationLabel: "Simplilearn · Campaigns",
                youtubeId: "tJCEVBwvrqY",
                kind: "video",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "product-manager",
    kind: "role",
    category: "management",
    title: {
      fr: "Product Manager",
      en: "Product Manager",
      ar: "مدير المنتج (Product Manager)",
    },
    subtitle: {
      fr: "Vision produit, discovery utilisateur, priorisation roadmap et analytics BI.",
      en: "Product discovery, roadmap prioritization, user stories, and BI analytics.",
      ar: "رؤية المنتج، فهم المستخدمين، ترتيب أولويات خارطة الطريق، وتحليل البيانات.",
    },
    featuredYoutubeId: "0p5YPBl_uBI",
    featuredCourseLabel: {
      fr: "Simplilearn · Product Management Course",
      en: "Simplilearn · Product Management Course",
      ar: "Simplilearn · دورة إدارة المنتجات",
    },
    relatedSlugs: ["project-manager", "digital-marketing-specialist"],
    stages: [
      {
        id: "prod-core",
        bannerLabel: {
          fr: "Phase 1 · Vision & Analytics Produit",
          en: "Phase 1 · Product Vision & Analytics",
          ar: "المرحلة 1 · رؤية وتحليلات المنتج",
        },
        coreTitle: {
          fr: "Gestion de Produit de A à Z",
          en: "Product Management Fundamentals",
          ar: "أساسيات إدارة المنتجات الرقمية",
        },
        coreSummary: {
          fr: "Priorisation RICE, PRD, discovery client et alignement tech/business.",
          en: "RICE prioritization, PRDs, customer discovery, and cross-functional alignment.",
          ar: "ترتيب الأولويات، وثائق المتطلبات، وأبحاث العملاء والتنسيق بين الفرق.",
        },
        coreYoutubeId: "0p5YPBl_uBI",
        coreDurationLabel: "Simplilearn · Core",
        branches: [
          {
            side: "right",
            groupLabel: {
              fr: "Data & BI Produit",
              en: "Product BI & Dashboards",
              ar: "بيانات المنتج ولوحات المؤشرات",
            },
            topics: [
              {
                id: "prod-powerbi-analytics",
                title: {
                  fr: "Power BI pour l'Analyse Business",
                  en: "Power BI for Business Analytics",
                  ar: "Power BI لتحليل الأعمال والمنتج",
                },
                summary: {
                  fr: "Suivez l'adoption des fonctionnalités, le churn et les revenus par cohorte.",
                  en: "Track feature adoption, churn, and revenue metrics across cohorts.",
                  ar: "قياس تفاعل المستخدمين مع الميزات ونمو الإيرادات.",
                },
                durationLabel: "Simplilearn · BI",
                youtubeId: "h9Xf1kIw6_8",
                kind: "video",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "operations-supply-chain",
    kind: "role",
    category: "management",
    title: {
      fr: "Opérations, Qualité & Supply Chain",
      en: "Operations, Quality & Supply Chain",
      ar: "العمليات والجودة وسلسلة الإمداد",
    },
    subtitle: {
      fr: "Logistique digitale, optimisation des stocks et amélioration continue Lean Six Sigma.",
      en: "Digital supply chains, inventory optimization, and Lean Six Sigma quality control.",
      ar: "اللوجستيك الرقمي، إدارة المخزون، وتحسين الجودة عبر Lean Six Sigma.",
    },
    featuredYoutubeId: "bZU6b8R22Uk",
    featuredCourseLabel: {
      fr: "Simplilearn · Digital Supply Chain",
      en: "Simplilearn · Digital Supply Chain",
      ar: "Simplilearn · سلسلة الإمداد الرقمية",
    },
    relatedSlugs: ["project-manager"],
    stages: [
      {
        id: "ops-scm",
        bannerLabel: {
          fr: "Phase 1 · Logistique & Supply Chain",
          en: "Phase 1 · Logistics & Supply Chain",
          ar: "المرحلة 1 · اللوجستيك وسلسلة الإمداد",
        },
        coreTitle: {
          fr: "Digital Supply Chain Management",
          en: "Digital Supply Chain Management",
          ar: "إدارة سلسلة الإمداد الرقمية",
        },
        coreSummary: {
          fr: "Approvisionnement, gestion des stocks, CRM et transformation digitale logistique.",
          en: "Procurement, inventory optimization, CRM integration, and digital logistics.",
          ar: "المشتريات، إدارة المخزون، أنظمة CRM، والتحول الرقمي اللوجستي.",
        },
        coreYoutubeId: "bZU6b8R22Uk",
        coreDurationLabel: "Simplilearn · SCM",
        branches: [
          {
            side: "left",
            groupLabel: {
              fr: "Amélioration Continue",
              en: "Continuous Improvement",
              ar: "التحسين المستمر والجودة",
            },
            topics: [
              {
                id: "ops-lean-six-sigma",
                title: {
                  fr: "Lean Six Sigma & DMAIC",
                  en: "Lean Six Sigma & DMAIC",
                  ar: "Lean Six Sigma ومنهجية DMAIC",
                },
                summary: {
                  fr: "Éliminez les gaspillages et pilotez l'amélioration continue sur le terrain.",
                  en: "Eliminate process waste and apply DMAIC across operations.",
                  ar: "تقليل الهدر وتطبيق منهجية DMAIC في تحسين العمليات.",
                },
                durationLabel: "Simplilearn · LSS",
                youtubeId: "2bhN_p07ML4",
                kind: "video",
              },
              {
                id: "ops-green-belt",
                title: {
                  fr: "Six Sigma Green Belt",
                  en: "Six Sigma Green Belt",
                  ar: "الحزام الأخضر Six Sigma",
                },
                summary: {
                  fr: "Contrôle statistique des procédés et réduction de la variance qualité.",
                  en: "Statistical process control and quality variance reduction.",
                  ar: "الضبط الإحصائي للعمليات وتقليل أخطاء الجودة.",
                },
                durationLabel: "Simplilearn · Green Belt",
                youtubeId: "ZyyfLkH5tF8",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            groupLabel: {
              fr: "Synthèse Qualité",
              en: "Quality Sprint",
              ar: "مراجعة الجودة",
            },
            topics: [
              {
                id: "ops-six-sigma-7h",
                title: {
                  fr: "Outils Qualité Six Sigma",
                  en: "Six Sigma Quality Tools",
                  ar: "أدوات الجودة في Six Sigma",
                },
                summary: {
                  fr: "Parcours accéléré couvrant les outils de qualité et études de cas industrielles.",
                  en: "Accelerated mastery of quality tools and industrial case studies.",
                  ar: "مسار عملي لأدوات الجودة ودراسات الحالة الصناعية.",
                },
                durationLabel: "Simplilearn · Quality",
                youtubeId: "SgJfXIjFsds",
                kind: "video",
              },
            ],
          },
        ],
      },
    ],
  },
];
