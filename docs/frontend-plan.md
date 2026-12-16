# Master Frontend Build Plan & Ticket Tracker

**Architecture:** Next.js 16 (App Router + TypeScript) + Tailwind CSS v4 + Better Auth React Client + `next-intl` (`fr` default / `ar` full RTL / `en`) + `roadmap.sh`-style persistent dark sidebar shell & crisp white workspace cards + Recharts (Skill Radar & Analytics) + GSAP/Lenis motion + in-page `youtube-nocookie.com` freeCodeCamp video streaming.

**Reference Blueprints:** [frontend-pages-tree.md](./frontend-pages-tree.md) · [design-system.md](./design-system.md) · [frontend-architecture.md](./frontend-architecture.md)

**Progress:** `13 / 25` Tickets Complete · `Status Legend:` `[x]` Done · `[~]` In Progress · `[ ]` Todo

---

## Phase F0 — Foundation, Design Tokens, i18n RTL & Authenticated App Shell
*Goal: Shared styling, multilingual RTL routing, Better Auth client, typed API wrapper, and role-aware navigation shell.*

| Ticket | Status | Task | Deliverables / Wired Backend APIs | Definition of Done |
| :--- | :---: | :--- | :--- | :--- |
| **FE-001** | `[x]` | Install core UI/motion deps & configure CSS tokens + multilingual fonts | `src/app/globals.css`, `Plus Jakarta Sans`, `Barlow Condensed`, `Noto Sans Arabic`, `JetBrains Mono`, `Button`, `Badge`, `gsap`, `lenis`, `three` | `pnpm typecheck`, `pnpm lint`, and `pnpm build` pass |
| **FE-002** | `[x]` | `next-intl` routing (`/fr`, `/ar` RTL, `/en`), proxy & header switcher | `src/i18n/*`, `src/proxy.ts`, `src/messages/{fr,ar,en}.json`, sidebar & header language switchers | Switching FR ↔ AR ↔ EN flips `<html dir="rtl" \| "ltr">` cleanly |
| **FE-003** | `[x]` | Install `recharts`, Better Auth React client, typed API client & Role App Shell + Notifications | `src/lib/auth-client.ts`, `src/lib/api.ts`, `<AppShell />` (Readiness % header pill, `<NotificationBell />` `GET/PATCH /api/notifications`, Student mobile bottom nav) | Logged-in shell fetches live session + Readiness % + unread notifications |

---

## Phase F1 — Public Pages, Roadmaps Directory, 5-Q Demo & Auth
*Goal: Complete the public visitor funnel so zero sidebar/CTA links hit 404.*

| Ticket | Status | Task | Deliverables / Wired Backend APIs | Definition of Done |
| :--- | :---: | :--- | :--- | :--- |
| **FE-101** | `[x]` | IT Roadmaps Directory & `13` Dedicated A-to-Z Roadmap Pages + Streaming Drawer | `/[locale]`, `/[locale]/roadmaps`, `/[locale]/roadmaps/[slug]`, `src/features/landing/it-roadmaps-data.ts` (globally unique freeCodeCamp embeds verified by Vitest) | All 13 IT role/skill pages render symmetric center-spine maps & stream videos in-page |
| **FE-102** | `[x]` | Interactive 5-Question Visitor Demo Quest | `/[locale]/demo` (`GET /api/demo/quest`, `POST /api/demo/quest`) | Visitor completes 5 practical questions, sees instant score breakdown + CTA to sign up |
| **FE-103** | `[x]` | Sign In & Sign Up Screens (Email + Google OAuth) | `/[locale]/login`, `/[locale]/signup` (`/api/auth/[...all]`, max 3 fields per step, role/country/language picker) | Users register/sign in and redirect smoothly by role (`student`/`company`/`mentor`) |
| **FE-104** | `[x]` | Public Specialties, TND Pricing & Partners Pages | `/[locale]/fields`, `/[locale]/pricing`, `/[locale]/partners` (`GET /api/fields`, `GET /api/jobs`) | Clear Free / Annual / Multi-Year + TND micro-pack comparison & partner trust signals |

---

## Phase F2 — Student Onboarding, Job Catalog & Dream Job Setter
*Goal: Guide undecided students to a locked Dream Job goal in 3 quick steps.*

| Ticket | Status | Task | Deliverables / Wired Backend APIs | Definition of Done |
| :--- | :---: | :--- | :--- | :--- |
| **FE-201** | `[x]` | 3-Step Mobile Onboarding + 6-Q Interest Quiz + PDF CV Import | `/[locale]/onboarding` (`POST /api/student/onboarding`, `/quiz`, `POST /api/student/cv/import`) | Strict max 3 fields/step; supports both quiz discovery & PDF CV skill extraction |
| **FE-202** | `[x]` | Job Catalog, Filters, Job Detail & Dream Job Goal Setter | `/[locale]/jobs`, `/[locale]/jobs/[slug]` (`GET /api/jobs`, `/api/jobs/[slug]`, `POST /api/student/goal`) | Salary TND, demand %, remote filter, 1-click *"Make Dream Job"* + backup roles |

---

## Phase F3 — Student Cockpit, Quests, Adaptive AI Examiner & Gap Report
*Goal: Core evaluation engine — prove skills with quests & AI interviews, rank gaps, compute Readiness %.*

| Ticket | Status | Task | Deliverables / Wired Backend APIs | Definition of Done |
| :--- | :---: | :--- | :--- | :--- |
| **FE-301** | `[x]` | Student Dashboard Cockpit | `/[locale]/dashboard` (`GET /api/student/readiness`, `/goal`, `/quests`, `/roadmap`, `/internships`) | Goal & Readiness % header, Next Quest `+XP`, Recharts Skill Radar, Term Roadmap, Top Internships |
| **FE-302** | `[x]` | Quest World Map & Timed Practical Quest Runner | `/[locale]/quests`, `/[locale]/quests/[id]` (`GET /api/quests`, `POST /api/quests/start`, `/submit`) | Skill islands map + timed MCQ/debugging/short-answer runner with tab/paste telemetry |
| **FE-303** | `[x]` | Coursera-Style 3-Turn Adaptive AI Examiner & Mock Interview UI | `/[locale]/examiner` (`POST /api/examiner/start`, `/turn`, `/finish`) | Conversational 3-turn exam & paid Mock Interview room with live follow-up probing |
| **FE-304** | `[x]` | Attempt Result Screen & Ranked Gap Report ("Fix It" CTA) | `/[locale]/results/[attemptId]`, `/[locale]/gaps` (`GET /api/student/readiness`, `GET /api/student/gaps`) | Before/after radar, `AI-assessed` + `Integrity Score` badges, ranked missing skills → `/roadmap` |

---

## Phase F4 — Personal Roadmap, Internships, Portfolio & TND Checkout
*Goal: Close gaps, prove work, export PDF CV, and unlock internship applications at 70% Readiness.*

| Ticket | Status | Task | Deliverables / Wired Backend APIs | Definition of Done |
| :--- | :---: | :--- | :--- | :--- |
| **FE-401** | `[ ]` | Personalized Semester Roadmap, Embedded Videos & Cert Upload | `/[locale]/roadmap` (`GET/PATCH /api/student/roadmap`, `/upload-url`, `GET /api/courses/[id]/redirect`) | Gap-linked semester plan, in-page video lessons, MinIO cert upload → **"Mark Done → Retest"** |
| **FE-402** | `[ ]` | Free Internship Explorer (List/Map + 70% Gate) & Application Tracker | `/[locale]/internships`, `/[locale]/applications` (`GET /api/internships`, `/apply`, `/student/applications`, `/applications/[id]/messages`, `/slots`) | Free browse for all; `70%` unlock CTA; live company chat & interview slot picker |
| **FE-403** | `[ ]` | Portfolio, Projects Upload, Public CV Page & Multi-Year History | `/[locale]/portfolio`, `/[locale]/u/[slug]`, `/[locale]/history` (`/api/student/portfolio`, `/slug`, `/projects`, `/upload-url`, `/cv/export`, `/history`, `/api/public/portfolio/[slug]`) | `AI-assessed` vs `Mentor-verified` seals, MinIO projects, 1-click PDF CV download, year timeline |
| **FE-404** | `[ ]` | Job Simulations & Konnect / Flouci / ClickToPay Checkout | `/[locale]/simulations`, `/[locale]/checkout` (`GET/POST /api/simulations`, `/submit`, `POST /api/payments/checkout`) | Students complete company tasks for badges and purchase TND plans/micro-packs |

---

## Phase F5 — Company B2B Portal (Hiring, Candidates & Simulations)
*Goal: Let Tunisian & remote employers define catalog skills, filter verified candidates, and hire.*

| Ticket | Status | Task | Deliverables / Wired Backend APIs | Definition of Done |
| :--- | :---: | :--- | :--- | :--- |
| **FE-501** | `[ ]` | Company Dashboard, Profile & AI JD Offer Builder | `/[locale]/company`, `/company/profile`, `/company/offers` (`/api/company/profile`, `/offers`, `/extract-skills`) | Paste raw JD → AI extracts catalog skills → publish offer in 1 click |
| **FE-502** | `[ ]` | Candidate Explorer & ATS Kanban Pipeline + Interview Slots | `/[locale]/company/candidates`, `/company/pipeline` (`/api/company/candidates`, `/applications/[id]/stage`, `/messages`, `/slots`) | Filter by Readiness %, `Integrity Score` & verified skills; `Applied → Hired` pipeline |
| **FE-503** | `[ ]` | Company Micro-Simulations Studio & Placement Billing | `/[locale]/company/simulations`, `/company/billing` (`/api/company/simulations`, `/api/payments/checkout`) | Publish 2–4h simulations and view sponsored/placement invoices |

---

## Phase F6 — Mentor & University Institutional Portals
*Goal: Human verification (`Mentor-verified`), student Q&A, mentor earnings, and university cohort tracking.*

| Ticket | Status | Task | Deliverables / Wired Backend APIs | Definition of Done |
| :--- | :---: | :--- | :--- | :--- |
| **FE-601** | `[ ]` | Mentor Review Queue, Q&A Inbox, Earnings & Student Q&A Board | `/[locale]/mentor`, `/mentor/reviews/[id]`, `/mentor/questions`, `/mentor/earnings`, `/[locale]/mentors/qa` (`/api/mentor/*`, `/api/questions/*`) | Inspect MinIO artifacts, upgrade skills to `Mentor-verified`, answer Q&A, track TND payouts |
| **FE-602** | `[ ]` | University Career Center Analytics & Seat Management | `/[locale]/university`, `/university/students` (`GET /api/university/analytics`, `GET/POST /api/university/members`) | Cohort avg readiness, internship-ready counts, and student email seat invites |

---

## Phase F7 — Admin Panel & Production QA
*Goal: Full platform operations (CMS, course sync, revenue/payouts, funnel analytics) + mobile/RTL polish.*

| Ticket | Status | Task | Deliverables / Wired Backend APIs | Definition of Done |
| :--- | :---: | :--- | :--- | :--- |
| **FE-701** | `[ ]` | Admin Taxonomy CMS, Course Sync & AI Prompts Workbench | `/[locale]/admin/content`, `/admin/courses` (`/api/admin/fields`, `/jobs`, `/skills`, `/quests`, `/prompts`, `/courses`, `/courses/sync`) | Toggle fields (`Accounting`), edit ESCO URIs & AI grading prompts, trigger course sync |
| **FE-702** | `[ ]` | Admin Overview, Users, Universities & Finance Console | `/[locale]/admin`, `/admin/users`, `/admin/finance` (`/api/admin/analytics`, `/users`, `/universities`, `/invoices`, `/mentor-payouts`, `/api/health`) | Screen drop-off funnel charts, user/partner moderation, settle invoices & mentor payouts |
| **FE-703** | `[ ]` | Funnel Telemetry, Mobile `375px` & Arabic RTL Final Audit | `POST /api/analytics/events`, responsive `375px`/`768px`/`1440px` + `ar` RTL sweep | Zero horizontal overflow, zero broken RTL layouts, `typecheck`/`lint`/`build`/`test` green |
