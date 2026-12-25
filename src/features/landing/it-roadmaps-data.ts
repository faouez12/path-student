export type RoadmapTopicNode = {
  id: string;
  title: { fr: string; en: string; ar: string };
  summary: { fr: string; en: string; ar: string };
  durationLabel: string;
  youtubeId: string;
  kind: "video" | "ai_check" | "mentor_project";
};

export type RoadmapBranchGroup = {
  side: "left" | "right";
  groupLabel?: { fr: string; en: string; ar: string };
  topics: RoadmapTopicNode[];
};

export type RoadmapSpineNode = {
  id: string;
  bannerLabel?: { fr: string; en: string; ar: string };
  coreTitle: { fr: string; en: string; ar: string };
  coreSummary: { fr: string; en: string; ar: string };
  coreYoutubeId: string;
  coreDurationLabel: string;
  branches: RoadmapBranchGroup[];
};

export type RoadmapDirectoryCategory =
  | "beginners"
  | "web"
  | "backend"
  | "data"
  | "security"
  | "skills"
  | "management"
  | "economics";

export type RoadmapCatalogEntry = {
  slug: string;
  kind: "role" | "skill";
  category: RoadmapDirectoryCategory;
  isFeatured?: boolean;
  title: { fr: string; en: string; ar: string };
  subtitle: { fr: string; en: string; ar: string };
  featuredYoutubeId: string;
  featuredCourseLabel: { fr: string; en: string; ar: string };
  relatedSlugs: string[];
  stages: RoadmapSpineNode[];
};

/**
 * Curated IT Roadmaps modeled after roadmap.sh/roadmaps with an A-to-Z progression.
 * Strict invariant verified by unit tests: every clickable core node & branch topic button
 * owns a globally unique freeCodeCamp YouTube video ID (zero duplicate videos across buttons).
 */
export const IT_ROADMAP_CATALOG: RoadmapCatalogEntry[] = [
  // =========================================================================
  // 1. FRONTEND DEVELOPER (5 stages, 13 unique clickable buttons)
  // =========================================================================
  {
    slug: "frontend-developer",
    kind: "role",
    category: "web",
    isFeatured: true,
    title: { fr: "Frontend Developer", en: "Frontend Developer", ar: "مطور واجهات أمامية Frontend" },
    subtitle: {
      fr: "Parcours complet de A à Z : HTML, CSS, Tailwind, Accessibilité, JavaScript DOM, TypeScript, React et Redux.",
      en: "Complete A-to-Z guide: HTML, CSS, Tailwind, Accessibility, JS DOM, TypeScript, React & Redux.",
      ar: "دليل شامل من الألف إلى الياء: HTML و CSS و Tailwind وإمكانية الوصول و JavaScript و React.",
    },
    featuredYoutubeId: "pQN-pnXPaVg",
    featuredCourseLabel: {
      fr: "HTML & Création Web Complète (freeCodeCamp)",
      en: "HTML Full Course — Build a Website (freeCodeCamp)",
      ar: "دورة بناء المواقع الكاملة HTML (freeCodeCamp)",
    },
    relatedSlugs: ["fullstack-js-developer", "backend-developer", "qa-engineer", "html-css-foundation"],
    stages: [
      {
        id: "fe-html-foundation",
        coreTitle: { fr: "1. HTML5 & Structure", en: "1. HTML5 Foundations", ar: "1. أساسيات HTML5" },
        coreSummary: {
          fr: "Balises sémantiques, formulaires, tableaux et structure propre d'une page web.",
          en: "Master semantic HTML tags, document hierarchy, forms, and clean page structure.",
          ar: "إتقان الوسوم الدلالية، النماذج، وهيكل الصفحة الصحيح.",
        },
        coreYoutubeId: "pQN-pnXPaVg",
        coreDurationLabel: "freeCodeCamp · HTML Full Website Course",
        branches: [
          {
            side: "left",
            topics: [
              {
                id: "fe-html-tutorial",
                title: { fr: "Balises, Formulaires & SEO", en: "Semantic Tags & Forms", ar: "الوسوم والنماذج الدلالية" },
                summary: {
                  fr: "Apprenez chaque balise HTML essentielle et la validation native des formulaires.",
                  en: "Learn core HTML5 semantic elements, metadata, and native input attributes.",
                  ar: "تعلم عناصر HTML الدلالية والبيانات الوصفية والنماذج.",
                },
                durationLabel: "freeCodeCamp · Learn HTML",
                youtubeId: "kUMe1FH4CHE",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            topics: [
              {
                id: "fe-html-portfolio",
                title: { fr: "Projet Portfolio HTML/CSS", en: "Build a Portfolio Project", ar: "بناء مشروع بورتفوليو عملي" },
                summary: {
                  fr: "Mettez en pratique HTML & CSS sur un vrai site portfolio complet.",
                  en: "Build and structure a complete developer portfolio from scratch.",
                  ar: "بناء وتصميم موقع بورتفوليو متكامل من الصفر.",
                },
                durationLabel: "freeCodeCamp · Portfolio Walkthrough",
                youtubeId: "eiCt7WkkUOI",
                kind: "mentor_project",
              },
            ],
          },
        ],
      },
      {
        id: "fe-css-styling",
        coreTitle: { fr: "2. CSS Moderne & Mise en Page", en: "2. Modern CSS & Layouts", ar: "2. CSS الحديثة والتنسيق" },
        coreSummary: {
          fr: "Box model, Flexbox, CSS Grid, variables CSS et responsive design.",
          en: "Box model, Flexbox, CSS Grid, animations, and responsive design rules.",
          ar: "نموذج الصندوق، Flexbox، CSS Grid، والتجاوب مع الشاشات.",
        },
        coreYoutubeId: "OXGznpKZ_sA",
        coreDurationLabel: "freeCodeCamp · CSS Complete Course",
        branches: [
          {
            side: "left",
            groupLabel: { fr: "Architecture Styles", en: "Styling Systems", ar: "أنظمة التصميم" },
            topics: [
              {
                id: "fe-css-zero-hero",
                title: { fr: "CSS Flexbox & Grid avancé", en: "CSS Grid & Flexbox Deep Dive", ar: "Flexbox و CSS Grid المتقدم" },
                summary: {
                  fr: "Maîtrisez la mise en page multi-colonnes sans débordement mobile.",
                  en: "Deep-dive into responsive grids, alignment, and custom properties.",
                  ar: "تعمق في الشبكات المتجاوبة والمتغيرات في CSS.",
                },
                durationLabel: "freeCodeCamp · CSS Zero to Hero",
                youtubeId: "1Rs2ND1ryYc",
                kind: "video",
              },
              {
                id: "fe-tailwind",
                title: { fr: "Tailwind CSS Utilitaire", en: "Tailwind CSS Utility Systems", ar: "نظام Tailwind CSS" },
                summary: {
                  fr: "Construisez des interfaces rapides et cohérentes avec Tailwind.",
                  en: "Build clean, responsive utility-first layouts rapidly with Tailwind.",
                  ar: "بناء واجهات عصرية سريعة عبر Tailwind CSS.",
                },
                durationLabel: "freeCodeCamp · Tailwind Course",
                youtubeId: "5HtRcMSO1Ro",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            topics: [
              {
                id: "fe-a11y",
                title: { fr: "Accessibilité Web (a11y & ARIA)", en: "Web Accessibility (a11y)", ar: "إمكانية الوصول Web Accessibility" },
                summary: {
                  fr: "Contraste 4.5:1, navigation clavier, lecteurs d'écran et attributs ARIA.",
                  en: "Contrast ratios, keyboard focus navigation, screen readers, and ARIA.",
                  ar: "تباين الألوان، التنقل بلوحة المفاتيح، ومعايير الوصول.",
                },
                durationLabel: "freeCodeCamp · a11y Tutorial",
                youtubeId: "e2nkq3h1P68",
                kind: "ai_check",
              },
            ],
          },
        ],
      },
      {
        id: "fe-javascript-dom",
        coreTitle: { fr: "3. JavaScript & Logique", en: "3. JavaScript Core", ar: "3. جافاسكريبت والمنطق" },
        coreSummary: {
          fr: "Variables, fonctions, tableaux, ES6+, promesses et appels API.",
          en: "Variables, arrays, closures, ES6+ features, promises, and API calls.",
          ar: "المتغيرات، الدوال، المصفوفات، والبرمجة غير المتزامنة.",
        },
        coreYoutubeId: "PkZNo7MFNFg",
        coreDurationLabel: "freeCodeCamp · JavaScript Course",
        branches: [
          {
            side: "left",
            topics: [
              {
                id: "fe-js-dom",
                title: { fr: "Manipulation DOM & Événements", en: "DOM Manipulation & Events", ar: "التحكم في DOM والأحداث" },
                summary: {
                  fr: "Sélectionnez et animez les éléments de la page en JavaScript pur.",
                  en: "Select, traverse, and update live browser elements cleanly.",
                  ar: "تعديل عناصر الصفحة والتفاعل مع المستخدم برمجياً.",
                },
                durationLabel: "freeCodeCamp · JS DOM Course",
                youtubeId: "5fb2aPlgoys",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            topics: [
              {
                id: "fe-js-code-editor",
                title: { fr: "Mini-App : Éditeur JS", en: "Project: Live Code Editor", ar: "مشروع عملي: محرر أكواد" },
                summary: {
                  fr: "Assemblez HTML, CSS et JavaScript pour créer un outil interactif.",
                  en: "Combine DOM APIs and live events to ship an interactive editor.",
                  ar: "الجمع بين HTML و CSS و JS لبناء محرر تفاعلي.",
                },
                durationLabel: "freeCodeCamp · JS Project",
                youtubeId: "Vs4hQsDpxww",
                kind: "mentor_project",
              },
            ],
          },
        ],
      },
      {
        id: "fe-react-ecosystem",
        bannerLabel: { fr: "Frameworks & Typage", en: "React & TypeScript Stack", ar: "أطر العمل الحديثة" },
        coreTitle: { fr: "4. React & Composants", en: "4. React Fundamentals", ar: "4. أساسيات React" },
        coreSummary: {
          fr: "Composants réutilisables, props, state, hooks et cycle de rendu.",
          en: "Reusable components, props, hooks, state management, and UI patterns.",
          ar: "بناء المكونات وإدارة الحالة والخطافات Hooks.",
        },
        coreYoutubeId: "SqcY0GlETPk",
        coreDurationLabel: "freeCodeCamp · React Tutorial",
        branches: [
          {
            side: "left",
            groupLabel: { fr: "React & État", en: "React & State", ar: "إدارة الحالة" },
            topics: [
              {
                id: "fe-react-tailwind",
                title: { fr: "React + Tailwind moderne", en: "React w/ Tailwind CSS", ar: "React مع Tailwind CSS" },
                summary: {
                  fr: "Créez des interfaces modernes modulaires avec React et Tailwind.",
                  en: "Build modern component interfaces combining React hooks and Tailwind.",
                  ar: "بناء واجهات React عصرية باستخدام Tailwind.",
                },
                durationLabel: "freeCodeCamp · React + Tailwind",
                youtubeId: "IJ85kCdqWao",
                kind: "video",
              },
              {
                id: "fe-redux-toolkit",
                title: { fr: "Redux Toolkit (État global)", en: "Redux Toolkit State Management", ar: "إدارة الحالة عبر Redux" },
                summary: {
                  fr: "Gérez des états complexes sur de grandes applications.",
                  en: "Scale predictable global application state with Redux Toolkit.",
                  ar: "إدارة الحالة العامة للتطبيقات الكبيرة عبر Redux Toolkit.",
                },
                durationLabel: "freeCodeCamp · Redux Toolkit",
                youtubeId: "bbkBuqC1rU4",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            topics: [
              {
                id: "fe-ts-react",
                title: { fr: "TypeScript avec React", en: "TypeScript in React Apps", ar: "TypeScript داخل React" },
                summary: {
                  fr: "Typez useState, props et événements pour éliminer les bugs.",
                  en: "Type hooks, JSX children, props, and API responses reliably.",
                  ar: "تحديد أنواع البيانات للخصائص والحالة لتفادي الأخطاء.",
                },
                durationLabel: "freeCodeCamp · TypeScript in React",
                youtubeId: "aJP1AbZSqz8",
                kind: "ai_check",
              },
            ],
          },
        ],
      },
      {
        id: "fe-nextjs-prod",
        coreTitle: { fr: "5. Next.js & Mise en Ligne", en: "5. Next.js & Production", ar: "5. Next.js والنشر" },
        coreSummary: {
          fr: "App Router, Server Components, appels météo/API et déploiement.",
          en: "Next.js App Router, Tailwind integration, API data fetching, and deploy.",
          ar: "تطوير تطبيقات Next.js وربط الواجهات البرمجية والنشر.",
        },
        coreYoutubeId: "KkC_wYM_Co4",
        coreDurationLabel: "freeCodeCamp · Next.js Project",
        branches: [
          {
            side: "right",
            topics: [
              {
                id: "fe-react-ts-full",
                title: { fr: "Projet complet React + TS", en: "Full React + TypeScript Build", ar: "تطبيق متكامل React + TS" },
                summary: {
                  fr: "Assemblez hooks avancés et TypeScript dans un livrable portfolio.",
                  en: "Ship an end-to-end typed frontend portfolio application.",
                  ar: "بناء تطبيق واجهة متكامل جاهز للتقييم المهني.",
                },
                durationLabel: "freeCodeCamp · React & TS Build",
                youtubeId: "FJDVqUmoqRI",
                kind: "mentor_project",
              },
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 2. BACKEND DEVELOPER (4 stages, 10 unique clickable buttons)
  // =========================================================================
  {
    slug: "backend-developer",
    kind: "role",
    category: "backend",
    isFeatured: true,
    title: { fr: "Backend Developer", en: "Backend Developer", ar: "مطور الأنظمة الخلفية Backend" },
    subtitle: {
      fr: "Node.js, Express, APIs REST sécurisées, PostgreSQL, MongoDB, Docker et architecture scalable.",
      en: "Node.js, Express, REST APIs, PostgreSQL, MongoDB, Docker & Production Systems.",
      ar: "تطوير الخادم باستخدام Node.js و Express وقواعد بيانات PostgreSQL و MongoDB و Docker.",
    },
    featuredYoutubeId: "Oe421EPjeBE",
    featuredCourseLabel: {
      fr: "Node.js & Express complet (freeCodeCamp)",
      en: "Node.js and Express.js Full Course (freeCodeCamp)",
      ar: "دورة Node.js و Express الكاملة",
    },
    relatedSlugs: ["fullstack-js-developer", "devops-engineer", "postgresql-mastery", "git-terminal-workflow"],
    stages: [
      {
        id: "be-node-core",
        coreTitle: { fr: "1. Node.js Fondamentaux", en: "1. Node.js Runtime", ar: "1. أساسيات Node.js" },
        coreSummary: {
          fr: "Système de fichiers, streams, événements, npm et serveur HTTP.",
          en: "Event loop, modules, file streams, HTTP server, and package scripts.",
          ar: "فهم حلقة الأحداث والملفات وبناء الخادم.",
        },
        coreYoutubeId: "RLtyhwFtXQA",
        coreDurationLabel: "freeCodeCamp · Learn Node.js",
        branches: [
          {
            side: "left",
            topics: [
              {
                id: "be-express-course",
                title: { fr: "Express.js & Routes CRUD", en: "Express.js & REST Routing", ar: "بناء المسارات في Express.js" },
                summary: {
                  fr: "Middlewares, contrôleurs, validation et gestion centralisée d'erreurs.",
                  en: "Middlewares, routing controllers, status codes, and error handlers.",
                  ar: "إدارة المسارات والوسائط ومعالجة الأخطاء.",
                },
                durationLabel: "freeCodeCamp · Express.js Course",
                youtubeId: "G8uL0lFFoN0",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            topics: [
              {
                id: "be-apis-backend",
                title: { fr: "Conception APIs & Microservices", en: "Backend APIs Architecture", ar: "هندسة واجهات البرمجة APIs" },
                summary: {
                  fr: "Structurer des endpoints REST propres et testables.",
                  en: "Design clean RESTful contracts, auth headers, and API endpoints.",
                  ar: "تصميم واجهات برمجة آمنة وقابلة للاختبار.",
                },
                durationLabel: "freeCodeCamp · Backend APIs",
                youtubeId: "hHLmb3OD7Mo",
                kind: "ai_check",
              },
            ],
          },
        ],
      },
      {
        id: "be-databases",
        bannerLabel: { fr: "Bases de Données", en: "Relational & NoSQL", ar: "قواعد البيانات" },
        coreTitle: { fr: "2. PostgreSQL Complet", en: "2. PostgreSQL Mastery", ar: "2. قواعد بيانات PostgreSQL" },
        coreSummary: {
          fr: "Tables relationnelles, clés étrangères, jointures, index et requêtes fiables.",
          en: "Tables, foreign keys, joins, constraints, indexes, and tuning.",
          ar: "تصميم الجداول والربط والفهرسة واستعلامات الأداء.",
        },
        coreYoutubeId: "qw--VYLpxG4",
        coreDurationLabel: "freeCodeCamp · Learn PostgreSQL",
        branches: [
          {
            side: "left",
            topics: [
              {
                id: "be-pg-beginner",
                title: { fr: "Modélisation SQL & Schémas", en: "SQL Schemas & Joins", ar: "نمذجة البيانات والعلاقات" },
                summary: {
                  fr: "Normalisation, jointures multi-tables et agrégations métier.",
                  en: "Normalize schemas and query multi-table relationships cleanly.",
                  ar: "تصميم الجداول واستخراج البيانات من عدة جداول.",
                },
                durationLabel: "freeCodeCamp · PostgreSQL Intro",
                youtubeId: "SpfIwlAYaKk",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            topics: [
              {
                id: "be-mongodb",
                title: { fr: "MongoDB & Mongoose NoSQL", en: "MongoDB & Mongoose", ar: "قواعد بيانات MongoDB" },
                summary: {
                  fr: "Quand utiliser un document NoSQL face au relationnel SQL.",
                  en: "Document modeling, CRUD indexes, and Node/Express integration.",
                  ar: "متى نستخدم قواعد NoSQL وكيفية ربطها مع Express.",
                },
                durationLabel: "freeCodeCamp · MongoDB Course",
                youtubeId: "4yqu8YF29cU",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "be-containers",
        coreTitle: { fr: "3. Docker & Node.js", en: "3. Dockerized Backend", ar: "3. حاويات Docker للخادم" },
        coreSummary: {
          fr: "Conteneuriser API, Redis et PostgreSQL avec Docker Compose.",
          en: "Containerize Node/Express services, Redis, and Postgres cleanly.",
          ar: "تشغيل الخادم وقواعد البيانات داخل حاويات Docker.",
        },
        coreYoutubeId: "9zUHg7xjIqQ",
        coreDurationLabel: "freeCodeCamp · Docker w/ Node.js",
        branches: [
          {
            side: "right",
            topics: [
              {
                id: "be-node-express-full",
                title: { fr: "Projet API Production Node", en: "Production Node/Express API", ar: "مشروع خادم Node متكامل" },
                summary: {
                  fr: "Livrez une API complète avec authentification et tests.",
                  en: "Deliver a full backend service with auth and database storage.",
                  ar: "تسليم واجهة خادم متكاملة مع قاعدة بيانات.",
                },
                durationLabel: "freeCodeCamp · Node & Express Full",
                youtubeId: "Oe421EPjeBE",
                kind: "mentor_project",
              },
            ],
          },
        ],
      },
      {
        id: "be-system-design",
        coreTitle: { fr: "4. System Design & Scalabilité", en: "4. System Design & Scale", ar: "4. تصميم الأنظمة والتوسع" },
        coreSummary: {
          fr: "Cache Redis, Load Balancing, CDN, files d'attente et tolérance aux pannes.",
          en: "Caching layers, load balancers, CDNs, queues, and production reliability.",
          ar: "التخزين المؤقت Redis وتوزيع الأحمال وموثوقية الأنظمة.",
        },
        coreYoutubeId: "C842vFY5kRo",
        coreDurationLabel: "freeCodeCamp · Production Infra",
        branches: [
          {
            side: "left",
            topics: [
              {
                id: "be-sd-interviews",
                title: { fr: "Concepts d'Entretien System Design", en: "Architecture & Interview Prep", ar: "أسئلة تصميم الأنظمة" },
                summary: {
                  fr: "Justifier vos choix d'architecture devant un recruteur senior.",
                  en: "Defend scalability and database trade-offs in senior interviews.",
                  ar: "تبرير خيارات البنية التقنية في المقابلات المهنية.",
                },
                durationLabel: "freeCodeCamp · System Design Prep",
                youtubeId: "F2FmTdLtb_4",
                kind: "ai_check",
              },
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 3. FULL STACK JS DEVELOPER (4 stages, 9 unique clickable buttons)
  // =========================================================================
  {
    slug: "fullstack-js-developer",
    kind: "role",
    category: "web",
    isFeatured: true,
    title: { fr: "Full Stack JS Developer", en: "Full Stack JS Developer", ar: "مطور ويب متكامل Full Stack" },
    subtitle: {
      fr: "De l'UI React/Next.js jusqu'aux APIs, authentification et déploiement complet.",
      en: "End-to-end roadmap combining modern React, Next.js, TypeScript, MERN & deployment.",
      ar: "مسار متكامل يربط React و Next.js و TypeScript وقواعد البيانات والنشر.",
    },
    featuredYoutubeId: "nu_pCVPKzTk",
    featuredCourseLabel: {
      fr: "Full Stack Web Development (freeCodeCamp)",
      en: "Full Stack Web Development for Beginners (freeCodeCamp)",
      ar: "دورة تطوير الويب المتكامل (freeCodeCamp)",
    },
    relatedSlugs: ["frontend-developer", "backend-developer", "postgresql-mastery"],
    stages: [
      {
        id: "fs-intro",
        coreTitle: { fr: "1. Bases Full Stack", en: "1. Full Stack Foundations", ar: "1. أساسيات الويب المتكامل" },
        coreSummary: {
          fr: "Connecter frontends, endpoints REST, bases de données et stockage.",
          en: "Connect frontend state, HTTP endpoints, and database persistence.",
          ar: "ربط الواجهة الأمامية بالخادم وقواعد البيانات.",
        },
        coreYoutubeId: "nu_pCVPKzTk",
        coreDurationLabel: "freeCodeCamp · Full Stack Beginners",
        branches: [
          {
            side: "left",
            topics: [
              {
                id: "fs-react-redux",
                title: { fr: "React 18 & Redux Toolkit", en: "React 18 + Redux State", ar: "React 18 وإدارة الحالة" },
                summary: {
                  fr: "Structurer des écrans riches connectés à vos APIs.",
                  en: "Connect complex client workflows to async server endpoints.",
                  ar: "بناء واجهات متقدمة متصلة بواجهات الخادم.",
                },
                durationLabel: "freeCodeCamp · React 18 Redux",
                youtubeId: "2-crBg6wpp0",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            topics: [
              {
                id: "fs-git-2026",
                title: { fr: "Git & GitHub Collaboration", en: "Git & GitHub Teams [2026]", ar: "العمل الجماعي via Git" },
                summary: {
                  fr: "Branches, revues de code et fusion continue.",
                  en: "Manage feature branches, code reviews, and team releases.",
                  ar: "إدارة الفروع ومراجعة الكود في الفرق.",
                },
                durationLabel: "freeCodeCamp · Git 2026 Crash Course",
                youtubeId: "mAFoROnOfHs",
                kind: "ai_check",
              },
            ],
          },
        ],
      },
      {
        id: "fs-nextjs",
        bannerLabel: { fr: "Stack Next.js Moderne", en: "Modern Next.js Stack", ar: "منظومة Next.js الحديثة" },
        coreTitle: { fr: "2. Next.js Framework & APIs", en: "2. Next.js Full Stack App", ar: "2. إطار Next.js المتكامل" },
        coreSummary: {
          fr: "Server Components, routes API, cache et déploiement rapide.",
          en: "App Router rendering, server mutations, and production builds.",
          ar: "تطوير التطبيقات الكاملة باستخدام App Router والنشر.",
        },
        coreYoutubeId: "KjY94sAKLlw",
        coreDurationLabel: "freeCodeCamp · Next.js Framework",
        branches: [
          {
            side: "left",
            topics: [
              {
                id: "fs-next-appwrite",
                title: { fr: "Next.js Auth & Stockage", en: "Next.js Auth & Storage", ar: "المصادقة والتخزين في Next.js" },
                summary: {
                  fr: "Sessions utilisateur, permissions et upload de fichiers.",
                  en: "Implement sessions, user permissions, and file uploads.",
                  ar: "إدارة الجلسات والصلاحيات ورفع الملفات.",
                },
                durationLabel: "freeCodeCamp · Next.js Full Stack",
                youtubeId: "ETV17M4SauU",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            topics: [
              {
                id: "fs-t3-stack",
                title: { fr: "T3 Stack (Next + TS + Tailwind)", en: "T3 Stack Architecture", ar: "بنية T3 المتكاملة" },
                summary: {
                  fr: "Sécurité typée de bout en bout entre base et interface.",
                  en: "End-to-end TypeScript safety from DB schema to UI components.",
                  ar: "تحقق كامل للأنواع من قاعدة البيانات حتى الواجهة.",
                },
                durationLabel: "freeCodeCamp · T3 Stack Course",
                youtubeId: "TV6tFPfz0go",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "fs-mern-deploy",
        coreTitle: { fr: "3. Architecture MERN & Cloud", en: "3. MERN Architecture", ar: "3. معمارية MERN المتكاملة" },
        coreSummary: {
          fr: "Construire et déployer une plateforme complète multi-utilisateurs.",
          en: "Build and deploy full multi-user web platforms end to end.",
          ar: "بناء ونشر تطبيق ويب متكامل متعدد المستخدمين.",
        },
        coreYoutubeId: "7CqJlxBYj-M",
        coreDurationLabel: "freeCodeCamp · MERN Tutorial",
        branches: [
          {
            side: "right",
            topics: [
              {
                id: "fs-deploy-2025",
                title: { fr: "Déploiement Production [Mentor]", en: "Production Deploy Project", ar: "مشروع النشر النهائي [موثّق]" },
                summary: {
                  fr: "Variables d'environnement, Docker/CI et validation par mentor.",
                  en: "Ship live with env hygiene and submit for mentor verification.",
                  ar: "نشر المشروع وتوثيقه عبر مراجعة مرشد مهني.",
                },
                durationLabel: "freeCodeCamp · MERN w/ Deployment",
                youtubeId: "F9gB5b4jgOI",
                kind: "mentor_project",
              },
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 4. DATA & BI ANALYST (3 stages, 7 unique clickable buttons)
  // =========================================================================
  {
    slug: "data-bi-analyst",
    kind: "role",
    category: "data",
    isFeatured: true,
    title: { fr: "Data & BI Analyst", en: "Data & BI Analyst", ar: "محلل بيانات وذكاء الأعمال" },
    subtitle: {
      fr: "SQL, Python Pandas, NumPy, nettoyage de données, tests A/B et tableaux Power BI.",
      en: "SQL querying, Python Pandas, NumPy, EDA, A/B testing & Power BI dashboards.",
      ar: "إتقان SQL وبايثون و Pandas وتحليل البيانات ولوحات Power BI.",
    },
    featuredYoutubeId: "PSNXoAs2FtQ",
    featuredCourseLabel: {
      fr: "Data Analyst Bootcamp (SQL, Power BI, Python)",
      en: "Data Analyst Bootcamp (SQL, Tableau, Power BI, Python)",
      ar: "معسكر تحليل البيانات الشامل (SQL و Power BI و Python)",
    },
    relatedSlugs: ["ai-engineer", "postgresql-mastery", "backend-developer"],
    stages: [
      {
        id: "da-sql",
        coreTitle: { fr: "1. SQL Base de Données", en: "1. SQL Foundations", ar: "1. قواعد بيانات SQL" },
        coreSummary: {
          fr: "SELECT, JOIN, GROUP BY, sous-requêtes et schémas analytiques.",
          en: "SELECT, joins, aggregations, schemas, and core SQL analytics.",
          ar: "استعلامات SQL والربط والتجميع واستخراج البيانات.",
        },
        coreYoutubeId: "HXV3zeQKqGY",
        coreDurationLabel: "freeCodeCamp · SQL Database Course",
        branches: [
          {
            side: "left",
            topics: [
              {
                id: "da-sql-analytics",
                title: { fr: "SQL Analytique & KPIs", en: "Intuitive SQL Analytics", ar: "تحليل المؤشرات بـ SQL" },
                summary: {
                  fr: "Calculer cohortes, rétention et éviter les doublons de jointures.",
                  en: "Compute retention metrics cleanly across analytical datasets.",
                  ar: "حساب مؤشرات الأداء دون أخطاء التكرار.",
                },
                durationLabel: "freeCodeCamp · Intuitive SQL",
                youtubeId: "H7o5pZ6rW14",
                kind: "ai_check",
              },
            ],
          },
          {
            side: "right",
            topics: [
              {
                id: "da-bootcamp-bi",
                title: { fr: "Power BI, Tableau & Excel", en: "Power BI & BI Bootcamp", ar: "Power BI ولوحات القرار" },
                summary: {
                  fr: "Transformer les requêtes SQL en tableaux de bord décisionnels.",
                  en: "Turn analytical queries into executive Power BI dashboards.",
                  ar: "تحويل البيانات إلى لوحات قرار تفاعلية.",
                },
                durationLabel: "freeCodeCamp · Data Analyst Bootcamp",
                youtubeId: "PSNXoAs2FtQ",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "da-python-pandas",
        bannerLabel: { fr: "Python Analytique", en: "Python Data Stack", ar: "بايثون لتحليل البيانات" },
        coreTitle: { fr: "2. Python, Pandas & NumPy", en: "2. Python & Pandas", ar: "2. بايثون و Pandas" },
        coreSummary: {
          fr: "Nettoyage CSV/Excel, agrégations Pandas et graphiques Matplotlib.",
          en: "Clean datasets with Pandas & NumPy and visualize distributions.",
          ar: "تنظيف ومعالجة البيانات وبناء الرسوم البيانية.",
        },
        coreYoutubeId: "r-uOLxNrNk8",
        coreDurationLabel: "freeCodeCamp · Data Analysis w/ Python",
        branches: [
          {
            side: "left",
            topics: [
              {
                id: "da-ds-full",
                title: { fr: "Python Data Science complet", en: "Python Data Science Core", ar: "أساسيات علوم البيانات ببايثون" },
                summary: {
                  fr: "Maîtrisez scripts Python, Jupyter et pipelines reproductibles.",
                  en: "Master Python notebooks, cleaning workflows, and visualizations.",
                  ar: "إتقان معالجة البيانات وتجهيزها للتقارير.",
                },
                durationLabel: "freeCodeCamp · Data Science Course",
                youtubeId: "LHBE6Q9XlzI",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            topics: [
              {
                id: "da-eda-ab",
                title: { fr: "Projets EDA & Tests A/B", en: "Hands-on EDA & A/B Projects", ar: "مشاريع التحليل واختبارات A/B" },
                summary: {
                  fr: "Validez des hypothèses statistiques sur des cas réels d'entreprise.",
                  en: "Run exploratory analysis and statistical A/B experiments.",
                  ar: "تنفيذ تحليلات استكشافية واختبارات فرضيات حقيقية.",
                },
                durationLabel: "freeCodeCamp · EDA & A/B Testing",
                youtubeId: "FTpmwX94_Yo",
                kind: "mentor_project",
              },
            ],
          },
        ],
      },
      {
        id: "data-pandas",
        bannerLabel: {
          fr: "Phase 3 · Python & Pandas pour la Data",
          en: "Phase 3 · Python & Pandas Analysis",
          ar: "المرحلة 3 · تحليل البيانات بـ Python و Pandas",
        },
        coreTitle: { fr: "Pandas Complet pour l'Analyse", en: "Pandas Data Analysis", ar: "تحليل البيانات باستخدام Pandas" },
        coreSummary: {
          fr: "Nettoyage, agrégations, jointures et séries temporelles sur de vrais jeux de données.",
          en: "Clean, join, group, and analyze real-world tabular datasets in Python.",
          ar: "تنظيف ودمج وتحليل البيانات الواقعية باستخدام Pandas.",
        },
        coreYoutubeId: "EXIgjIBu4EU",
        coreDurationLabel: "Tech With Tim · ~30m",
        branches: [],
      },
      {
        id: "data-stats",
        bannerLabel: {
          fr: "Phase 4 · Statistiques pour la Data Science",
          en: "Phase 4 · Applied Statistics",
          ar: "المرحلة 4 · الإحصاء التطبيقي",
        },
        coreTitle: { fr: "Statistiques Essentielles Data", en: "Statistics for Data Science", ar: "الإحصاء لعلوم البيانات" },
        coreSummary: {
          fr: "Distributions, corrélations, tests d'hypothèses et interprétation fiable.",
          en: "Distributions, hypothesis testing, p-values, and reliable inference.",
          ar: "التوزيعات واختبارات الفرضيات والاستدلال الإحصائي الموثوق.",
        },
        coreYoutubeId: "K9teElePNkk",
        coreDurationLabel: "numiqo · Full Lecture",
        branches: [],
      },
      {
        id: "data-bi-story",
        bannerLabel: {
          fr: "Phase 5 · Power BI & Data Storytelling",
          en: "Phase 5 · Power BI & Storytelling",
          ar: "المرحلة 5 · Power BI وسرد البيانات",
        },
        coreTitle: { fr: "Power BI Complet Débutant", en: "Power BI for Data Analytics", ar: "دورة Power BI الكاملة للتحليل" },
        coreSummary: {
          fr: "Construisez des tableaux de bord interactifs prêts pour la direction.",
          en: "Build interactive executive dashboards from scratch in Power BI.",
          ar: "بناء لوحات مؤشرات تفاعلية احترافية من الصفر في Power BI.",
        },
        coreYoutubeId: "FwjaHCVNBWA",
        coreDurationLabel: "Luke Barousse · Full",
        branches: [
          {
            side: "right",
            topics: [
              {
                id: "data-storytelling",
                title: { fr: "Data Storytelling & Design", en: "Data Storytelling Demo", ar: "فن سرد البيانات وتصميم اللوحات" },
                summary: {
                  fr: "Transformez vos graphiques en décisions business claires.",
                  en: "Turn messy charts into clear narratives executives act on.",
                  ar: "تحويل الرسوم البيانية إلى قصص وقرارات واضحة.",
                },
                durationLabel: "Maven Analytics",
                youtubeId: "OYbPOhK0wPo",
                kind: "video",
              },
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 5. AI & LLM ENGINEER (5 stages, 12 unique clickable buttons)
  // =========================================================================
  {
    slug: "ai-engineer",
    kind: "role",
    category: "data",
    isFeatured: true,
    title: { fr: "AI & LLM Engineer", en: "AI & LLM Engineer", ar: "مهندس الذكاء الاصطناعي والنماذج اللغوية" },
    subtitle: {
      fr: "Machine Learning, création de LLM, Agents IA en Python et sécurité des applications IA.",
      en: "Machine Learning foundations, building LLMs from scratch, AI Agents & AI Security.",
      ar: "تعلم الآلة، فهم وبناء النماذج اللغوية، والوكلاء الأذكياء AI Agents.",
    },
    featuredYoutubeId: "i_LwzRVP7bg",
    featuredCourseLabel: {
      fr: "Machine Learning pour tous (freeCodeCamp)",
      en: "Machine Learning for Everybody (freeCodeCamp)",
      ar: "دورة تعلم الآلة للجميع",
    },
    relatedSlugs: ["data-bi-analyst", "backend-developer", "cyber-security"],
    stages: [
      {
        id: "ai-ml-basics",
        coreTitle: { fr: "1. Machine Learning", en: "1. Machine Learning", ar: "1. أساسيات تعلم الآلة" },
        coreSummary: {
          fr: "Régression, classification, validation et pipelines Scikit-Learn.",
          en: "Supervised/unsupervised learning, evaluation metrics & Scikit-Learn.",
          ar: "نماذج التصنيف والانحدار وتقييم الدقة.",
        },
        coreYoutubeId: "i_LwzRVP7bg",
        coreDurationLabel: "freeCodeCamp · ML for Everybody",
        branches: [
          {
            side: "left",
            topics: [
              {
                id: "ai-sklearn",
                title: { fr: "Scikit-Learn en Python", en: "Python & Scikit-Learn", ar: "تطبيق Scikit-Learn ببايثون" },
                summary: {
                  fr: "Entraîner et évaluer des modèles prédictifs pas à pas.",
                  en: "Train, tune, and benchmark classical ML models cleanly.",
                  ar: "تدريب واختبار نماذج التعلم الآلي عملياً.",
                },
                durationLabel: "freeCodeCamp · ML w/ Scikit-Learn",
                youtubeId: "hDKCxebp88A",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            topics: [
              {
                id: "ai-llm-scratch",
                title: { fr: "Architecture d'un LLM (Transformers)", en: "Build an LLM from Scratch", ar: "فهم وبناء النماذج اللغوية LLM" },
                summary: {
                  fr: "Comprendre tokenisation, attention et inférence en profondeur.",
                  en: "Understand tokenization, attention blocks, and LLM internals.",
                  ar: "فهم آلية عمل النماذج اللغوية الكبيرة من الداخل.",
                },
                durationLabel: "freeCodeCamp · LLM from Scratch",
                youtubeId: "UU1WVnMk4E8",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "ai-agents-stack",
        bannerLabel: { fr: "Systèmes Agentiques", en: "Agentic AI Systems", ar: "بناء الوكلاء الأذكياء" },
        coreTitle: { fr: "2. Agents IA en Python", en: "2. AI Agents Architecture", ar: "2. معمارية AI Agents" },
        coreSummary: {
          fr: "Tool calling, mémoire structurée et workflows autonomes fiables.",
          en: "Tool calling, structured outputs, memory, and multi-step workflows.",
          ar: "استدعاء الأدوات والذاكرة وتنفيذ المهام المركبة.",
        },
        coreYoutubeId: "5tigibIvyFo",
        coreDurationLabel: "freeCodeCamp · AI Agents Course",
        branches: [
          {
            side: "left",
            topics: [
              {
                id: "ai-python-essentials",
                title: { fr: "Python Async pour Agents IA", en: "Python for AI Agents", ar: "أساسيات بايثون للوكلاء" },
                summary: {
                  fr: "Typage Pydantic, appels API résilients et streaming.",
                  en: "Typed schemas, resilient API wrappers, and streaming loops.",
                  ar: "هيكلة المدخلات وبناء حلقات التنفيذ للذكاء الاصطناعي.",
                },
                durationLabel: "freeCodeCamp · Python for Agents",
                youtubeId: "UsfpzxZNsPo",
                kind: "video",
              },
              {
                id: "ai-gemini-agent",
                title: { fr: "Construire un Agent Code (Gemini)", en: "Build a Gemini Coding Agent", ar: "بناء وكيل برمجي بـ Gemini" },
                summary: {
                  fr: "Réalisez un agent capable de lire, éditer et vérifier du code.",
                  en: "Build an end-to-end tool-using coding agent with Gemini.",
                  ar: "تطوير وكيل ذكي يقرأ ويفحص الكود عملياً.",
                },
                durationLabel: "freeCodeCamp · Gemini Agent Build",
                youtubeId: "YtHdaXuOAks",
                kind: "mentor_project",
              },
            ],
          },
          {
            side: "right",
            topics: [
              {
                id: "ai-security",
                title: { fr: "Sécurité des Apps IA (Prompt Safety)", en: "Security in AI Apps", ar: "أمان تطبيقات الذكاء الاصطناعي" },
                summary: {
                  fr: "Protéger vos prompts, valider les outils et limiter les abus.",
                  en: "Defend against prompt injection and enforce tool guardrails.",
                  ar: "حماية التطبيقات من حقن الأوامر وتأمين الأدوات.",
                },
                durationLabel: "freeCodeCamp · AI Security",
                youtubeId: "0xah5jMflcI",
                kind: "ai_check",
              },
            ],
          },
        ],
      },
      {
        id: "ai-numpy-ml",
        bannerLabel: {
          fr: "Phase 3 · NumPy & Réseaux de Neurones",
          en: "Phase 3 · NumPy & Deep Learning",
          ar: "المرحلة 3 · NumPy والشبكات العصبية",
        },
        coreTitle: { fr: "TensorFlow & Réseaux de Neurones", en: "Neural Networks with TensorFlow", ar: "الشبكات العصبية بـ TensorFlow" },
        coreSummary: {
          fr: "Entraînez vos premiers modèles de deep learning et vision par ordinateur.",
          en: "Train and evaluate deep neural networks from scratch in Python.",
          ar: "تدريب وتقييم الشبكات العصبية العميقة عملياً بـ Python.",
        },
        coreYoutubeId: "tPYj3fFJGjk",
        coreDurationLabel: "freeCodeCamp · Full Course",
        branches: [
          {
            side: "left",
            topics: [
              {
                id: "ai-numpy-fast",
                title: { fr: "NumPy Essentiel pour l'IA", en: "NumPy in 5 Minutes", ar: "أساسيات NumPy في 5 دقائق" },
                summary: {
                  fr: "Calcul vectoriel rapide et matrices — le socle de tout framework IA.",
                  en: "Fast vectorized array math powering modern ML frameworks.",
                  ar: "الحساب المصفوفي السريع كأساس لأطر الذكاء الاصطناعي.",
                },
                durationLabel: "Python Programmer · 5m",
                youtubeId: "xECXZ3tyONo",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "ai-transformers",
        bannerLabel: {
          fr: "Phase 4 · Transformers & Attention",
          en: "Phase 4 · Transformers Architecture",
          ar: "المرحلة 4 · معمارية المحولات Transformers",
        },
        coreTitle: { fr: "Comprendre l'Attention (3Blue1Brown)", en: "Attention in Transformers", ar: "فهم آلية الانتباه في المحولات" },
        coreSummary: {
          fr: "Visualisation limpide du mécanisme au cœur de GPT, Gemini et Claude.",
          en: "Crystal-clear visual intuition behind every modern LLM.",
          ar: "شرح بصري واضح للمبدأ الأساسي وراء كل النماذج اللغوية الحديثة.",
        },
        coreYoutubeId: "eMlx5fFNoYc",
        coreDurationLabel: "3Blue1Brown · Visual",
        branches: [],
      },
      {
        id: "ai-rag-evals",
        bannerLabel: {
          fr: "Phase 5 · RAG & Évaluation LLM",
          en: "Phase 5 · RAG & Production Evals",
          ar: "المرحلة 5 · تقنية RAG وتقييم النماذج",
        },
        coreTitle: { fr: "RAG — Retrieval Augmented Generation", en: "RAG Complete Introduction", ar: "مقدمة شاملة لتقنية RAG" },
        coreSummary: {
          fr: "Connectez un LLM à vos documents privés avec des embeddings vectoriels.",
          en: "Ground LLM answers in your own data using vector retrieval.",
          ar: "ربط النماذج اللغوية ببياناتك الخاصة بدقة عبر البحث الدلالي.",
        },
        coreYoutubeId: "63B-3rqRFbQ",
        coreDurationLabel: "Harish Neel · RAG",
        branches: [
          {
            side: "right",
            topics: [
              {
                id: "ai-eval-framework",
                title: { fr: "Évaluer des LLM Fine-Tunés", en: "Evaluate Fine-Tuned LLMs", ar: "تقييم النماذج اللغوية المضبوطة" },
                summary: {
                  fr: "Mesurez précision, hallucinations et latence avant la mise en production.",
                  en: "Benchmark accuracy, hallucinations, and cost with a 3-tier framework.",
                  ar: "قياس الدقة والهلوسة والتكلفة قبل الإطلاق الفعلي.",
                },
                durationLabel: "SH AI Academy",
                youtubeId: "yR6v-Hnp8fc",
                kind: "ai_check",
              },
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 6. DEVOPS & LINUX ENGINEER (5 stages, 10 unique clickable buttons)
  // =========================================================================
  {
    slug: "devops-engineer",
    kind: "role",
    category: "backend",
    title: { fr: "DevOps & Cloud Engineer", en: "DevOps & Linux Engineer", ar: "مهندس DevOps وأنظمة Linux" },
    subtitle: {
      fr: "Terminal Linux, Docker, Kubernetes, CI/CD et fiabilité d'infrastructure.",
      en: "Linux administration, Docker containers, Kubernetes orchestration, and infra reliability.",
      ar: "إدارة خوادم Linux، حاويات Docker، وتنسيق Kubernetes.",
    },
    featuredYoutubeId: "fqMOX6JJhGo",
    featuredCourseLabel: {
      fr: "Docker complet pour débutants (freeCodeCamp)",
      en: "Docker Tutorial for Beginners (freeCodeCamp)",
      ar: "دورة Docker الشاملة للمبتدئين",
    },
    relatedSlugs: ["backend-developer", "cyber-security", "git-terminal-workflow"],
    stages: [
      {
        id: "do-linux",
        coreTitle: { fr: "1. Linux & Serveurs", en: "1. Linux Fundamentals", ar: "1. أساسيات أنظمة Linux" },
        coreSummary: {
          fr: "Permissions, processus systemd, réseau, SSH et automatisation bash.",
          en: "Permissions, systemd services, networking, SSH, and shell scripts.",
          ar: "الصلاحيات والعمليات والشبكة وإدارة الخوادم.",
        },
        coreYoutubeId: "sWbUDq4S6Y8",
        coreDurationLabel: "freeCodeCamp · Linux Full Course",
        branches: [
          {
            side: "left",
            topics: [
              {
                id: "do-linux-labs",
                title: { fr: "Labs Linux Pratiques", en: "Linux Crash Course + Labs", ar: "تمارين Linux العملية" },
                summary: {
                  fr: "Diagnostiquez des pannes serveur et journaux en environnement réel.",
                  en: "Inspect logs, services, and network ports via live CLI labs.",
                  ar: "تشخيص أعطال الخادم وقراءة السجلات عملياً.",
                },
                durationLabel: "freeCodeCamp · Linux Labs",
                youtubeId: "6WatcfENsOU",
                kind: "ai_check",
              },
            ],
          },
          {
            side: "right",
            topics: [
              {
                id: "do-cli-basics",
                title: { fr: "Ligne de Commande Terminal", en: "Command Line Basics", ar: "أساسيات سطر الأوامر CLI" },
                summary: {
                  fr: "Navigation rapide, pipes, grep et scripts du quotidien.",
                  en: "Master shell navigation, pipes, grep, and productivity commands.",
                  ar: "إتقان الأوامر اليومية وأتمتة المهام.",
                },
                durationLabel: "freeCodeCamp · CLI Basics",
                youtubeId: "mABpAI-pCw0",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "do-docker-k8s",
        coreTitle: { fr: "2. Docker Conteneurs", en: "2. Docker Containers", ar: "2. حاويات Docker" },
        coreSummary: {
          fr: "Images légères, Dockerfile multi-étapes, volumes et réseaux.",
          en: "Build minimal images, multi-stage Dockerfiles, volumes & networks.",
          ar: "بناء الصور وإدارة الحاويات والشبكات.",
        },
        coreYoutubeId: "fqMOX6JJhGo",
        coreDurationLabel: "freeCodeCamp · Docker Beginners",
        branches: [
          {
            side: "right",
            topics: [
              {
                id: "do-k8s-full",
                title: { fr: "Kubernetes & Orchestration", en: "Docker & Kubernetes Full", ar: "إدارة Kubernetes المتقدمة" },
                summary: {
                  fr: "Pods, déploiements, services et haute disponibilité.",
                  en: "Orchestrate resilient container workloads with Kubernetes.",
                  ar: "تشغيل وتوسيع التطبيقات الموزعة عبر Kubernetes.",
                },
                durationLabel: "freeCodeCamp · Docker & K8s",
                youtubeId: "Wf2eSG3owoA",
                kind: "mentor_project",
              },
            ],
          },
        ],
      },
      {
        id: "devops-bash",
        bannerLabel: {
          fr: "Phase 3 · Bash Scripting & Automatisation",
          en: "Phase 3 · Linux Bash Scripting",
          ar: "المرحلة 3 · برمجة Bash وأتمتة Linux",
        },
        coreTitle: { fr: "Scripts Bash Linux", en: "Bash Scripting Guide", ar: "دليل كتابة سكريبتات Bash" },
        coreSummary: {
          fr: "Automatisez déploiements, sauvegardes et vérifications serveur en CLI.",
          en: "Automate backups, deploys, and server tasks cleanly in Bash.",
          ar: "أتمتة النسخ الاحتياطي والنشر ومهام الخوادم عبر سطر الأوامر.",
        },
        coreYoutubeId: "2733cRPudvI",
        coreDurationLabel: "Learn Linux TV",
        branches: [],
      },
      {
        id: "devops-docker-ci",
        bannerLabel: {
          fr: "Phase 4 · Docker & CI/CD GitHub Actions",
          en: "Phase 4 · Docker & CI/CD Pipelines",
          ar: "المرحلة 4 · Docker وخطوط CI/CD",
        },
        coreTitle: { fr: "Docker Complet (3h)", en: "Docker Full Course for Beginners", ar: "دورة Docker الكاملة للمبتدئين" },
        coreSummary: {
          fr: "Images, conteneurs, volumes, réseaux et Docker Compose en production.",
          en: "Images, containers, volumes, networking, and Compose workflows.",
          ar: "الصور والحاويات والشبكات و Docker Compose للبيئات الإنتاجية.",
        },
        coreYoutubeId: "3c-iBn73dDE",
        coreDurationLabel: "TechWorld with Nana · 3h",
        branches: [
          {
            side: "left",
            topics: [
              {
                id: "devops-gha",
                title: { fr: "CI/CD avec GitHub Actions", en: "GitHub Actions CI/CD", ar: "أتمتة النشر بـ GitHub Actions" },
                summary: {
                  fr: "Testez, buildez et poussez vos images Docker automatiquement.",
                  en: "Automate tests, builds, and Docker deploys on every push.",
                  ar: "اختبار وبناء ونشر حاويات Docker تلقائياً عند كل تعديل.",
                },
                durationLabel: "TechWorld with Nana",
                youtubeId: "R8_veQiYBjI",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "devops-k8s-tf",
        bannerLabel: {
          fr: "Phase 5 · Kubernetes & Infrastructure as Code",
          en: "Phase 5 · Kubernetes & Terraform",
          ar: "المرحلة 5 · Kubernetes و Terraform",
        },
        coreTitle: { fr: "Kubernetes Complet (4h)", en: "Kubernetes Full Course", ar: "دورة Kubernetes الكاملة" },
        coreSummary: {
          fr: "Pods, deployments, services, ingress et orchestration cloud résiliente.",
          en: "Pods, services, ingress, scaling, and production cluster ops.",
          ar: "إدارة العناقيد والخدمات والتوسع التلقائي في السحابة.",
        },
        coreYoutubeId: "X48VuDVv0do",
        coreDurationLabel: "TechWorld with Nana · 4h",
        branches: [
          {
            side: "right",
            topics: [
              {
                id: "devops-terraform",
                title: { fr: "Terraform · Infra as Code", en: "Terraform Explained (15m)", ar: "شرح Terraform للبنية ككود" },
                summary: {
                  fr: "Provisionnez serveurs, réseaux et bases de données de manière reproductible.",
                  en: "Provision repeatable cloud infrastructure cleanly with code.",
                  ar: "بناء وإدارة البنية التحتية السحابية تلقائياً عبر الكود.",
                },
                durationLabel: "TechWorld with Nana · 15m",
                youtubeId: "l5k1ai_GBDE",
                kind: "mentor_project",
              },
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 7. CYBER SECURITY ANALYST (5 stages, 9 unique clickable buttons)
  // =========================================================================
  {
    slug: "cyber-security",
    kind: "role",
    category: "security",
    title: { fr: "Cyber Security Analyst", en: "Cyber Security Analyst", ar: "محلل الأمن السيبراني" },
    subtitle: {
      fr: "Sécurité réseau, tests d'intrusion éthiques, défense web et analyse de vulnérabilités.",
      en: "Network security, ethical hacking labs, vulnerability assessment & defense.",
      ar: "أمن الشبكات، اختبار الاختراق الأخلاقي، واكتشاف الثغرات.",
    },
    featuredYoutubeId: "3Kq1MIfTWCE",
    featuredCourseLabel: {
      fr: "Ethical Hacking & Pentesting (freeCodeCamp)",
      en: "Full Ethical Hacking & Network Penetration Testing",
      ar: "دورة اختبار الاختراق والأمن السيبراني",
    },
    relatedSlugs: ["devops-engineer", "backend-developer", "qa-engineer"],
    stages: [
      {
        id: "sec-network",
        coreTitle: { fr: "1. Sécurité Réseau & Pentest", en: "1. Network Pentesting", ar: "1. أمن الشبكات والاختبار" },
        coreSummary: {
          fr: "TCP/IP, scan de ports, énumération et identification des failles.",
          en: "TCP/IP auditing, port scanning, enumeration & threat analysis.",
          ar: "فحص الشبكات وتحليل الثغرات الأساسية.",
        },
        coreYoutubeId: "3Kq1MIfTWCE",
        coreDurationLabel: "freeCodeCamp · Network Pentesting",
        branches: [
          {
            side: "left",
            topics: [
              {
                id: "sec-hands-on",
                title: { fr: "Labs Cybersécurité Pratiques", en: "Hands-On Cyber Labs", ar: "تطبيقات الأمن السيبراني" },
                summary: {
                  fr: "Simulez la défense et l'audit d'un système réel.",
                  en: "Practice defensive hardening and ethical audit scenarios.",
                  ar: "التدرب العملي على تأمين الأنظمة واكتشاف الخلل.",
                },
                durationLabel: "freeCodeCamp · Hands-On Cyber",
                youtubeId: "ug8W0sFiVJo",
                kind: "video",
              },
            ],
          },
          {
            side: "right",
            topics: [
              {
                id: "sec-attack-paths",
                title: { fr: "Comment les Failles Arrivent", en: "Real Attack Vectors", ar: "تحليل مسارات الهجوم" },
                summary: {
                  fr: "Comprendre XSS, mauvaise config auth et exposition de ports.",
                  en: "Analyze how misconfigurations and broken auth are exploited.",
                  ar: "فهم ثغرات الإعدادات والمصادقة لتجنبها.",
                },
                durationLabel: "freeCodeCamp · System Security",
                youtubeId: "cqfl38Ip1ho",
                kind: "ai_check",
              },
            ],
          },
        ],
      },
      {
        id: "sec-pentest-pro",
        coreTitle: { fr: "2. Méthodologie d'Audit", en: "2. Audit Methodology", ar: "2. منهجية التدقيق الأمني" },
        coreSummary: {
          fr: "Rapports d'audit structurés et remédiation claire pour les équipes.",
          en: "Write clear security audit reports and remediation checklists.",
          ar: "كتابة تقارير الثغرات وخطط المعالجة.",
        },
        coreYoutubeId: "U_EhnbpWhUQ",
        coreDurationLabel: "freeCodeCamp · Pentest Foundations",
        branches: [],
      },
      {
        id: "sec-networking",
        bannerLabel: {
          fr: "Phase 3 · Réseaux & Protocoles Sécurité",
          en: "Phase 3 · Networking Fundamentals",
          ar: "المرحلة 3 · أساسيات الشبكات والبروتوكولات",
        },
        coreTitle: { fr: "Réseaux pour la Cybersécurité", en: "Networking Protocols for Security", ar: "بروتوكولات الشبكات للأمن السيبراني" },
        coreSummary: {
          fr: "TCP/IP, DNS, HTTP, ports et analyse de trafic indispensable en SOC.",
          en: "TCP/IP, DNS, HTTP, ports, and packet fundamentals for defenders.",
          ar: "أساسيات TCP/IP و DNS و HTTP وفهم المنافذ وحركة البيانات.",
        },
        coreYoutubeId: "p3vaaD9pn9I",
        coreDurationLabel: "Hacker Joe · Networking",
        branches: [],
      },
      {
        id: "sec-owasp",
        bannerLabel: {
          fr: "Phase 4 · Sécurité Web (OWASP Top 10)",
          en: "Phase 4 · Web Security (OWASP Top 10)",
          ar: "المرحلة 4 · أمن تطبيقات الويب OWASP",
        },
        coreTitle: { fr: "OWASP Top 10 Guide Complet", en: "OWASP Top 10 (2025 Guide)", ar: "دليل OWASP Top 10 الكامل" },
        coreSummary: {
          fr: "Injections SQL, XSS, contrôle d'accès et défense applicative moderne.",
          en: "Spot and remediate the top modern web vulnerabilities safely.",
          ar: "اكتشاف وإصلاح أخطر ثغرات تطبيقات الويب الحديثة.",
        },
        coreYoutubeId: "Jzr0Jdnq_EI",
        coreDurationLabel: "Aikido Security · OWASP",
        branches: [
          {
            side: "left",
            topics: [
              {
                id: "sec-iam",
                title: { fr: "Gestion des Identités (IAM)", en: "IAM & Access Control", ar: "إدارة الهويات والصلاحيات IAM" },
                summary: {
                  fr: "Moindre privilège, SSO, OAuth et sécurisation des comptes cloud.",
                  en: "Least privilege, SSO, and cloud identity hardening.",
                  ar: "مبدأ أقل صلاحية وتأمين حسابات السحابة والدخول الموحد.",
                },
                durationLabel: "UnixGuy · IAM",
                youtubeId: "fvs2MHfagcs",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "sec-soc-ir",
        bannerLabel: {
          fr: "Phase 5 · SOC, SIEM & Réponse à Incident",
          en: "Phase 5 · SOC, SIEM & Incident Response",
          ar: "المرحلة 5 · مراكز SOC والاستجابة للحوادث",
        },
        coreTitle: { fr: "SIEM & Splunk pour Analyste SOC", en: "SIEM & Splunk SOC Tutorial", ar: "مراقبة SIEM و Splunk لمحلل SOC" },
        coreSummary: {
          fr: "Collecte de logs, corrélation d'alertes et détection en temps réel.",
          en: "Log ingestion, alert correlation, and real-time threat monitoring.",
          ar: "تحليل السجلات وربط التنبيهات وكشف التهديدات الفوري.",
        },
        coreYoutubeId: "-htQYCafpkU",
        coreDurationLabel: "TimzSec · Splunk",
        branches: [
          {
            side: "right",
            topics: [
              {
                id: "sec-incident-response",
                title: { fr: "Réponse à Incident", en: "Incident Response Training", ar: "التدريب على الاستجابة للحوادث" },
                summary: {
                  fr: "Containment, investigation forensique et reprise d'activité propre.",
                  en: "Containment, investigation, and clean post-incident recovery.",
                  ar: "احتواء الحادث والتحقيق واستعادة الأنظمة بأمان.",
                },
                durationLabel: "BlackPerl · IR",
                youtubeId: "UdUGortZN4o",
                kind: "mentor_project",
              },
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 8. QA & TEST ENGINEER (5 stages, 9 unique clickable buttons)
  // =========================================================================
  {
    slug: "qa-engineer",
    kind: "role",
    category: "beginners",
    title: { fr: "QA & Test Engineer", en: "QA & Test Engineer", ar: "مهندس ضمان الجودة والاختبارات QA" },
    subtitle: {
      fr: "Pyramide des tests, Playwright E2E, débogage navigateur et fiabilité continue.",
      en: "Testing pyramid, Playwright E2E automation, resilience & reproducible bug reports.",
      ar: "أتمتة اختبارات المتصفح Playwright، توثيق الأخطاء، وضمان الجودة.",
    },
    featuredYoutubeId: "jydYq7oAtD8",
    featuredCourseLabel: {
      fr: "Software Testing & Playwright E2E (freeCodeCamp)",
      en: "Software Testing Course — Playwright & E2E",
      ar: "دورة اختبار البرمجيات وأتمتة Playwright",
    },
    relatedSlugs: ["frontend-developer", "backend-developer", "cyber-security"],
    stages: [
      {
        id: "qa-e2e-suite",
        coreTitle: { fr: "1. Tests E2E Playwright", en: "1. Playwright E2E Suite", ar: "1. اختبارات Playwright" },
        coreSummary: {
          fr: "Automatisez les parcours critiques (login, formulaires, panier).",
          en: "Automate user journeys and prevent regressions before release.",
          ar: "أتمتة مسارات المستخدمين ومنع الأخطاء قبل النشر.",
        },
        coreYoutubeId: "jydYq7oAtD8",
        coreDurationLabel: "freeCodeCamp · Testing & Playwright",
        branches: [
          {
            side: "left",
            topics: [
              {
                id: "qa-algorithms",
                title: { fr: "Logique & Cas Limites", en: "Edge Cases & Data Logic", ar: "الحالات الحرجة والمنطق" },
                summary: {
                  fr: "Concevoir des jeux de tests couvrant valeurs nulles et limites.",
                  en: "Design test cases covering boundary values and failure modes.",
                  ar: "تصميم اختبارات تغطي القيم الحدية والأخطاء المحتملة.",
                },
                durationLabel: "freeCodeCamp · Algorithms & Logic",
                youtubeId: "8hly31xKli0",
                kind: "ai_check",
              },
            ],
          },
          {
            side: "right",
            topics: [
              {
                id: "qa-git-issues",
                title: { fr: "Git, Issues & Suivi PR", en: "Git, Bug Triage & PR Checks", ar: "Git ومتابعة الأخطاء" },
                summary: {
                  fr: "Relier vos suites de tests directement aux Pull Requests.",
                  en: "Attach reproducible bug steps and test checks to team PRs.",
                  ar: "ربط تقارير الأخطاء والاختبارات بطلبات الدمج.",
                },
                durationLabel: "freeCodeCamp · Git Workflow",
                youtubeId: "RGOj5yH7evk",
                kind: "mentor_project",
              },
            ],
          },
        ],
      },
      {
        id: "qa-stlc",
        bannerLabel: {
          fr: "Phase 2 · Fondamentaux QA & STLC",
          en: "Phase 2 · QA Foundations & STLC",
          ar: "المرحلة 2 · أساسيات الجودة ودورة STLC",
        },
        coreTitle: { fr: "Cycle de Test STLC en 5 Min", en: "Software Testing & STLC", ar: "اختبار البرمجيات ودورة STLC" },
        coreSummary: {
          fr: "De la rédaction du plan de test à la validation finale de mise en ligne.",
          en: "Test plans, cases, severity triage, and release readiness checks.",
          ar: "خطط الاختبار وتوثيق الأخطاء والتحقق قبل الإطلاق.",
        },
        coreYoutubeId: "NcbJ3djeJNg",
        coreDurationLabel: "Inside STLC · 5m",
        branches: [],
      },
      {
        id: "qa-api-postman",
        bannerLabel: {
          fr: "Phase 3 · Tests API avec Postman",
          en: "Phase 3 · API Testing (Postman)",
          ar: "المرحلة 3 · اختبار واجهات API بـ Postman",
        },
        coreTitle: { fr: "Postman API Testing Débutant", en: "Postman API Testing Tutorial", ar: "دورة اختبار API باستخدام Postman" },
        coreSummary: {
          fr: "Requêtes REST, assertions automatiques, variables d'environnement et collections.",
          en: "Verify REST endpoints, status codes, schemas, and automated assertions.",
          ar: "التحقق من استجابات REST والرموز والشروط تلقائياً.",
        },
        coreYoutubeId: "CLG0ha_a0q8",
        coreDurationLabel: "Code Bless You · Postman",
        branches: [],
      },
      {
        id: "qa-automation",
        bannerLabel: {
          fr: "Phase 4 · Automatisation Playwright & Cypress",
          en: "Phase 4 · Playwright & Cypress Automation",
          ar: "المرحلة 4 · الأتمتة بـ Playwright و Cypress",
        },
        coreTitle: { fr: "Playwright Débutant", en: "Playwright Automation Intro", ar: "مقدمة في أتمتة Playwright" },
        coreSummary: {
          fr: "Tests multi-navigateurs rapides, fiables et sans flakiness.",
          en: "Cross-browser E2E automation with zero flaky waits.",
          ar: "أتمتة الاختبارات عبر جميع المتصفحات بسرعة وموثوقية.",
        },
        coreYoutubeId: "4_m3HsaNwOE",
        coreDurationLabel: "Automation Step by Step",
        branches: [
          {
            side: "left",
            topics: [
              {
                id: "qa-cypress",
                title: { fr: "Cypress E2E Rapide", en: "Cypress End-to-End Testing", ar: "اختبارات Cypress الشاملة" },
                summary: {
                  fr: "Aperçu net et concret des tests navigateur avec Cypress.",
                  en: "Fast visual overview of modern browser testing in Cypress.",
                  ar: "نظرة عملية سريعة على اختبارات المتصفح الحديثة.",
                },
                durationLabel: "Fireship · Cypress",
                youtubeId: "7N63cMKosIE",
                kind: "video",
              },
            ],
          },
        ],
      },
      {
        id: "qa-ci-perf",
        bannerLabel: {
          fr: "Phase 5 · CI/CD & Tests de Performance k6",
          en: "Phase 5 · CI Quality Gates & Performance",
          ar: "المرحلة 5 · اختبارات CI والأداء k6",
        },
        coreTitle: { fr: "Tests Automatisés sur GitHub Actions", en: "Automated CI/CD Testing", ar: "الاختبارات التلقائية عبر GitHub Actions" },
        coreSummary: {
          fr: "Bloquez automatiquement les bugs avant chaque merge sur main.",
          en: "Run E2E and API suites automatically on every pull request.",
          ar: "تشغيل الاختبارات تلقائياً لمنع الأخطاء قبل الدمج.",
        },
        coreYoutubeId: "YLtlz88zrLg",
        coreDurationLabel: "Tom Shaw · CI/CD",
        branches: [
          {
            side: "right",
            topics: [
              {
                id: "qa-k6-perf",
                title: { fr: "Tests de Charge avec k6", en: "Performance Testing with k6", ar: "اختبارات الأداء والحمل بـ k6" },
                summary: {
                  fr: "Simulez des centaines d'utilisateurs et mesurez la latence P95.",
                  en: "Load-test APIs and catch bottlenecks before launch day.",
                  ar: "محاكاة مئات المستخدمين وكشف اختناقات الأداء مبكراً.",
                },
                durationLabel: "Alex Hyett · k6",
                youtubeId: "ghuo8m7AXEM",
                kind: "mentor_project",
              },
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // SKILL-BASED MINI-ROADMAPS (Distinct unique IDs — zero overlap!)
  // =========================================================================
  {
    slug: "html-css-foundation",
    kind: "skill",
    category: "beginners",
    title: { fr: "HTML & CSS Débutant", en: "HTML & CSS Starter", ar: "أساسيات HTML و CSS" },
    subtitle: {
      fr: "Le point de départ idéal pour comprendre comment construire une page web propre.",
      en: "The fastest beginner starting line for structuring and styling web pages.",
      ar: "أفضل نقطة بداية لتعلم تصميم وبناء صفحات الويب.",
    },
    featuredYoutubeId: "StJsk_3UQDU",
    featuredCourseLabel: {
      fr: "HTML & CSS Guidé (freeCodeCamp)",
      en: "freeCodeCamp Guided Web Walkthrough",
      ar: "تطبيق عملي موجه HTML و CSS",
    },
    relatedSlugs: ["frontend-developer", "typescript-mastery", "qa-engineer"],
    stages: [
      {
        id: "sk-html-walkthrough",
        coreTitle: { fr: "1. Premier Site HTML", en: "1. First HTML Page", ar: "1. أول صفحة HTML" },
        coreSummary: {
          fr: "Écrire votre première structure HTML claire sans outils complexes.",
          en: "Write semantic markup cleanly with instant browser feedback.",
          ar: "كتابة أول صفحة منظمة خطوة بخطوة.",
        },
        coreYoutubeId: "StJsk_3UQDU",
        coreDurationLabel: "freeCodeCamp · HTML Guide",
        branches: [
          {
            side: "right",
            topics: [
              {
                id: "sk-html-css-project",
                title: { fr: "Atelier Pratique CSS", en: "Guided CSS Practice", ar: "تمرين تطبيقي في CSS" },
                summary: {
                  fr: "Appliquez typographie, couleurs et espacements sur une vraie maquette.",
                  en: "Practice typography, contrast spacing, and layout alignment.",
                  ar: "تطبيق الألوان والمسافات وتنسيق النصوص عملياً.",
                },
                durationLabel: "freeCodeCamp · CSS Walkthrough",
                youtubeId: "5q4bF8KyX14",
                kind: "video",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "typescript-mastery",
    kind: "skill",
    category: "skills",
    title: { fr: "TypeScript & Typage", en: "TypeScript Essentials", ar: "إتقان TypeScript" },
    subtitle: {
      fr: "Types stricts, génériques et contrats API pour coder sans erreurs silencieuses.",
      en: "Strict typing, generics, and safe contracts for modern JS apps.",
      ar: "كتابة كود آمن وقابل للصيانة باستخدام TypeScript.",
    },
    featuredYoutubeId: "BCg4U1FzODs",
    featuredCourseLabel: {
      fr: "Learn TypeScript Crash Course (freeCodeCamp)",
      en: "Learn TypeScript Crash Course (freeCodeCamp)",
      ar: "دورة TypeScript المكثفة",
    },
    relatedSlugs: ["frontend-developer", "fullstack-js-developer"],
    stages: [
      {
        id: "sk-ts-crash",
        coreTitle: { fr: "1. Bases TypeScript", en: "1. TypeScript Core", ar: "1. أساسيات TypeScript" },
        coreSummary: {
          fr: "Interfaces, types union, inférence et configuration tsconfig.",
          en: "Interfaces, union types, narrowing, and compiler checks.",
          ar: "الواجهات والأنواع والتدقيق البرمجي.",
        },
        coreYoutubeId: "BCg4U1FzODs",
        coreDurationLabel: "freeCodeCamp · TS Crash Course",
        branches: [
          {
            side: "left",
            topics: [
              {
                id: "sk-ts-deep",
                title: { fr: "Génériques & Interfaces avancées", en: "Generics & Utility Types", ar: "الأنواع المتقدمة Generics" },
                summary: {
                  fr: "Réutiliser des types fiables entre frontend et backend.",
                  en: "Share strict typed helpers across UI and backend handlers.",
                  ar: "مشاركة الأنواع الصارمة بين الواجهة والخادم.",
                },
                durationLabel: "freeCodeCamp · TS Deep Dive",
                youtubeId: "ZvZ7gvcmPmI",
                kind: "ai_check",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "python-foundations",
    kind: "skill",
    category: "skills",
    title: { fr: "Python Programmation", en: "Python Programming", ar: "البرمجة بلغة بايثون" },
    subtitle: {
      fr: "Le langage clé pour la Data, les scripts d'automatisation et l'Intelligence Artificielle.",
      en: "The core language powering Data Science, automation scripts, and AI.",
      ar: "اللغة الأساسية لتحليل البيانات والأتمتة والذكاء الاصطناعي.",
    },
    featuredYoutubeId: "rfscVS0vtbw",
    featuredCourseLabel: {
      fr: "Learn Python Full Course (freeCodeCamp)",
      en: "Learn Python Full Course for Beginners (freeCodeCamp)",
      ar: "دورة بايثون الشاملة للمبتدئين",
    },
    relatedSlugs: ["data-bi-analyst", "ai-engineer"],
    stages: [
      {
        id: "sk-py-core",
        coreTitle: { fr: "1. Syntaxe & Logique Python", en: "1. Python Syntax & OOP", ar: "1. قواعد بايثون والبرمجة" },
        coreSummary: {
          fr: "Boucles, listes, dictionnaires, fichiers et classes Python.",
          en: "Loops, lists, dictionaries, file handling, and object-oriented Python.",
          ar: "الحلقات، القوائم، الملفات، والبرمجة الكائنية.",
        },
        coreYoutubeId: "rfscVS0vtbw",
        coreDurationLabel: "freeCodeCamp · Python Beginners",
        branches: [
          {
            side: "right",
            topics: [
              {
                id: "sk-py-ds",
                title: { fr: "Python Data & Notebooks", en: "Python for Data Pipelines", ar: "بايثون لمسارات البيانات" },
                summary: {
                  fr: "Préparez la transition directe vers Pandas et Scikit-Learn.",
                  en: "Transition smoothly from Python scripts to data analysis notebooks.",
                  ar: "الانتقال السلس نحو تحليل البيانات بـ Pandas.",
                },
                durationLabel: "freeCodeCamp · Python Data Track",
                youtubeId: "CMEWVn1uZpQ",
                kind: "video",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "postgresql-mastery",
    kind: "skill",
    category: "skills",
    title: { fr: "PostgreSQL & Performance", en: "PostgreSQL & Data Modeling", ar: "قواعد البيانات PostgreSQL" },
    subtitle: {
      fr: "Conception relationnelle avancée, requêtes optimisées et intégrité des données.",
      en: "Relational schema architecture, indexing, constraints, and advanced SQL.",
      ar: "تصميم قواعد البيانات العلائقية والفهرسة والأداء العالي.",
    },
    featuredYoutubeId: "85pG_pDkITY",
    featuredCourseLabel: {
      fr: "PostgreSQL Full Course (freeCodeCamp)",
      en: "PostgreSQL Complete Course (freeCodeCamp)",
      ar: "دورة PostgreSQL المتكاملة",
    },
    relatedSlugs: ["backend-developer", "data-bi-analyst", "fullstack-js-developer"],
    stages: [
      {
        id: "sk-pg-full",
        coreTitle: { fr: "1. PostgreSQL Avancé", en: "1. PostgreSQL Engine", ar: "1. محرك PostgreSQL" },
        coreSummary: {
          fr: "Transactions ACID, contraintes, vues, triggers et performance.",
          en: "ACID transactions, relational constraints, views, and query plans.",
          ar: "المعاملات الآمنة، القيود، وتحسين سرعة الاستعلامات.",
        },
        coreYoutubeId: "85pG_pDkITY",
        coreDurationLabel: "freeCodeCamp · PostgreSQL Complete",
        branches: [],
      },
    ],
  },
  {
    slug: "git-terminal-workflow",
    kind: "skill",
    category: "skills",
    title: { fr: "Git & Workflow Équipe", en: "Git & Team Workflow", ar: "Git وسير العمل الجماعي" },
    subtitle: {
      fr: "Indispensable pour tout stage IT : commits, branches, PR et travail collaboratif.",
      en: "Essential for every IT internship: commits, branching, PRs & team safety.",
      ar: "مهارة أساسية لكل متربص: الفروع وطلبات الدمج وحل التعارضات.",
    },
    featuredYoutubeId: "USjZcfj8yxE",
    featuredCourseLabel: {
      fr: "Learn Git Full Course (freeCodeCamp)",
      en: "Learn Git Full Course (freeCodeCamp)",
      ar: "دورة Git الكاملة",
    },
    relatedSlugs: ["frontend-developer", "backend-developer", "devops-engineer"],
    stages: [
      {
        id: "sk-git-core",
        coreTitle: { fr: "1. Commandes Git Clés", en: "1. Core Git Commands", ar: "1. أوامر Git الأساسية" },
        coreSummary: {
          fr: "Init, stage, commit, checkout, rebase et revert sans panique.",
          en: "Stage, commit cleanly, switch branches, and recover safely.",
          ar: "إدارة التعديلات والفروع والتراجع الآمن عن الأخطاء.",
        },
        coreYoutubeId: "USjZcfj8yxE",
        coreDurationLabel: "freeCodeCamp · Learn Git",
        branches: [
          {
            side: "left",
            topics: [
              {
                id: "sk-git-collab",
                title: { fr: "Pull Requests & Conflits", en: "Branching & PR Conflicts", ar: "طلبات الدمج وحل التعارضات" },
                summary: {
                  fr: "Résoudre un conflit de fusion et relire une Pull Request.",
                  en: "Resolve merge conflicts cleanly during team code reviews.",
                  ar: "حل تعارضات الدمج ومراجعة الكود بوضوح.",
                },
                durationLabel: "freeCodeCamp · Git Collaboration",
                youtubeId: "2ReTNwbt79g",
                kind: "ai_check",
              },
            ],
          },
        ],
      },
    ],
  },
];

export function getRoadmapCatalogEntry(slug: string): RoadmapCatalogEntry | undefined {
  return IT_ROADMAP_CATALOG.find((entry) => entry.slug === slug);
}

/**
 * Builds a privacy-enhanced streaming embed URL keeping video playback strictly inside the website.
 */
export function buildStreamingEmbedUrl(youtubeId: string): string {
  return `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&modestbranding=1`;
}
