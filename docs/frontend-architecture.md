# Senior Frontend Architecture, Animation & 3D Strategy

This document defines the production frontend architecture, animation stack, 3D opportunities, and page-level UI architecture before implementation begins. It pairs with [design-system.md](./design-system.md) and [frontend-pages-tree.md](./frontend-pages-tree.md).

---

## 1. Folder & Module Architecture (Feature-Sliced App Router)

```text
src/
├── app/
│   ├── globals.css                   # Tailwind v4 + 3-layer CSS tokens (Primitive -> Semantic -> Component)
│   ├── layout.tsx                    # Root shell (metadata base)
│   ├── api/                          # Existing 67 backend Route Handlers (untouched)
│   └── [locale]/                     # next-intl routing: fr (default), ar (RTL), en
│       ├── layout.tsx                # <html lang={locale} dir={isRtl ? "rtl" : "ltr"}> + fonts + Better Auth + MotionConfig
│       ├── (public)/                 # Visitor pages: /, /fields, /pricing, /partners, /demo, /u/[slug], /login, /signup
│       ├── (student)/                # Student shell (Header + Readiness Pill + Mobile Bottom Nav)
│       ├── (company)/                # Company portal shell
│       ├── (mentor)/                 # Mentor portal shell
│       ├── (university)/             # University Career Center shell
│       └── (admin)/                  # Admin operations shell
│
├── components/
│   ├── ui/                           # shadcn/ui primitives (Button, Card, Badge, Dialog, Drawer, Input, Tabs, etc.)
│   ├── layout/                       # AppHeader, MobileBottomNav, LanguageSwitcher (FR/AR/EN), NotificationBell, ReadinessPill
│   ├── motion/                       # Shared Motion wrappers (PageFade, BentoReveal, StepTransition, ReducedMotionGuard)
│   ├── charts/                       # Recharts wrappers (SkillRadarChart, ReadinessTrendChart, FunnelChart)
│   └── 3d/                           # Strictly lazy-loaded chunks (next/dynamic ssr:false) + SVG fallback wrappers
│
├── features/                         # Domain-isolated UI modules (components, hooks, types per domain)
│   ├── landing/                      # Hero3DCompass, SpecialtyShowcase, TrustStrip
│   ├── demo-quest/                   # 5-Q Visitor runner + instant preview score
│   ├── onboarding/                   # 3-step wizard, 6-Q Interest Quiz, PDF CV Dropzone
│   ├── jobs/                         # JobCard, JobFiltersDrawer, JobDetailView, DreamJobModal
│   ├── quests/                       # QuestWorldMap (2.5D Isometric), TimedQuestRunner, IntegrityTracker
│   ├── examiner/                     # 3-Turn Conversational AI Examiner + Mock Interview Room
│   ├── readiness/                    # GapReportList ("Fix It"), ResultSummary, BackupSuggestions
│   ├── roadmap/                      # SemesterTimeline, YouTubePrivacyEmbed, CertUploadDialog
│   ├── internships/                  # InternshipListMapToggle, ApplyGateBanner (70%), InterviewSlotPicker, AppChat
│   ├── portfolio/                    # VerifiedSkillChip, ProjectUploadCard, PdfCvButton, MultiYearHistory
│   ├── billing/                      # TndPlanCards, KonnectFlouciCheckout, InvoiceTable
│   ├── company/                      # OfferBuilder + AI JD Extractor, CandidateFilterGrid, AtsKanbanBoard
│   ├── mentor/                       # ReviewQueue, ArtifactInspector, QaInbox, EarningsLedger
│   ├── university/                   # CohortStatsGrid, StudentInviteManager
│   └── admin/                        # TaxonomyTabs (Fields/Jobs/Skills/ESCO), CourseSyncPanel, FunnelAnalytics
│
├── i18n/                             # next-intl request config, navigation helpers, RTL locale map
├── messages/                         # fr.json, ar.json, en.json
└── lib/
    ├── auth-client.ts                # Better Auth React client (useSession, signIn, signOut)
    ├── api.ts                        # Typed fetch wrapper (auto JSON, error handling, TanStack-compatible query keys)
    ├── analytics.ts                  # Silent screen/funnel tracker -> POST /api/analytics/events
    └── tokens.ts                     # Specialty slug -> color/icon metadata map (it, management, economics, accounting)
```

---

## 2. Core Engineering Patterns (Senior Frontend Standards)

### 2.1 Server Components First, Client Leaves Only
- Every `page.tsx` stays a **React Server Component (RSC)** by default: reads locale, checks auth session cookie/role on the server, redirects unauthorized roles before rendering HTML, and streams layout shell fast.
- Only interactive islands (`'use client'`) load JavaScript: forms, Recharts radars, Kanban boards, AI Examiner chat, timed Quest runner, and lazy 3D canvases.

### 2.2 State & Data Flow Architecture
- **Server-driven navigation & initial hydration** for fast first paint over Tunisian 4G.
- **Typed API Layer (`src/lib/api.ts`) + lightweight hooks / SWR or React Query**: automatic cache invalidation after key actions (e.g., finishing a quest or completing a roadmap course auto-refreshes `Readiness %` in `<AppHeader />` everywhere).
- **Zero-leak Client Boundaries:** Never import Drizzle, Postgres, Redis, or secret keys inside `src/features/` or `src/components/`. Everything talks strictly to `/api/...`.

### 2.3 Mobile-First (`375px+`) & Strict RTL Engineering
- **CSS Logical Properties Everywhere:** Replace `ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `text-left` with **`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`**. Switching `FR ↔ AR ↔ EN` flips the entire layout without broken margins.
- **Navigation Ergonomics:**
  - Desktop (`>= 768px`): Top sticky header + role switcher/menu + persistent Language Switcher + Notification Bell + Student Readiness Pill.
  - Mobile (`< 768px`): Compact top bar (Logo, Readiness %, Lang, Bell) + fixed **bottom navigation bar (max 5 items)** for Student (`Dashboard`, `Jobs`, `Quests`, `Roadmap`, `Internships`).

---

## 3. Animation Strategy & External Tools You Can Use

### 3.1 Built-in Motion Stack (Fast & Lightweight)
1. **Tailwind CSS Transitions (`150–220ms`):** Hover states, focus rings, card borders, sidebar toggles — zero JS runtime overhead.
2. **Framer Motion (`motion` + `LazyMotion`):**
   - `layoutId` smooth active tab/pill sliding across filters, language tabs, and Kanban columns.
   - `AnimatePresence` clean slide/fade transitions between the 3 Onboarding steps, 5 Demo questions, and AI Examiner turns (`y: 12px`, `opacity`, `220ms`).
   - Animated SVG stroke progress for the **Readiness % circular gauge** and XP counter increments.
   - **Global `MotionConfig reducedMotion="user"`** respects OS accessibility automatically.

### 3.2 External Animation Tools (If You Send Examples / Assets)
| External Tool | Output Format | Size Impact | Best Place on This Platform |
| :--- | :--- | :--- | :--- |
| **LottieFiles / Jitter / After Effects** | `.lottie` / `.json` via `@lottiefiles/dotlottie-react` | `10–35 KB` | Empty states (*"Take your first test"*), Quest passed celebration, `70%` Internships Unlocked badge animation, AI Examiner "thinking" pulse. |
| **Rive (`rive.app`)** | `.riv` interactive state machine (`@rive-app/react-canvas`) | `15–50 KB` | Interactive XP flame / streak meter, gamified badges, and animated Quest Map island states reacting to click/unlock. |
| **GSAP (`gsap` + `ScrollTrigger`)** | `~25 KB` (lazy/landing & mobile fallback) | **Primary mobile & low-GPU Hero animation engine** (animated layered SVG compass + staggered `y: 12px` `power1.out` scroll reveals), replacing 3D cleanly on `< 1024px` or weak GPUs. |

> If you design or find animations on **LottieFiles**, **Jitter**, **Rive**, or **Spline** and send me the link or export file, I can wire them straight into the matching component slot.

---

## 4. Real 3D Opportunity Assessment

Should we use 3D? **Yes — selectively in 2 high-ROI showcase places, never in heavy utility/exam screens.**

| Page / Feature | 3D Recommendation | Why & Performance Guardrails |
| :--- | :--- | :--- |
| **`/[locale]` Landing Page Hero** | **Desktop Good GPU: Real 3D · Mobile / Low-GPU: GSAP SVG** | Uses a client capability detector (`>= 1024px` + WebGL2 + `hardwareConcurrency >= 4` + `!saveData` + GPU renderer check). Capable desktops lazy-load **React Three Fiber** (`next/dynamic` `ssr: false`, single `WebGLRenderer`, capped `dpr={[1, 2]}`). Phones (`< 1024px`) and low-GPU machines download **0 KB of Three.js** and run a smooth **GSAP-animated layered SVG Career Compass** instead. Both snap statically under `prefers-reduced-motion: reduce`. |
| **`/[locale]/quests` Quest World Map** | **2.5D Isometric Vector (Default) + Optional 3D** | **2.5D Isometric SVG / Rive islands** load instantaneously on 4G mobile (`< 15KB`), keep Arabic/French labels crisp inside every island, and never crash low-end mobile GPUs. Can optionally support a 3D archipelago view on capable desktops if desired later. |
| **Dashboards, Quests Runner, AI Examiner, Forms, Admin** | **NO 3D** | Timed exams, code debugging, Recharts radar graphs, ATS Kanban pipelines, and mobile forms need maximum battery efficiency, instant keystroke responsiveness, and zero WebGL context competition. |

---

## 5. Page-Group UI & Animation Blueprint

| Page Group | Primary Layout Pattern | Key Motion / Visual Library | Strict UX Rule |
| :--- | :--- | :--- | :--- |
| **Visitor Landing (`/`)** | Asymmetric Hero + 4-Specialty Bento + 3-Step Horizontal Flow + Trust Bar | Lazy **3D Career Compass** + CSS/Motion stagger (`12px` subtle reveal) | Hero headline + 1 CTA loads immediately (`< 1s`), 3D mounts cleanly alongside |
| **Demo & Onboarding (`/demo`, `/onboarding`)** | Centered Single-Card Stepper (`max-w-lg`) | `motion` `AnimatePresence` card step transitions + progress bar | Strictly **max 3 fields** per step; 1 primary CTA |
| **Student Dashboard (`/dashboard`)** | **4-Quadrant Bento Grid** (`Goal + Readiness` top banner, `Next Quest`, `Skill Radar`, `Roadmap`, `Internships`) | `Recharts` Radar + animated Readiness gauge + subtle hover elevation | Always shows Readiness % + clear *"Next Action"* CTA |
| **Quest Map & Runner (`/quests`, `/quests/[id]`)** | 2.5D Isometric Skill Islands -> Distraction-Free Split Runner | Isometric SVG/Rive island pulse + live countdown ring | Zero header clutter during timed test; silent anti-cheat focus hook |
| **AI Examiner (`/examiner`)** | Conversational Split Card (Rubric/Turn meter + Prompt/Response thread) | Rive/Lottie subtle AI thinking indicator + turn counter spring | Clear 3-turn indicator (`Turn 1 of 3`), live timer, honest rubric tags |
| **Results & Gap Report (`/results/[attemptId]`, `/gaps`)** | Celebration / Encouraging Hero + Ranked Impact List | Animated score count-up + Lottie unlock burst (if passed) + `Recharts` before/after | Every missing skill has an inline **"Fix it"** button to `/roadmap` |
| **Roadmap & Simulations (`/roadmap`, `/simulations`)** | Semester Vertical Timeline + Expandable Cards | Accordion spring + **YouTube privacy-nocookie embed** modal/drawer | Clear Free vs Paid tags; marking *"Done"* triggers immediate *"Retest Skill"* CTA |
| **Internships & Portfolio (`/internships`, `/applications`, `/portfolio`)** | Filter Bar + List/Map Split (Mobile: List/Map Pill Toggle) | `motion` `layoutId` List/Map switcher + ATS stage stepper | Browseable for free; transparent `70%` readiness unlock bar + `Mentor-verified` seals |
| **Company ATS & Mentors (`/company/*`, `/mentor/*`)** | Desktop-first Data Workspace + Responsive Mobile Cards | Smooth Kanban column transitions + slide-over Candidate Drawer | Companies filter cleanly by Readiness %, `Integrity Score`, and Verified Skills |
| **University & Admin (`/university/*`, `/admin/*`)** | Dense KPI Strip + Tabbed Data Tables + Funnel Charts | `Recharts` Funnel / Cohort charts + slide-over edit drawers | Zero cluttered full-page forms; bulk actions & CSV/sync feedback toasts |
