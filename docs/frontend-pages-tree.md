# Complete Application Page Tree & Screen Blueprint

All pages live under `src/app/[locale]/...` with `next-intl` routing supporting **French (`/fr`, default)**, **Arabic (`/ar`, full RTL `dir="rtl"`)**, and **English (`/en`)**.  
Every screen follows the platform UX rules: **mobile-first (`375px+`)**, **max 3 form fields per step/screen**, **1 primary CTA per screen**, **persistent Readiness % + Next Action bar** (for students), **helpful empty states**, and explicit **`AI-assessed`** vs **`Mentor-verified`** trust labels.

---

## 1. Visual Application Tree

```text
/[locale]/ (fr | ar | en)
│
├── 🌐 VISITOR & PUBLIC PAGES (No login required)
│   ├── / ................................. Landing Page (Lazy 3D Hero + Fields + How It Works + Trust Signals)
│   ├── /fields ........................... Specialties Preview (IT, Management, Economics, Accounting*)
│   ├── /pricing .......................... Plans & TND Micro-Packs (Free, Annual, Multi-Year, PFE Prep, Mock Interview)
│   ├── /partners ......................... Partner Companies, Mentors & Universities Showcase
│   ├── /demo ............................. 5-Question Interactive Demo Quest (Visitor trial + Instant Score)
│   ├── /u/[slug] ......................... Public Verified Portfolio & Shareable CV Page
│   ├── /login ............................ Sign In (Email/Password + Google OAuth)
│   └── /signup ........................... Create Account (Email/Google + Language/Country + Role/University)
│
├── 🎓 STUDENT PORTAL (Role: student)
│   ├── /onboarding ....................... 3-Step Onboarding (Level/Country -> 6-Q Quiz or CV Import -> Pick Specialty)
│   ├── /dashboard ........................ Main Cockpit (Goal, Readiness %, Skill Radar, Next Quest, Roadmap, Internships)
│   ├── /jobs ............................. Job Catalog (Cards: Salary, Demand, Remote/Local + Filters)
│   ├── /jobs/[slug] ...................... Job Detail (Daily Tasks, Required Skills Matrix, "Make Dream Job" CTA)
│   ├── /quests ........................... 2.5D Isometric Quest World Map (1 Island per Skill Area + Badges + Streaks)
│   ├── /quests/[id] ...................... Timed Practical Quest Runner (MCQ, Debugging/Case, Short Answer + Telemetry)
│   ├── /examiner ......................... Adaptive 3-Turn AI Examiner & Mock Interview Room
│   ├── /results/[attemptId] .............. Quest / Exam Result (Readiness Delta, Strengths, Skill Badges, Integrity Score)
│   ├── /gaps ............................. Ranked Gap Report (Missing Skills by Importance + "Fix It" Action)
│   ├── /roadmap .......................... Semester/Year Learning Roadmap (Embedded Videos, Cost, Cert Upload, Retest Prompt)
│   ├── /simulations ...................... Forage-Style Company Micro-Simulations (Tasks + Portfolio Artifact Submission)
│   ├── /internships ...................... Free Internship Explorer (List & Location Map + Match % + 70% Apply Gate)
│   ├── /applications ..................... Application Tracker (Pipeline Stage, Company Chat, Interview Slot Picker)
│   ├── /mentors/qa ....................... Mentor Q&A Board (Ask Questions, Browse & Read Verified Answers)
│   ├── /portfolio ........................ Verified Skills, Badges, Projects Uploader, Public Link & PDF CV Export
│   ├── /history .......................... Multi-Year Progress Archive (Year-over-Year Readiness & Skill Growth)
│   └── /checkout ......................... TND Plan & Micro-Pack Checkout (Konnect / Flouci / ClickToPay Flow & Status)
│
├── 🏢 COMPANY PORTAL (Role: company)
│   ├── /company .......................... Company Dashboard (Open Offers, Applicants Count, Hires, Recent Pipeline)
│   ├── /company/profile .................. Company Verification, Logo, Sector & Location Settings
│   ├── /company/offers ................... Manage Offers + Post New Offer (AI JD Skill Extractor + Catalog Picker)
│   ├── /company/candidates ............... Candidate Explorer (Filter by Readiness %, Verified Skills, Language, City)
│   ├── /company/pipeline ................. ATS Kanban Board (Applied -> Shortlisted -> Interview -> Intern -> Hired)
│   │   └── (Drawer/Sub-view) ............. Candidate Profile, Chat Messages & Propose Interview Time Slots
│   ├── /company/simulations .............. Create & Manage Company Micro-Simulations
│   └── /company/billing .................. Placement Fees, Sponsored Offers & Invoices
│
├── 🧑‍🏫 MENTOR PORTAL (Role: mentor)
│   ├── /mentor ........................... Mentor Review Queue (Pending Student Projects & Skill Validation Requests)
│   │   └── /mentor/reviews/[id] .......... Detailed Project Review & Skill Validation Decision Screen
│   ├── /mentor/questions ................. Student Q&A Inbox (Answer Open Questions by Specialty)
│   └── /mentor/earnings .................. Validation Payout Ledger & Mentor Profile Settings
│
├── 🏛️ UNIVERSITY CAREER CENTER PORTAL (Role: university_admin)
│   ├── /university ....................... Cohort Analytics Dashboard (Readiness Avg, Placement Rate, Top Gaps)
│   └── /university/students .............. Cohort Members List, Invite Management & Institutional License Status
│
└── ⚙️ ADMIN PANEL (Role: admin)
    ├── /admin ............................ Executive Overview & Funnel Analytics (Drop-off by Screen, Top Jobs, Hire Rate)
    ├── /admin/content .................... Taxonomy CMS (Fields Toggle, Jobs, Skills, ESCO URIs, Quests & AI Prompts)
    ├── /admin/courses .................... Curated Course Catalog + External Sync (YouTube, MS Learn, Udemy, Coursera, UVT)
    ├── /admin/users ...................... User & Partner Directory (Students, Companies, Mentors, Universities Moderation)
    └── /admin/finance .................... Plans, Student TND Payments, Company Invoices & Mentor Payout Approval
```

> `*` **Accounting** is toggleable in `/admin/content` (MVP focuses on IT, Management, Economics, and Accounting can be enabled when ready).

---

## 2. Detailed Page-by-Page Breakdown

### Area A — Visitor & Public Pages (`/[locale]/...`)

| Page Route | Ticket | Purpose & Core UI Elements | Form / UX Rules | API Endpoints Wired |
| :--- | :--- | :--- | :--- | :--- |
| `/[locale]` | `FE-101` | **Landing Page**: Value proposition (*"Know exactly what to learn for your dream job"*), lazy-loaded interactive 3D Hero (`React Three Fiber` with static fallback on `saveData`/reduced motion), 4 specialty cards, 3-step explanation, partner logos, success stories (`Mentor-verified` trust badges). | 1 primary CTA (*"Try 5-Question Demo"* or *"Get Started"*); mobile-first stack. | `GET /api/fields` |
| `/[locale]/fields` | `FE-102` | **Specialties Preview**: Browse active fields (IT, Management, Economics, Accounting) and preview sample jobs & market demand before signing up. | Filter chips; 1 primary CTA (*"Pick this path"* -> `/signup`). | `GET /api/fields`, `GET /api/jobs` |
| `/[locale]/pricing` | `FE-102` | **Pricing & TND Micro-Packs**: Clear comparison of **Free**, **Annual**, **Multi-Year** plans plus TND micro-packs (`PFE Prep`, `Mock Interview`) with Konnect / Flouci / ClickToPay badges. | Clear feature matrix; 1 primary CTA per tier. | Navigates to `/[locale]/checkout` |
| `/[locale]/partners` | `FE-102` | **Partners Showcase**: Partner companies hiring interns, verified mentors, and partner Tunisian universities. | Trust-first layout; separate B2B CTA (*"Hire Verified Talent"* -> `/signup`). | `GET /api/internships` (public preview metadata) |
| `/[locale]/demo` | `FE-103` | **5-Question Demo Quest**: Visitor samples 5 interactive questions without logging in, gets instant readiness preview + conversion prompt to save progress. | Max 1 question per card; 1 primary CTA (*"Submit Answer"* / *"Save My Score"*). | `GET /api/demo/quest`, `POST /api/demo/quest` |
| `/[locale]/u/[slug]` | `FE-403` | **Public Portfolio & CV**: Shareable public profile showing verified skills (`AI-assessed` vs `Mentor-verified` badges), badges, submitted projects, and simulations. | Read-only public page; clean printable layout. | `GET /api/public/portfolio/[slug]` |
| `/[locale]/login` | `FE-103` | **Sign In**: Email/password login + Google OAuth button + forgot/switch language link. | **2 fields** (Email, Password); 1 primary CTA. | `POST /api/auth/[...all]` |
| `/[locale]/signup` | `FE-103` | **Sign Up**: Choose Email/Google, Account Type (`Student` / `Company` / `Mentor`), Country & Language (`FR`/`AR`/`EN`). | Max **3 fields** per screen step; 1 primary CTA. | `POST /api/auth/[...all]` |

---

### Area B — Student Portal (`/[locale]/...`, Role: `student`)

| Page Route | Ticket | Purpose & Core UI Elements | Form / UX Rules | API Endpoints Wired |
| :--- | :--- | :--- | :--- | :--- |
| `/[locale]/onboarding` | `FE-201` | **3-Step Onboarding Wizard**: Step 1 (Education level: Bac / Uni Year, Country, University code if any) -> Step 2 (6-question Interest Quiz **or** upload existing PDF CV for instant parsing) -> Step 3 (Pick specialty & view top suggested jobs). | Strict **max 3 fields per step**; progress bar; 1 primary CTA per step. | `POST /api/student/onboarding`, `POST /api/student/onboarding/quiz`, `POST /api/student/cv/import`, `GET /api/fields`, `GET /api/jobs` |
| `/[locale]/dashboard` | `FE-301` | **Student Dashboard (Cockpit)**: Mirrors the target layout — Top Goal & Readiness % progress bar, **Next Quest** card (`Start +50 XP`), **Skill Radar Chart** (`Recharts`), **Roadmap This Term** checklist, and **Internships For You** top matches. Helpful empty states if no test taken yet (*"Take your first quest"*). | Persistent Readiness % + 1 primary CTA (*"Start Next Quest"*). | `GET /api/student/readiness`, `GET /api/student/goal`, `GET /api/quests`, `GET /api/student/roadmap`, `GET /api/internships` |
| `/[locale]/jobs` | `FE-202` | **Job Catalog**: Browse all jobs with salary range (TND/remote), market demand level, remote/local tag, difficulty badge, and filters (Field, Country, Remote, Difficulty). | Clean card grid; filter drawer on mobile (`375px`). | `GET /api/jobs`, `GET /api/fields` |
| `/[locale]/jobs/[slug]` | `FE-202` | **Job Detail & Dream Job Setter**: Daily responsibilities, required skills & target proficiency levels, career path overview, and suggested backup jobs. | 1 primary CTA (*"Make this my Dream Job"*). | `GET /api/jobs/[slug]`, `POST /api/student/goal`, `GET /api/student/goal` |
| `/[locale]/quests` | `FE-302` | **2.5D Isometric Quest World Map**: Interactive skill islands per specialty (with static accessible fallback on reduced motion), XP counter, streak flame, earned badges, and lock/unlock state per skill. | Visual world progression; 1 primary CTA (*"Enter Next Island"*). | `GET /api/quests`, `GET /api/student/readiness` |
| `/[locale]/quests/[id]` | `FE-302` | **Timed Practical Quest Runner**: Supports MCQ, live code/case debugging, short answer, and FR/EN language tasks. Tracks countdown timer & integrity telemetry (focus/paste signals). | Distraction-free focus layout; 1 primary CTA (*"Submit Quest"*). | `POST /api/quests/start`, `POST /api/quests/[attemptId]/submit` |
| `/[locale]/examiner` | `FE-303` | **Adaptive 3-Turn AI Examiner & Mock Interview**: Interactive Coursera-style AI examiner session (`skill_exam` or paid `mock_interview` pack). Presents scenario/question, adapts follow-ups across 3 turns, and scores live. | Turn-by-turn conversational interface; clear rubric & timer. | `POST /api/examiner/start`, `POST /api/examiner/[sessionId]/turn`, `POST /api/examiner/[sessionId]/finish` |
| `/[locale]/results/[attemptId]` | `FE-304` | **Quest / Exam Result Screen**: Updated Readiness %, before/after radar comparison, XP & badges unlocked, strengths/weaknesses, `AI-assessed` tag, `Integrity Score`, and encouraging backup job suggestions if score is low. | Celebration or encouraging tone; 1 primary CTA (*"View Gap Report"*). | `GET /api/student/readiness`, `GET /api/student/gaps` |
| `/[locale]/gaps` | `FE-304` | **Ranked Gap Report**: Lists missing or weak skills ordered by impact on Dream Job readiness (including FR/EN communication and AI-assisted workflow gaps). | Each gap has a direct **"Fix it"** button linking to curated courses in `/roadmap`. | `GET /api/student/gaps` |
| `/[locale]/roadmap` | `FE-401` | **Learning Roadmap**: Timeline grouped by semester/year with short courses (`1–4 wks`), long courses (`2–6 mos`), and certificates. Shows Free vs Paid cost, provider, **embedded privacy-enhanced YouTube lessons**, tracked external clicks, certificate upload (`MinIO` presigned URL), and **"Mark Done -> Retest Skill"** loop. | Helpful empty state (*"Take your first test to build your roadmap"*); 1 primary CTA per item. | `GET /api/student/roadmap`, `PATCH /api/student/roadmap/[id]`, `POST /api/student/roadmap/upload-url`, `GET /api/courses`, `GET /api/courses/[id]/redirect` |
| `/[locale]/simulations` | `FE-404` | **Forage-Style Job Simulations**: Real company micro-tasks students can complete for free to prove practical ability and add portfolio deliverables. | Step-by-step task brief + deliverable submission (max 3 fields). | `GET /api/simulations`, `POST /api/simulations/[id]/submit` |
| `/[locale]/internships` | `FE-402` | **Internships Explorer (Free to Browse)**: List + interactive city/location map view, match score % per offer, and filters. Shows clear lock badge on 1-click apply if Readiness `< 70%` or Free plan limit applies, with next action to reach 70%. | Always browseable for free; 1 primary CTA (*"Apply with Auto-Profile"* or *"Reach 70% Readiness"*). | `GET /api/internships`, `POST /api/internships/[id]/apply`, `GET /api/student/readiness` |
| `/[locale]/applications` | `FE-402` | **Application Tracker & Interviews**: Status stepper (`Applied -> Shortlisted -> Interview -> Intern -> Hired`), direct company messaging thread, and interactive interview time-slot confirmation. | Clean mobile timeline; unread indicator synced with header bell. | `GET /api/student/applications`, `GET/POST /api/applications/[id]/messages`, `GET/PATCH /api/applications/[id]/slots` |
| `/[locale]/mentors/qa` | `FE-601` | **Student <-> Mentor Q&A**: Students ask career/technical questions (max 3 fields: Specialty, Title, Question) and browse mentor-answered threads. | Filter by specialty; verified mentor answer badge. | `GET /api/questions`, `POST /api/questions` |
| `/[locale]/portfolio` | `FE-403` | **Portfolio & CV Builder**: Displays `AI-assessed` vs `Mentor-verified` skills, badges, project uploads (`MinIO` presigned URL + GitHub/demo link), custom `/u/[slug]` toggle, and **1-click Exportable PDF CV**. | Max 3 fields when adding a project; 1 primary CTA (*"Export PDF CV"*). | `GET /api/student/portfolio`, `PATCH /api/student/portfolio/slug`, `GET/POST /api/student/projects`, `POST /api/student/projects/upload-url`, `GET /api/student/cv/export` |
| `/[locale]/history` | `FE-403` | **Multi-Year History Archive**: Year-over-year readiness timeline, past dream jobs, historical quest attempts, and skill growth charts (Multi-Year plan highlight). | Empty/upgrade prompt for Free/Annual users with historical preview. | `GET /api/student/history` |
| `/[locale]/checkout` | `FE-404` | **TND Plan & Micro-Pack Checkout**: Select `Annual`, `Multi-Year`, `PFE Prep`, or `Mock Interview` pack, choose Konnect / Flouci / ClickToPay, initiate checkout, and view live payment confirmation status. | Max 2 steps; clear TND price breakdown. | `POST /api/payments/checkout` (webhook `/api/payments/webhook/[provider]` updates entitlement) |

---

### Area C — Company Portal (`/[locale]/company/...`, Role: `company`)

| Page Route | Ticket | Purpose & Core UI Elements | Form / UX Rules | API Endpoints Wired |
| :--- | :--- | :--- | :--- | :--- |
| `/[locale]/company` | `FE-501` | **Company Dashboard**: KPI cards (Open Offers, Total Applicants, Shortlisted, Hired), quick link to top-matching candidates, and recent pipeline activity. | 1 primary CTA (*"Post Internship / Job"*). | `GET /api/company/offers`, `GET /api/company/candidates`, `GET /api/company/profile` |
| `/[locale]/company/profile` | `FE-501` | **Company Profile & Verification**: Edit company name, city, industry, logo, and view partner verification status. | Split into compact sections (max 3 fields per group). | `GET /api/company/profile`, `PATCH /api/company/profile` |
| `/[locale]/company/offers` | `FE-501` | **Offer Manager & AI JD Skill Mapper**: List open/closed offers + create/edit offer. Paste a raw Job Description into **"Extract Skills with AI"** to auto-select catalog skills & required levels. | Catalog-based skill matching (ensures accurate student readiness match). | `/api/company/offers`, `/api/company/offers/extract-skills`, `/api/jobs` |
| `/[locale]/company/candidates` | `FE-502` | **Candidate Explorer**: Browse & filter verified students by minimum **Readiness %**, catalog skills (`AI-assessed` / `Mentor-verified`), language proficiency (FR/AR/EN), and city. Inspect full portfolio & test history in side drawer. | Clean filter bar + candidate cards with match breakdown. | `GET /api/company/candidates`, `GET /api/public/portfolio/[slug]` |
| `/[locale]/company/pipeline` | `FE-502` | **ATS Hiring Pipeline**: Kanban/list workflow (`Applied -> Shortlisted -> Interview -> Intern -> Hired`). Selecting a candidate opens their verified profile, 1-on-1 message thread, and **Interview Time-Slot Proposer**. Marking `Hired` triggers placement tracking & fee ledger. | Drag/button stage transition; confirmation dialog on `Hired`. | `PATCH /api/company/applications/[id]/stage`, `GET/POST /api/applications/[id]/messages`, `GET/POST /api/applications/[id]/slots` |
| `/[locale]/company/simulations` | `FE-503` | **Micro-Simulations Studio**: Publish company-branded Forage-style mini-tasks and review student submissions. | Compact task builder; view candidate completion rate. | `GET /api/company/simulations`, `POST /api/company/simulations` |
| `/[locale]/company/billing` | `FE-503` | **Company Billing & Placement Invoices**: View sponsored offer status, placement fee invoices (upon intern hire), and payment history. | Download/pay invoice status table. | `GET /api/company/profile`, `POST /api/payments/checkout` |

---

### Area D — Mentor Portal (`/[locale]/mentor/...`, Role: `mentor`)

| Page Route | Ticket | Purpose & Core UI Elements | Form / UX Rules | API Endpoints Wired |
| :--- | :--- | :--- | :--- | :--- |
| `/[locale]/mentor` | `FE-601` | **Mentor Review Queue**: List of pending student project submissions and skill validation requests filtered by specialty, showing urgency & payout reward. | Helpful empty state when queue is clear; 1 primary CTA (*"Start Review"*). | `GET /api/mentor/reviews`, `GET /api/mentor/profile` |
| `/[locale]/mentor/reviews/[id]` | `FE-601` | **Project & Skill Validation Screen**: Inspect student project artifacts (`MinIO` files/links) + AI pre-assessment score, write rubric feedback, and approve/reject to upgrade skill badge to **`Mentor-verified`**. | Max 3 inputs (Verified Status, Rubric Feedback, Skill Rating); 1 primary CTA (*"Submit Verification"*). | `GET /api/mentor/reviews/[id]`, `PATCH /api/mentor/reviews/[id]` |
| `/[locale]/mentor/questions` | `FE-601` | **Mentor Q&A Inbox**: View unanswered student questions in mentor's specialties and publish concise guidance answers. | Filter `Unanswered` / `Answered`; inline answer composer. | `GET /api/questions`, `POST /api/questions/[id]/answer` |
| `/[locale]/mentor/earnings` | `FE-601` | **Earnings Ledger & Profile**: Track completed validations, pending/paid payout batches (TND), and edit mentor bio, specialties, and hourly/per-review availability. | Clear ledger table + payout status badges. | `GET /api/mentor/earnings`, `GET/PATCH /api/mentor/profile` |

---

### Area E — University Career Center Portal (`/[locale]/university/...`, Role: `university_admin`)

| Page Route | Ticket | Purpose & Core UI Elements | Form / UX Rules | API Endpoints Wired |
| :--- | :--- | :--- | :--- | :--- |
| `/[locale]/university` | `FE-602` | **Cohort Analytics Dashboard**: Aggregated readiness score distribution across enrolled students, top missing skills (curriculum insight), PFE/internship placement rate, and license utilization. | Visual charts (`Recharts`) + clean KPI strip. | `GET /api/university/analytics` |
| `/[locale]/university/students` | `FE-602` | **Cohort Students & License Seats**: View enrolled students, track individual readiness milestones, and invite/add student emails to the university institutional plan. | Search + add student invite (1–2 fields). | `GET /api/university/members`, `POST /api/university/members` |

---

### Area F — Admin Panel (`/[locale]/admin/...`, Role: `admin`)

| Page Route | Ticket | Purpose & Core UI Elements | Form / UX Rules | API Endpoints Wired |
| :--- | :--- | :--- | :--- | :--- |
| `/[locale]/admin` | `FE-702` | **Executive Overview & Funnel Analytics**: Conversion funnel & screen drop-off rates, most popular dream jobs, hire rate, and live platform health monitor. | Clean funnel chart + live system check badge. | `GET /api/admin/analytics`, `GET /api/health` |
| `/[locale]/admin/content` | `FE-701` | **Taxonomy, Quests & AI Prompts CMS**: Tabbed workbench for **Fields** (enable/disable `Accounting`, etc.), **Jobs**, **Skills** (including **ESCO URIs & aliases**), **Question Bank / Quests**, and **AI Examiner / Grading Prompts**. | Tabbed CRUD tables + side edit drawers (keeps screens uncluttered). | `GET/POST/PATCH /api/admin/fields`, `GET/POST/PATCH /api/admin/jobs`, `GET/POST/PATCH /api/admin/skills`, `GET/POST/PATCH /api/admin/quests`, `GET/POST/PATCH /api/admin/prompts` |
| `/[locale]/admin/courses` | `FE-701` | **Curated Courses & External Sync**: Add/tag courses by skill, price (`Free`/`Paid`), provider, and YouTube embed ID; trigger **1-click External Course Sync** (`YouTube`, `MS Learn`, `Udemy`, `Coursera`, `UVT`). | Table + **"Sync External Courses"** primary action. | `GET/POST/PATCH /api/admin/courses`, `POST /api/admin/courses/sync` |
| `/[locale]/admin/users` | `FE-702` | **Users, Partners & Universities Moderation**: Search/filter/verify Students, Companies, Mentors, and institutional University partners; handle reports & account roles. | Role filter tabs + quick verify/suspend actions. | `GET/PATCH /api/admin/users`, `GET/POST/PATCH /api/admin/universities` |
| `/[locale]/admin/finance` | `FE-702` | **Plans, Invoices & Mentor Payouts**: Monitor Student TND subscriptions/micro-packs, generate/mark Company placement invoices as paid, and approve **Mentor Payout batches**. | 3 sub-tabs: `Student Revenue`, `Company Invoices`, `Mentor Payouts`. | `GET/PATCH /api/admin/invoices`, `GET/PATCH /api/admin/mentor-payouts` |

---

## 3. Shared Chrome & Global UI Components (Across All Logged-In Pages)

1. **Global Header (`<AppHeader />`)**:
   - Logo + Role-specific top links (mobile bottom nav bar on `< 768px` for Student core tabs: `Dashboard`, `Jobs`, `Quests`, `Roadmap`, `Internships`).
   - Persistent **Language Switcher (`FR` / `AR` / `EN`)** triggering RTL/LTR layout automatically.
   - **Notification Bell (`<NotificationBell />`)** wired to `GET/PATCH /api/notifications`.
   - **Student Readiness Pill**: Always visible in Student header showing `Goal + Readiness %` and next action shortcut.
2. **Global Funnel Telemetry Hook (`useAnalytics`)**:
   - Silently reports key screen transitions and drop-off events to `POST /api/analytics/events` (respecting user privacy).
3. **3D & Motion Budget Rules**:
   - Only `/[locale]` Hero uses lazy-loaded `React Three Fiber` (`next/dynamic` `{ ssr: false }`).
   - `/[locale]/quests` uses lightweight **2.5D Isometric SVG / CSS** islands.
   - Both automatically fall back to static lightweight visuals when `navigator.connection.saveData` is enabled or `prefers-reduced-motion: reduce` is active.

---

## 4. Coverage Summary Against Backend

- **Total Screens / Routes:** **43 distinct page routes** across 6 user portals (Visitor/Public `8`, Student `17`, Company `7`, Mentor `4`, University `2`, Admin `5`).
- **Backend Coverage:** **100% of implemented API endpoints (`67` route files)** are mapped cleanly across UI screens (plus background `/api/payments/webhook/[provider]` and `/api/health`).
