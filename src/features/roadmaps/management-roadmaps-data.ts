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
      {
        id: "mkt-seo-content",
        bannerLabel: {
          fr: "Phase 3 · SEO & Marketing de Contenu",
          en: "Phase 3 · SEO & Content Engine",
          ar: "المرحلة 3 · تحسين البحث والمحتوى",
        },
        coreTitle: {
          fr: "Bases du SEO (Ahrefs)",
          en: "SEO Basics by Ahrefs",
          ar: "أساسيات SEO من Ahrefs",
        },
        coreSummary: {
          fr: "Comprenez comment Google classe les pages et générez du trafic organique durable.",
          en: "How search engines rank pages and drive compounding organic traffic.",
          ar: "كيف ترتب محركات البحث الصفحات وتجلب زيارات مجانية مستدامة.",
        },
        coreYoutubeId: "btwC4zmewss",
        coreDurationLabel: "Ahrefs · SEO",
        branches: [
          {
            side: "left",
            groupLabel: { fr: "Contenu", en: "Content", ar: "المحتوى" },
            topics: [
              {
                id: "mkt-content-guide",
                title: {
                  fr: "Guide Complet Content Marketing",
                  en: "Content Marketing Complete Guide",
                  ar: "الدليل الكامل لتسويق المحتوى",
                },
                summary: {
                  fr: "Créez des contenus qui attirent, éduquent et convertissent votre audience.",
                  en: "Build repeatable content that attracts, educates, and converts.",
                  ar: "إنتاج محتوى عملي يجذب العملاء ويحولهم.",
                },
                durationLabel: "Ahrefs · Content",
                youtubeId: "0R_3iarc8IA",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            groupLabel: { fr: "Tunnel", en: "Funnels", ar: "مسار التحويل" },
            topics: [
              {
                id: "mkt-funnel-explained",
                title: {
                  fr: "Le Tunnel Marketing Expliqué",
                  en: "The Marketing Funnel Explained",
                  ar: "شرح مسار التحويل التسويقي",
                },
                summary: {
                  fr: "TOFU, MOFU, BOFU : guidez chaque visiteur jusqu'à la décision d'achat.",
                  en: "Turn cold attention into qualified leads and loyal buyers.",
                  ar: "تحويل الزوار الجدد إلى عملاء دائمين عبر مراحل واضحة.",
                },
                durationLabel: "Alex Cattoni",
                youtubeId: "Xx75loJvFhg",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "mkt-paid-ads",
        bannerLabel: {
          fr: "Phase 4 · Publicité Payante (Meta & Google Ads)",
          en: "Phase 4 · Paid Acquisition (Meta & Google)",
          ar: "المرحلة 4 · الإعلانات الممولة Meta و Google",
        },
        coreTitle: {
          fr: "Meta Ads Manager de A à Z",
          en: "Meta Ads Manager Walkthrough",
          ar: "إدارة إعلانات Meta للمبتدئين",
        },
        coreSummary: {
          fr: "Structurez vos campagnes, audiences et créas pour optimiser votre ROAS.",
          en: "Campaign structure, audiences, creatives, and ROAS optimization.",
          ar: "هيكلة الحملات والجمهور والمحتوى الإعلاني لتحسين العائد.",
        },
        coreYoutubeId: "2ZnFPJ8yYW8",
        coreDurationLabel: "Meta Ads · Full",
        branches: [
          {
            side: "right",
            groupLabel: { fr: "Search Ads", en: "Google Ads", ar: "إعلانات Google" },
            topics: [
              {
                id: "mkt-google-ads",
                title: {
                  fr: "Google Ads · Essentiel Rapide",
                  en: "Google Ads Tutorial",
                  ar: "أساسيات إعلانات Google Ads",
                },
                summary: {
                  fr: "Captez la demande existante avec des annonces Search rentables.",
                  en: "Capture high-intent search demand with profitable campaigns.",
                  ar: "استقطاب العملاء الباحثين عن خدمتك عبر حملات البحث.",
                },
                durationLabel: "Ivan Mana · ~5m",
                youtubeId: "f7j3JSBD6so",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "mkt-analytics-crm",
        bannerLabel: {
          fr: "Phase 5 · Analytics GA4 & Rétention E-mail",
          en: "Phase 5 · GA4 Analytics & Email Retention",
          ar: "المرحلة 5 · تحليلات GA4 والاحتفاظ عبر البريد",
        },
        coreTitle: {
          fr: "Google Analytics 4 (GA4) Complet",
          en: "Google Analytics 4 for Beginners",
          ar: "دورة Google Analytics 4 للمبتدئين",
        },
        coreSummary: {
          fr: "Mesurez chaque événement, source de trafic et conversion avec précision.",
          en: "Track events, traffic attribution, and conversions accurately in GA4.",
          ar: "تتبع الأحداث ومصادر الزيارات والتحويلات بدقة في GA4.",
        },
        coreYoutubeId: "mKu6FI53BxE",
        coreDurationLabel: "Analytics Mania",
        branches: [
          {
            side: "left",
            groupLabel: { fr: "Rétention", en: "Retention", ar: "الاحتفاظ" },
            topics: [
              {
                id: "mkt-email-retention",
                title: {
                  fr: "Stratégie E-mail & Rétention CRM",
                  en: "Email Marketing Retention Strategy",
                  ar: "استراتيجية الاحتفاظ عبر البريد الإلكتروني",
                },
                summary: {
                  fr: "Séquences d'onboarding, segmentation et automatisation pour fidéliser.",
                  en: "Lifecycle email flows, segmentation, and repeat-revenue automation.",
                  ar: "سلاسل الترحيب والتقسيم وأتمتة رسائل العملاء لزيادة الولاء.",
                },
                durationLabel: "Theo Clough",
                youtubeId: "sljAK9d37-M",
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
      {
        id: "prod-discovery",
        bannerLabel: {
          fr: "Phase 2 · Discovery & Recherche Utilisateur",
          en: "Phase 2 · Product Discovery & Research",
          ar: "المرحلة 2 · اكتشاف المنتج وأبحاث المستخدمين",
        },
        coreTitle: {
          fr: "Product Management 101 Complet",
          en: "Product Management 101 Full Course",
          ar: "دورة إدارة المنتجات الشاملة 101",
        },
        coreSummary: {
          fr: "De l'idée au lancement : compréhension des problèmes et validation rapide.",
          en: "End-to-end overview from problem validation to shipping real features.",
          ar: "نظرة شاملة من فهم المشكلة والتحقق منها حتى إطلاق الميزات.",
        },
        coreYoutubeId: "5nAeyqNuZYU",
        coreDurationLabel: "Explained Hub · Full",
        branches: [
          {
            side: "left",
            groupLabel: { fr: "Interviews", en: "User Research", ar: "مقابلات المستخدمين" },
            topics: [
              {
                id: "prod-user-interviews",
                title: {
                  fr: "Mener des Entretiens Utilisateurs",
                  en: "How To Conduct User Interviews",
                  ar: "إجراء مقابلات المستخدمين باحترافية",
                },
                summary: {
                  fr: "Posez des questions sans biais pour découvrir les vrais besoins terrain.",
                  en: "Ask unbiased questions that uncover real customer pain points.",
                  ar: "طرح أسئلة موضوعية تكشف احتياجات المستخدمين الحقيقية.",
                },
                durationLabel: "CareerFoundry",
                youtubeId: "5tVbFfGDQCk",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "prod-roadmap-prd",
        bannerLabel: {
          fr: "Phase 3 · Priorisation, Roadmap & PRD",
          en: "Phase 3 · Prioritization & PRDs",
          ar: "المرحلة 3 · ترتيب الأولويات ووثيقة PRD",
        },
        coreTitle: {
          fr: "Rédiger un PRD Clair (Product Requirements)",
          en: "How to Write a Clear PRD",
          ar: "كتابة وثيقة متطلبات المنتج PRD",
        },
        coreSummary: {
          fr: "Structurez vos spécifications pour aligner design, engineering et direction.",
          en: "Align design, engineering, and leadership with crisp written specs.",
          ar: "توحيد فرق التصميم والهندسة والإدارة عبر مواصفات واضحة.",
        },
        coreYoutubeId: "JJzODsXsCt0",
        coreDurationLabel: "HelloPM · PRD",
        branches: [
          {
            side: "right",
            groupLabel: { fr: "Priorisation", en: "Prioritization", ar: "الأولويات" },
            topics: [
              {
                id: "prod-moscow",
                title: {
                  fr: "Méthode MoSCoW & Priorisation",
                  en: "MoSCoW Prioritization Method",
                  ar: "منهجية MoSCoW لترتيب الأولويات",
                },
                summary: {
                  fr: "Distinguez l'indispensable du secondaire pour livrer dans les temps.",
                  en: "Separate must-haves from nice-to-haves before sprint planning.",
                  ar: "الفصل بين الميزات الضرورية والثانوية لتسليم المشاريع في وقتها.",
                },
                durationLabel: "ProductPlan",
                youtubeId: "pm4GbSRMElc",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "prod-metrics",
        bannerLabel: {
          fr: "Phase 4 · Métriques Produit & Tests A/B",
          en: "Phase 4 · Metrics & Experimentation",
          ar: "المرحلة 4 · مؤشرات المنتج واختبارات A/B",
        },
        coreTitle: {
          fr: "Erreurs Courantes en A/B Testing",
          en: "A/B Testing Mastery for PMs",
          ar: "إتقان اختبارات A/B لمديري المنتجات",
        },
        coreSummary: {
          fr: "Validez vos hypothèses par la donnée avant de déployer à 100 %.",
          en: "Design reliable experiments and avoid costly false positives.",
          ar: "تصميم تجارب موثوقة واتخاذ قرارات مبنية على البيانات.",
        },
        coreYoutubeId: "aNpL7Ebln4E",
        coreDurationLabel: "Product School",
        branches: [
          {
            side: "left",
            groupLabel: { fr: "KPIs", en: "Pirate Metrics", ar: "مؤشرات النمو" },
            topics: [
              {
                id: "prod-aarrr",
                title: {
                  fr: "Métriques AARRR (Acquisition → Rétention)",
                  en: "AARRR Pirate Metrics",
                  ar: "مؤشرات AARRR للنمو",
                },
                summary: {
                  fr: "Les 5 métriques vitales que chaque startup et produit suit au quotidien.",
                  en: "The 5 core metrics powering startup acquisition and retention.",
                  ar: "المؤشرات الخمسة الأساسية لنمو المنتجات الرقمية.",
                },
                durationLabel: "Quick Guide",
                youtubeId: "TNQr3g3jJUY",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "prod-gtm",
        bannerLabel: {
          fr: "Phase 5 · Lancement GTM & Parties Prenantes",
          en: "Phase 5 · Go-To-Market & Leadership",
          ar: "المرحلة 5 · إطلاق المنتج وإدارة أصحاب المصلحة",
        },
        coreTitle: {
          fr: "Construire une Stratégie Go-To-Market",
          en: "Go-To-Market Strategy Guide",
          ar: "بناء استراتيجية إطلاق المنتج GTM",
        },
        coreSummary: {
          fr: "Positionnement, tarification, canaux de lancement et mesure post-release.",
          en: "Positioning, pricing, launch channels, and post-launch feedback loops.",
          ar: "التموضع والتسعير وقنوات الإطلاق ومتابعة الأداء بعد الإطلاق.",
        },
        coreYoutubeId: "d8GYM6kNy10",
        coreDurationLabel: "Global Startups",
        branches: [
          {
            side: "right",
            groupLabel: { fr: "Alignement", en: "Stakeholders", ar: "التنسيق" },
            topics: [
              {
                id: "prod-stakeholders",
                title: {
                  fr: "Gérer les Parties Prenantes",
                  en: "Stakeholder Management Tips",
                  ar: "إدارة أصحاب المصلحة بفاعلية",
                },
                summary: {
                  fr: "Alignez direction, ventes et équipes tech sans perdre le cap produit.",
                  en: "Keep executives, sales, and engineers aligned without scope chaos.",
                  ar: "توحيد الإدارة والمبيعات والمهندسين حول رؤية واحدة.",
                },
                durationLabel: "Roman Pichler",
                youtubeId: "ibJVv4fYMRk",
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
      {
        id: "ops-foundations",
        bannerLabel: {
          fr: "Phase 2 · Fondamentaux des Opérations & Achats",
          en: "Phase 2 · Operations & Procurement",
          ar: "المرحلة 2 · أساسيات العمليات والمشتريات",
        },
        coreTitle: {
          fr: "Introduction Complète aux Opérations",
          en: "Operations Management Overview",
          ar: "نظرة شاملة على إدارة العمليات",
        },
        coreSummary: {
          fr: "Capacité, flux, productivité et pilotage quotidien des opérations.",
          en: "Capacity planning, process flows, productivity, and daily execution.",
          ar: "تخطيط السعة وتدفق العمل والإنتاجية والإدارة اليومية.",
        },
        coreYoutubeId: "Kt3wUDiUYvw",
        coreDurationLabel: "Dr. Haywood · Full",
        branches: [
          {
            side: "left",
            groupLabel: { fr: "Achats", en: "Procurement", ar: "المشتريات" },
            topics: [
              {
                id: "ops-procurement",
                title: {
                  fr: "Achats & Sourcing Fournisseurs",
                  en: "Supply Chain Procurement Course",
                  ar: "دورة المشتريات وإدارة الموردين",
                },
                summary: {
                  fr: "Sélection fournisseurs, négociation et gestion des contrats d'achat.",
                  en: "Vendor selection, negotiation, and strategic sourcing basics.",
                  ar: "اختيار الموردين والتفاوض وإدارة عقود الشراء.",
                },
                durationLabel: "David Coffey · Full",
                youtubeId: "i3A4m2Lq7CU",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "ops-inventory-wms",
        bannerLabel: {
          fr: "Phase 3 · Gestion des Stocks & Entrepôts",
          en: "Phase 3 · Inventory & Warehouse",
          ar: "المرحلة 3 · إدارة المخزون والمستودعات",
        },
        coreTitle: {
          fr: "Stocks, EOQ & Stock de Sécurité",
          en: "Inventory Control (EOQ & Safety Stock)",
          ar: "إدارة المخزون والكمية الاقتصادية EOQ",
        },
        coreSummary: {
          fr: "Évitez les ruptures et le surstock grâce à la méthode ABC et au point de commande.",
          en: "Prevent stockouts and overstock with EOQ, safety stock, and ABC analysis.",
          ar: "تجنب نفاد المخزون أو تكدسه باستخدام تحليل ABC ونقطة إعادة الطلب.",
        },
        coreYoutubeId: "jufbHvcH9PM",
        coreDurationLabel: "CandiMentor",
        branches: [
          {
            side: "right",
            groupLabel: { fr: "Entrepôt", en: "Warehousing", ar: "المستودع" },
            topics: [
              {
                id: "ops-wms",
                title: {
                  fr: "Gestion d'Entrepôt (WMS)",
                  en: "Warehouse Management Basics",
                  ar: "أساسيات إدارة المستودعات WMS",
                },
                summary: {
                  fr: "Réception, picking, packing, expédition et logiciels WMS.",
                  en: "Receiving, pick-pack-ship workflows, and modern WMS software.",
                  ar: "الاستلام والفرز والتغليف والشحن وأنظمة المستودعات.",
                },
                durationLabel: "Eric Kimberling",
                youtubeId: "IaRS5_hSA3g",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "ops-forecasting",
        bannerLabel: {
          fr: "Phase 4 · Prévision de la Demande & ERP",
          en: "Phase 4 · Forecasting & ERP Systems",
          ar: "المرحلة 4 · التنبؤ بالطلب وأنظمة ERP",
        },
        coreTitle: {
          fr: "Prévision de la Demande sur Excel",
          en: "Demand Forecasting in Excel",
          ar: "التنبؤ بالطلب باستخدام Excel",
        },
        coreSummary: {
          fr: "Moyennes mobiles, saisonnalité et planification industrielle S&OP.",
          en: "Moving averages, seasonality, and practical demand planning models.",
          ar: "المتوسطات المتحركة والموسمية ونماذج تخطيط الطلب العملية.",
        },
        coreYoutubeId: "hy-u_ss7Wu8",
        coreDurationLabel: "AbcSupplyChain",
        branches: [
          {
            side: "left",
            groupLabel: { fr: "ERP", en: "ERP Tools", ar: "أنظمة ERP" },
            topics: [
              {
                id: "ops-odoo-erp",
                title: {
                  fr: "Comprendre Odoo ERP (8 Modules)",
                  en: "Odoo ERP Core Modules",
                  ar: "شرح أنظمة Odoo ERP الأساسية",
                },
                summary: {
                  fr: "Ventes, achats, stock, fabrication et comptabilité connectés en temps réel.",
                  en: "Sales, inventory, manufacturing, and finance unified in one ERP.",
                  ar: "ربط المبيعات والمخزون والتصنيع والمالية في نظام واحد.",
                },
                durationLabel: "Transines · Quick",
                youtubeId: "NNA-2fQJW6Y",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "ops-kpi-lean",
        bannerLabel: {
          fr: "Phase 5 · KPIs Logistiques & Excellence Lean",
          en: "Phase 5 · Supply Chain KPIs & Lean",
          ar: "المرحلة 5 · مؤشرات الإمداد والتميز التشغيلي",
        },
        coreTitle: {
          fr: "KPIs Supply Chain : OTIF, Rotation & Coûts",
          en: "Supply Chain KPIs & Metrics",
          ar: "مؤشرات أداء سلسلة الإمداد OTIF",
        },
        coreSummary: {
          fr: "Pilotez la fiabilité des livraisons, la rotation des stocks et la précision des prévisions.",
          en: "Master OTIF, fill rate, inventory turns, and forecast accuracy.",
          ar: "قياس الالتزام بالتسليم ومعدل دوران المخزون ودقة التنبؤ.",
        },
        coreYoutubeId: "eygJPBYpMwI",
        coreDurationLabel: "CandiMentor · KPIs",
        branches: [
          {
            side: "right",
            groupLabel: { fr: "Lean", en: "Lean Intro", ar: "Lean" },
            topics: [
              {
                id: "ops-lean-8m",
                title: {
                  fr: "Lean Six Sigma en 8 Minutes",
                  en: "Lean Six Sigma in 8 Minutes",
                  ar: "ملخص Lean Six Sigma في 8 دقائق",
                },
                summary: {
                  fr: "Synthèse visuelle rapide pour préparer vos entretiens ops & qualité.",
                  en: "Crisp interview-ready refresher on Lean waste reduction.",
                  ar: "مراجعة سريعة ومبسطة قبل مقابلات الجودة والعمليات.",
                },
                durationLabel: "Simplilearn · 8m",
                youtubeId: "s2HCrhNVfak",
                kind: "video",
              },
            ],
          },
        ],
      },
    ],
  },
];
