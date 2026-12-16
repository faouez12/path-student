# Backend Market Audit & Enhancement Plan (Phases B8 – B11)

**Purpose:** Compare the current Phase B0–B7 backend against real-world competitors (**Coursera Career Academy**, **Forage**, **Handshake**, **Roadmap.sh**, **TestGorilla**, **Mercor**, **AssessFirst**, **OpenClassrooms**, **ESCO/O*NET**, **GoMyCode / UVT / ANETI**) and define every missing backend capability before building the frontend.

---

## 1. Where "Formations" Come From (Real Sources & APIs)

Right now, `courses` only holds 24 manually seeded rows (`BE-106`) and manual Admin CRUD (`BE-702`). Competitive platforms combine **4 formation pipelines**:

| Source Type | Real Examples | How to Integrate in Backend | Monetization / Cost |
| :--- | :--- | :--- | :--- |
| **Free Tech Catalog APIs** | **Microsoft Learn Catalog API** (free public REST JSON for Azure/BI/AI/Dev), **freeCodeCamp** (open-source GitHub curriculum JSON) | Scheduled BullMQ sync worker pulls modules, learning paths, durations & URLs into `courses` | Free for students; 0 cost, high trust |
| **Global Affiliate Course APIs** | **Udemy Affiliate API v2.0** (`client_id`/`client_secret`), **Coursera Catalog & Affiliate API** | Sync courses & certificates in IT, Management, Excel, Finance + inject affiliate tracking params + track `course_clicks` | Affiliate commission on paid certs |
| **Tunisian & Francophone Public/MOOCs** | **UVT** (Université Virtuelle de Tunis), **ANETI** (state-funded short certified training / FPC / GIZ), **FUN MOOC**, **OpenClassrooms** | Curated sync + Admin tagging by Tunisian academic level & city | Free / state-subsidized for Tunisian students |
| **Local Training Partners (B2B)** | **GoMyCode**, private certified centers in Tunis, Sousse, Sfax | Partner training centers submit local bootcamps/workshops with TND pricing & cohort dates | Listing fee or referral commission |

---

## 2. Competitive Gap Audit (Exists vs Partial vs Missing)

| Capability in Leading Platforms | Benchmark | Current Backend (`B0–B7`) | Exact Gap to Build |
| :--- | :--- | :---: | :--- |
| **Automated Formation Sync & Affiliate Tracking** | Coursera, Udemy, MS Learn, Class Central | **Partial** (manual CRUD only) | Automated sync worker, link health checks, `course_clicks` attribution, local training center listings |
| **Certificate Proof on Roadmap Completion** | Coursera, Forage | **Missing** | Currently `mark_done` accepts trust click; add `certificateUrl` / MinIO proof attachment |
| **Multilingual Taxonomy + Semantic Matching** | **ESCO** (EU 27 languages), O\*NET | **Partial** (24 custom skills) | Map `esco_uri` + skill aliases + `pgvector` embeddings for FR/EN/AR CV & JD matching |
| **Onboarding Interest Quiz Scoring** | **AssessFirst**, Chance | **Partial** (stores `interests[]` only) | Real quiz engine scoring student preferences → recommended field (`IT`/`Management`/`Economics`) & top jobs |
| **Existing CV PDF Import (Skill Seeder)** | Careerflow, Wuzzuf, LinkedIn | **Missing** (export only) | Upload existing CV PDF → parse text & extract initial skills so L3/Master students don't start at 0% |
| **Live LLM Grading + Anti-Cheat Integrity** | **TestGorilla**, Mercor | **Partial** (timer + deterministic fallback) | Wire live Vercel AI SDK grading + **integrity telemetry** (`tabSwitches`, `pasteCount`, `integrityScore`) |
| **AI Mock Interview Simulator** | **Mercor** | **Partial** (`mock_interview_pack` in catalog, no routes) | Multi-turn AI interview session (text/voice via MinIO) scored on clarity, technical depth & FR/EN |
| **Employer Job Simulations** | **Forage** | **Missing** | Partner companies publish 2–4h simulated PFE tasks yielding company-branded badges |
| **Real Email + In-App Notifications** | Handshake, Duolingo | **Partial** (`notification_logs` DB only) | SMTP/Resend email sender + `GET/PATCH /api/notifications` bell for reviews, interviews, nudges |
| **Student ↔ Company Interview Scheduling** | Handshake, Wuzzuf | **Missing** | Once `shortlisted`/`interview`, companies & students need in-app messaging & interview slot booking |
| **Public Shareable Portfolio URL** | Credly, LinkedIn, Roadmap.sh | **Missing** | Public read-only profile (`GET /api/public/portfolio/[slug]`) for LinkedIn & recruiter links |
| **Live Konnect / Flouci Server Verification** | Tunisian Gateways | **Partial** (sandbox flow) | Live REST payment initiation + server-side status verify call on webhook |
| **University / Career Center Portal** | **Handshake** | **Missing** | `universities` + `university_admin` role for institutional licenses & cohort PFE placement analytics |
| **Mentor Payouts / Incentive Ledger** | OpenClassrooms | **Missing** | Track mentor review credits / payouts per verified review so mentors stay active |

---

## 3. Enhanced Backend Roadmap (Phases B8 – B11)

**Status Legend:** `[x]` Done · `[~]` In Progress · `[ ]` Todo

### Phase B8 — Formation Aggregation, Interest Quiz & CV Import
*Goal: Solve "where formations come from", validate course completion, and personalize onboarding.*

| Ticket | Status | Task | Deliverables | Definition of Done |
| :--- | :---: | :--- | :--- | :--- |
| **BE-801** | `[x]` | Formation Sync Engine, Video Embeds & Affiliate Click Tracking | `courses` (`sourceType`, `embedUrl`, `externalId`, `affiliateTag`), `course_clicks`; MS Learn / YouTube embed / affiliate adapters; `GET /api/courses`, `GET /api/courses/[id]/redirect`, `POST /api/admin/courses/sync` | External videos embed cleanly; MS Learn & partner catalogs sync idempotently; outbound clicks tracked |
| **BE-802** | `[ ]` | Roadmap Certificate / Proof Verification | Extend `roadmap_items` (`proofUrl`, `proofArtifactKey`) + `PATCH /api/student/roadmap/[id]` | Students can attach cert URL or MinIO PDF when marking a course done |
| **BE-803** | `[ ]` | Onboarding Interest Quiz Scoring Engine | `GET/POST /api/student/onboarding/quiz` | 6-question interest quiz scores fit across IT, Management, Economics & recommends top 3 jobs |
| **BE-804** | `[ ]` | Existing CV PDF Import & Skill Extractor | `POST /api/student/cv/import` | Parses uploaded PDF CV text, extracts matching catalog skills, and seeds initial `student_profiles` |

### Phase B9 — Live LLM Grading, Anti-Cheat Integrity, Mock Interviews & Job Simulations
*Goal: Make "AI-assessed" scores deeply credible to Tunisian employers and deliver the `mock_interview_pack`.*

| Ticket | Status | Task | Deliverables | Definition of Done |
| :--- | :---: | :--- | :--- | :--- |
| **BE-901** | `[ ]` | Live AI Examiner & Vercel AI SDK Grader | Upgrade `quest-grader.ts` to call OpenAI/Gemini using `ai_prompts` + adaptive follow-up probing + deterministic fallback | Coursera-style AI Examiner grades open/practical answers and asks targeted follow-up checks |
| **BE-902** | `[ ]` | Quest Anti-Cheat Integrity Telemetry | Add `integrityScore`, `telemetry` jsonb (`tabSwitches`, `pasteCount`, `focusLossMs`) to `quest_attempts` | Submit endpoint computes `integrityScore` (`0–100`) and surfaces integrity flags to companies |
| **BE-903** | `[ ]` | AI Mock Interview Simulator (`mock_interview_pack`) | `mock_interviews`, `mock_interview_turns` tables + `POST /api/interviews/start`, `/turn`, `/finish` | Multi-turn role-specific Q&A (3–5 follow-ups) with structured readiness & communication feedback |
| **BE-904** | `[ ]` | Employer Job Simulations ("Forage" Model) | `job_simulations`, `simulation_submissions` + Company create & Student complete routes | Companies publish real micro-projects; completion grants a company-endorsed badge |

### Phase B10 — Notifications, Interview Scheduling, Public Portfolio & Live TND Gateways
*Goal: Complete the hiring loop between students and companies and make TND payments production-ready.*

| Ticket | Status | Task | Deliverables | Definition of Done |
| :--- | :---: | :--- | :--- | :--- |
| **BE-1001** | `[ ]` | Real Email Delivery + In-App Notifications API | `notifications` table, SMTP/Resend adapter, `GET/PATCH /api/notifications` | Triggers notifications on 7-day nudge, mentor approval, and company shortlist/interview |
| **BE-1002** | `[ ]` | Application Messaging & Interview Slot Booking | `application_messages`, `interview_slots` + `/api/applications/[id]/messages`, `/slots` | Companies propose interview times; students confirm; updates application timeline |
| **BE-1003** | `[ ]` | Public Shareable Verified Portfolio Link | `publicSlug` on `student_profiles` + `GET /api/public/portfolio/[slug]` | Safe public endpoint exposing verified skills, badges, and projects (no private email/phone) |
| **BE-1004** | `[ ]` | Live Konnect & Flouci Server-to-Server Adapters | Upgrade `payments.ts` with real Konnect v2 & Flouci REST init + verify calls | Live keys trigger real gateway checkout & verify transaction status server-side before activating |

### Phase B11 — ESCO Semantic Graph, University Portal & Mentor Incentives
*Goal: Scale multilingual matching (FR/AR/EN), B2B2C university adoption, and mentor retention.*

| Ticket | Status | Task | Deliverables | Definition of Done |
| :--- | :---: | :--- | :--- | :--- |
| **BE-1101** | `[ ]` | ESCO URI Mapping & Multilingual Skill Aliases | `escoUri`, `aliases` on `skills`/`jobs` + upgraded JD/CV semantic matching | Handles FR/EN/AR synonyms and international job alignment cleanly |
| **BE-1102** | `[ ]` | University / Career Center Institutional Portal | `universities`, `university_memberships`, `university_admin` role + `/api/university/analytics` | Tunisian universities track cohort readiness % and PFE placement rates |
| **BE-1103** | `[ ]` | Mentor Incentive & Payout Ledger | `mentor_payout_ledger` + `GET /api/mentor/earnings`, `PATCH /api/admin/mentor-payouts` | Credits mentors per completed quality review and lets Admin settle payouts |
