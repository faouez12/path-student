# Phase 0 — Approved Master Plan & Architecture Direction

## 1. Core Decisions Locked In
- **Full Vision, Incremental Delivery:** Keep all **5 user types** (`Visitor`, `Student`, `Company`, `Mentor`, `Admin`), all **student tiers** (`Free`, `Annual`, `Multi-year` + `TND micro-packs`), and **IT, Management, Economics** (with `Accounting` supported in the schema and prioritized for expansion).
- **Free Discovery & Motivation Loop:** Students browse **all internships for free**. Paid plans / micro-packs gate **1-click applications, priority matching, unlimited retests, and PFE/mock-interview packs**.
- **Trust & Practical Quests:** Replace pure trivia MCQs with **timed practical mini-tasks, debugging/case scenarios, workflow/Git/AI-assisted tasks, and FR/EN communication checks**. Explicitly label every score as **`AI-assessed`** vs **`Mentor-verified`**.
- **Tunisia-First Payments:** Design monetization around **Konnect / Flouci / ClickToPay (TND)** and **B2B company placement/sponsored fees**, not Stripe-only subscriptions.

## 2. Release-by-Release Roadmap ("Big Platform, Little by Little")

```text
RELEASE 1 — Student Core + Admin Seed (IT, Management, Economics)
├── Visitor: Landing (with lazy 3D hero), 5-question interactive demo, browse jobs/pricing
├── Student (Free): 3-step onboarding, job catalog, dream job, 1 practical quest,
│   gap report (AI-assessed), roadmap, browse ALL internships free, basic CV/profile
└── Admin (v1): Manage fields, jobs, skills, curated courses, internship posts, AI prompts

RELEASE 2 — TND Monetization + Company Portal
├── Payments: Konnect / Flouci / ClickToPay (TND micro-packs + Annual/Multi-year)
├── Student (Paid): 1-click apply, priority matching, unlimited retests, PFE Prep / Mock packs
└── Company Portal: Post offer (AI auto-maps JD -> catalog skills), filter candidates,
    pipeline (Applied -> Shortlisted -> Interview -> Intern -> Hired), placement invoicing

RELEASE 3 — Mentor Portal + Multi-Year History
├── Mentor Portal: Review student projects/cases, upgrade skills to "Mentor-verified", Q&A
└── Student Multi-year: Year-over-year progress history, streak/re-engagement alerts,
    priority partner placement badge

RELEASE 4 — Scale, Arabic RTL & Full Analytics
├── Full Arabic (RTL) UI + content (RTL CSS logical properties built in from Release 1)
├── Admin Analytics: Drop-off funnel by screen, hire rates, course conversion
└── Institutional / University licenses + Accounting field expansion
```

## 3. Approved Tech Stack & 3D Performance Strategy
- **Language:** TypeScript (strict) end-to-end across backend and UI; standalone Python scripts (`execution/`) only for background job-board scraping/data enrichment.
- **Unified Full-Stack Framework:** Next.js (App Router) + React + TypeScript + Tailwind CSS + `shadcn/ui` + `next-intl` (FR/EN/AR with RTL logical classes from day 1).
- **Self-Hosted Database & Cache (No Supabase):**
  - **PostgreSQL (self-hosted)** with **Drizzle ORM** (type-safe SQL, migrations, zero SaaS lock-in).
  - **Redis (self-hosted)** for Quest anti-cheat timers, API/AI rate limiting, caching hot catalog queries, session storage, and background job queues (e.g., BullMQ for 7-day re-engagement emails).
  - **Auth:** Self-hosted **Better Auth** (or Auth.js) backed by PostgreSQL + Redis (Email/Password + Google OAuth + RBAC roles: `student`, `company`, `mentor`, `admin`).
  - **Object Storage:** S3-compatible **MinIO (self-hosted)** for CVs, company logos, and project artifacts.
  - **Local & Prod Runtime:** Docker Compose (`postgres`, `redis`, `minio`, `nextjs`).
- **Validation & AI Layer:** Zod validation + Vercel AI SDK (`ai`) with structured JSON outputs for model-agnostic grading.
- **Lightweight 3D Strategy:**
  - **Landing Hero:** Lazy-loaded React Three Fiber (`next/dynamic` with `ssr: false`), Draco-compressed `.glb` (< 150–300 KB), `IntersectionObserver` pause off-screen, static WebP/SVG fallback on `saveData` or low-end phones.
  - **Quest Map & Badges:** Rive (`.riv`, ~20–80 KB) or 2.5D isometric SVG + Framer Motion (`motion`).
  - **Forms / Catalog / Gap Report / ATS:** Pure crisp 2D (`shadcn/ui` + Tailwind) for maximum mobile speed.
