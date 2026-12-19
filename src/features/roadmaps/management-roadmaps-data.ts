import type { RoadmapCatalogEntry } from "@/features/landing/it-roadmaps-data";

/**
 * Curated Management roadmaps powered by unique, real Simplilearn full-course YouTube videos.
 * Every clickable spine and topic node uses a globally unique 11-char youtubeId (zero duplicates).
 */
export const MANAGEMENT_ROADMAP_CATALOG: RoadmapCatalogEntry[] = [
  {
    slug: "project-manager",
    kind: "role",
    category: "management",
    isFeatured: true,
    title: {
      fr: "Chef de Projet (Agile & Scrum)",
      en: "Project Manager (Agile & Scrum)",
      ar: "مدير المشاريع (أجايل وسكرام)",
    },
    subtitle: {
      fr: "Pilotez la portée, les délais, les risques et les sprints agiles de A à Z.",
      en: "Master scope, schedules, risk registers, stakeholder leadership, and Agile delivery.",
      ar: "أتقن إدارة النطاق، الجداول الزمنية، المخاطر، ومنهجية أجايل وسكرام من البداية للنهاية.",
    },
    featuredYoutubeId: "g3FDJYAOzM4",
    featuredCourseLabel: {
      fr: "Simplilearn · Project Management Full Course",
      en: "Simplilearn · Project Management Full Course",
      ar: "Simplilearn · دورة إدارة المشاريع الكاملة",
    },
    relatedSlugs: ["product-manager", "operations-supply-chain", "digital-marketing-specialist"],
    stages: [
      {
        id: "pm-foundations",
        bannerLabel: {
          fr: "Phase 1 · Fondamentaux de la Gestion de Projet",
          en: "Phase 1 · Project Management Foundations",
          ar: "المرحلة 1 · أساسيات إدارة المشاريع",
        },
        coreTitle: {
          fr: "Cycle de Vie & Fondamentaux PMP",
          en: "Project Lifecycle & PMP Fundamentals",
          ar: "دورة حياة المشروع وأساسيات PMP",
        },
        coreSummary: {
          fr: "Comprenez l'initiation, la planification, l'exécution, le suivi et la clôture d'un projet.",
          en: "Learn initiating, planning, executing, monitoring, and closing real-world projects.",
          ar: "تعرّف على مراحل إطلاق المشروع، التخطيط، التنفيذ، المتابعة، والإغلاق.",
        },
        coreYoutubeId: "g3FDJYAOzM4",
        coreDurationLabel: "Simplilearn · Full Course",
        branches: [
          {
            side: "left",
            groupLabel: {
              fr: "Normes & Certification",
              en: "Standards & Certification",
              ar: "المعايير والشهادات",
            },
            topics: [
              {
                id: "pm-pmp-guide",
                title: {
                  fr: "Préparation PMP & Gouvernance",
                  en: "PMP Prep & Governance",
                  ar: "التحضير لشهادة PMP والحوكمة",
                },
                summary: {
                  fr: "Maîtrisez le référentiel PMBOK, la gestion budgétaire et l'alignement des parties prenantes.",
                  en: "Master PMBOK principles, budget control, and stakeholder communication.",
                  ar: "أتقن مبادئ PMBOK، ضبط الميزانية، وإدارة أصحاب المصلحة.",
                },
                durationLabel: "Simplilearn · PMP",
                youtubeId: "f77g5f3cgYU",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            groupLabel: {
              fr: "Livraison Agile",
              en: "Agile Delivery",
              ar: "التسليم الرشيق (أجايل)",
            },
            topics: [
              {
                id: "pm-agile-scrum",
                title: {
                  fr: "Agile, Scrum & Gestion des Sprints",
                  en: "Agile, Scrum & Sprint Ceremonies",
                  ar: "أجايل وسكرام وإدارة السبرنت",
                },
                summary: {
                  fr: "Backlog produit, daily stand-ups, vélocité et rétrospectives d'équipe.",
                  en: "Build product backlogs, run stand-ups, track velocity, and lead retrospectives.",
                  ar: "إدارة قائمة المهام، الاجتماعات اليومية، قياس السرعة، ومراجعات الأداء.",
                },
                durationLabel: "Simplilearn · Agile",
                youtubeId: "67PucOFi1YY",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "pm-business-analysis",
        bannerLabel: {
          fr: "Phase 2 · Analyse Métier & Décision",
          en: "Phase 2 · Business Analysis & Decisions",
          ar: "المرحلة 2 · تحليل الأعمال واتخاذ القرار",
        },
        coreTitle: {
          fr: "Analyse des Besoins & Cahier des Charges",
          en: "Requirements & Business Analysis",
          ar: "تحليل المتطلبات وإعداد كراس الشروط",
        },
        coreSummary: {
          fr: "Traduisez les objectifs stratégiques en spécifications claires et mesurables.",
          en: "Translate business goals into clear requirements, KPIs, and stakeholder sign-off.",
          ar: "حوّل أهداف المؤسسة إلى متطلبات واضحة ومؤشرات أداء قابلة للقياس.",
        },
        coreYoutubeId: "znpV1z0rQLc",
        coreDurationLabel: "Simplilearn · Full Course",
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
      fr: "Maîtrisez le SEO, les réseaux sociaux, l'acquisition et la stratégie de contenu.",
      en: "Build full-funnel acquisition with SEO, social media, content strategy, and analytics.",
      ar: "أتقن تحسين محركات البحث SEO، التسويق عبر الشبكات الاجتماعية، واستراتيجية المحتوى.",
    },
    featuredYoutubeId: "XzbtQsg1ykw",
    featuredCourseLabel: {
      fr: "Simplilearn · Digital Marketing Full Course",
      en: "Simplilearn · Digital Marketing Full Course",
      ar: "Simplilearn · دورة التسويق الرقمي الكاملة",
    },
    relatedSlugs: ["product-manager", "project-manager"],
    stages: [
      {
        id: "mkt-strategy",
        bannerLabel: {
          fr: "Phase 1 · Acquisition & Visibilité",
          en: "Phase 1 · Acquisition & Visibility",
          ar: "المرحلة 1 · الاستقطاب والظهور الرقمي",
        },
        coreTitle: {
          fr: "Stratégie Marketing Digital Complète",
          en: "Full-Funnel Digital Marketing Strategy",
          ar: "استراتيجية التسويق الرقمي الشاملة",
        },
        coreSummary: {
          fr: "Structurez vos campagnes multicanales, personas et tunnels de conversion.",
          en: "Plan buyer personas, multichannel funnels, paid ads, and conversion tracking.",
          ar: "خطط لشخصيات العملاء، القنوات المتعددة، الإعلانات، وتحويل الزوار.",
        },
        coreYoutubeId: "XzbtQsg1ykw",
        coreDurationLabel: "Simplilearn · Full Course",
        branches: [
          {
            side: "left",
            groupLabel: {
              fr: "Référencement Naturel",
              en: "Search Engine Optimization",
              ar: "تحسين محركات البحث",
            },
            topics: [
              {
                id: "mkt-seo",
                title: {
                  fr: "SEO Technique & Contenu",
                  en: "SEO & Content Ranking",
                  ar: "SEO التقني وصناعة المحتوى",
                },
                summary: {
                  fr: "Recherche de mots-clés, optimisation on-page, backlinks et suivi organique.",
                  en: "Master keyword research, on-page audits, link building, and search analytics.",
                  ar: "البحث عن الكلمات المفتاحية، تحسين الصفحات، وبناء الروابط.",
                },
                durationLabel: "Simplilearn · SEO",
                youtubeId: "U8p99OjFHrs",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            groupLabel: {
              fr: "Réseaux Sociaux",
              en: "Social Media Growth",
              ar: "النمو عبر الشبكات الاجتماعية",
            },
            topics: [
              {
                id: "mkt-social-full",
                title: {
                  fr: "Communauté, Contenu & Ads (2026)",
                  en: "Content, Community & Paid Social",
                  ar: "المحتوى، المجتمع، والإعلانات الممولة",
                },
                summary: {
                  fr: "Développez une audience engagée et pilotez des campagnes Meta/LinkedIn rentables.",
                  en: "Grow engaged communities and optimize paid social campaigns for ROI.",
                  ar: "طوّر جمهوراً متفاعلاً وأدر حملات إعلانية فعالة على المنصات الاجتماعية.",
                },
                durationLabel: "Simplilearn · Social",
                youtubeId: "bnXVTI9fd2g",
                kind: "video",
              },
              {
                id: "mkt-social-basics",
                title: {
                  fr: "Bases Social Media Marketing",
                  en: "Social Media Marketing Foundations",
                  ar: "أساسيات التسويق عبر التواصل الاجتماعي",
                },
                summary: {
                  fr: "Calendrier éditorial, formats vidéo courts et indicateurs d'engagement.",
                  en: "Editorial calendars, short-form content hooks, and engagement KPIs.",
                  ar: "التقويم التحريري، محتوى الفيديو القصير، ومؤشرات التفاعل.",
                },
                durationLabel: "Simplilearn · Tutorial",
                youtubeId: "mHWL_Vt0tEo",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "mkt-campaigns",
        coreTitle: {
          fr: "Exécution de Campagnes & Fidélisation",
          en: "Campaign Execution & Retention",
          ar: "تنفيذ الحملات والاحتفاظ بالعملاء",
        },
        coreSummary: {
          fr: "Automatisez le nurturing, l'e-mailing et l'optimisation des budgets publicitaires.",
          en: "Optimize campaign spend, A/B testing, and retention workflows.",
          ar: "تحسين ميزانيات الحملات، اختبارات A/B، ومسارات الاحتفاظ بالعملاء.",
        },
        coreYoutubeId: "tJCEVBwvrqY",
        coreDurationLabel: "Simplilearn · Masterclass",
        branches: [],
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
      fr: "De la découverte utilisateur à la roadmap produit et à la mesure d'impact.",
      en: "Go from user discovery and roadmapping to feature launches and product metrics.",
      ar: "من فهم احتياجات المستخدمين إلى بناء خارطة طريق المنتج وقياس الأثر.",
    },
    featuredYoutubeId: "0p5YPBl_uBI",
    featuredCourseLabel: {
      fr: "Simplilearn · Product Management Full Course",
      en: "Simplilearn · Product Management Full Course",
      ar: "Simplilearn · دورة إدارة المنتجات الكاملة",
    },
    relatedSlugs: ["project-manager", "digital-marketing-specialist"],
    stages: [
      {
        id: "prod-core",
        bannerLabel: {
          fr: "Phase 1 · Vision & Roadmap Produit",
          en: "Phase 1 · Product Vision & Roadmap",
          ar: "المرحلة 1 · رؤية وخارطة طريق المنتج",
        },
        coreTitle: {
          fr: "Gestion de Produit de A à Z",
          en: "Product Management Fundamentals",
          ar: "أساسيات إدارة المنتجات الرقمية",
        },
        coreSummary: {
          fr: "Priorisation, PRD, UX discovery et alignement entre équipes tech et business.",
          en: "Prioritization frameworks, PRDs, customer discovery, and cross-functional alignment.",
          ar: "ترتيب الأولويات، وثائق المتطلبات، وأبحاث العملاء والتنسيق بين الفرق.",
        },
        coreYoutubeId: "0p5YPBl_uBI",
        coreDurationLabel: "Simplilearn · Full Course",
        branches: [
          {
            side: "right",
            groupLabel: {
              fr: "Métier & Spécifications",
              en: "Role & Specs",
              ar: "تحليل الأعمال والمواصفات",
            },
            topics: [
              {
                id: "prod-ba-full",
                title: {
                  fr: "Analyst Produit & User Stories",
                  en: "Business Analyst & User Stories",
                  ar: "تحليل الأعمال وقصص المستخدمين",
                },
                summary: {
                  fr: "Rédigez des user stories testables et validez la valeur métier avant développement.",
                  en: "Write testable user stories and validate business value prior to engineering.",
                  ar: "كتابة قصص المستخدمين والتحقق من القيمة قبل التطوير.",
                },
                durationLabel: "Simplilearn · BA Course",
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
      fr: "Optimisez les processus, la logistique digitale et la qualité via Lean Six Sigma.",
      en: "Streamline logistics, digital supply chains, and quality systems with Lean Six Sigma.",
      ar: "حسّن العمليات، اللوجستيك الرقمي، ومعايير الجودة باستخدام Lean Six Sigma.",
    },
    featuredYoutubeId: "bZU6b8R22Uk",
    featuredCourseLabel: {
      fr: "Simplilearn · Digital Supply Chain Course",
      en: "Simplilearn · Digital Supply Chain Course",
      ar: "Simplilearn · دورة سلسلة الإمداد الرقمية",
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
        coreDurationLabel: "Simplilearn · Full Course",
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
                  fr: "Lean Six Sigma (24h)",
                  en: "Lean Six Sigma Full Course",
                  ar: "دورة Lean Six Sigma الكاملة",
                },
                summary: {
                  fr: "Éliminez les gaspillages et pilotez l'amélioration DMAIC sur le terrain.",
                  en: "Eliminate process waste and apply DMAIC across operations.",
                  ar: "تقليل الهدر وتطبيق منهجية DMAIC في تحسين العمليات.",
                },
                durationLabel: "Simplilearn · 24h",
                youtubeId: "2bhN_p07ML4",
                kind: "video",
              },
              {
                id: "ops-green-belt",
                title: {
                  fr: "Six Sigma Green Belt",
                  en: "Six Sigma Green Belt Training",
                  ar: "شهادة الحزام الأخضر Six Sigma",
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
              ar: "مراجعة سريعة للجودة",
            },
            topics: [
              {
                id: "ops-six-sigma-7h",
                title: {
                  fr: "Six Sigma en 7 Heures",
                  en: "Complete Six Sigma (7 Hours)",
                  ar: "ملخص Six Sigma في 7 ساعات",
                },
                summary: {
                  fr: "Parcours accéléré couvrant les outils de qualité et études de cas industrielles.",
                  en: "Accelerated mastery of quality tools and industrial case studies.",
                  ar: "مسار سريع لأدوات الجودة ودراسات الحالة الصناعية.",
                },
                durationLabel: "Simplilearn · 7h",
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
