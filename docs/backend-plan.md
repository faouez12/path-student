# Master Backend Plan & Ticket Tracker

**Architecture:** Unified Next.js (App Router + TypeScript) + Self-Hosted PostgreSQL (Drizzle ORM) + Self-Hosted Redis (Timers, Cache, Rate Limits, BullMQ) + Self-Hosted MinIO (S3 Storage) + Better Auth + Vercel AI SDK.

**Status Legend:** `[x]` Done · `[~]` In Progress · `[ ]` Todo

---

## Phase B0 — Infrastructure & Runtime Core
*Goal: Containers, environment validation, and verified client connections for Postgres, Redis, and MinIO.*

| Ticket | Status | Task | Files / Deliverables | Definition of Done |
| :--- | :---: | :--- | :--- | :--- |
| **BE-001** | `[x]` | Initialize Next.js 16 + TypeScript + pnpm + core backend packages | `package.json`, `pnpm-workspace.yaml` | `pnpm typecheck` and `pnpm lint` pass |
| **BE-002** | `[x]` | Docker Compose self-hosted stack (`postgres`, `redis`, `minio`) | `docker-compose.yml`, `.env`, `.env.example` | All 3 containers running & healthy |
| **BE-003** | `[x]` | Env Zod validation + Postgres/Drizzle, Redis, MinIO singletons + health endpoint | `src/server/env.ts`, `src/server/db/index.ts`, `src/server/redis/index.ts`, `src/server/storage/index.ts`, `src/app/api/health/route.ts` | `GET /api/health` returns `200` confirming PG + Redis + MinIO connectivity |

---

## Phase B1 — PostgreSQL Schema & Seed Taxonomy (Drizzle ORM)
*Goal: One canonical relational database supporting all 5 user types, 3+ fields (IT, Management, Economics, Accounting-ready), practical quests, internships, and payments.*

| Ticket | Status | Task | Tables / Deliverables | Definition of Done |
| :--- | :---: | :--- | :--- | :--- |
| **BE-101** | `[x]` | Career taxonomy tables | `fields`, `jobs`, `job_backups`, `skills`, `job_skills` | Supports required skill levels (1–5), weights, and `fr`/`ar`/`en` localized fields |
| **BE-102** | `[x]` | Users, Auth & role profiles | `users`, `sessions`, `accounts`, `student_profiles`, `company_profiles`, `mentor_profiles`, `subscriptions` | Supports roles (`student`, `company`, `mentor`, `admin`) & plans (`free`, `annual`, `multi_year`, `micro_pack`) |
| **BE-103** | `[x]` | Quests, practical grading & roadmaps | `quests`, `quest_tasks`, `quest_attempts`, `task_submissions`, `user_skill_scores`, `courses`, `roadmap_items` | `user_skill_scores` distinguishes `ai_assessed` vs `mentor_verified`, XP, streaks |
| **BE-104** | `[x]` | Internships, ATS pipeline & Mentor reviews | `internships`, `internship_skills`, `applications`, `mentor_reviews`, `mentor_questions` | Application stages: `applied → shortlisted → interview → intern → hired` |
| **BE-105** | `[x]` | Payments, B2B invoices & analytics | `payment_transactions`, `company_invoices`, `analytics_events`, `notification_logs` | Tracks Konnect/Flouci TND refs, idempotency keys, and drop-off funnel events |
| **BE-106** | `[x]` | Drizzle config, initial migration & seed script | `drizzle.config.ts`, `src/server/db/seed.ts`, `src/server/db/seed-data.ts`, `docs/phase-2-skills-matrix.md` | `pnpm db:push` + `pnpm db:seed` populates IT, Management & Economics baseline data idempotently |

---

## Phase B2 — Auth, RBAC, Plan Gates & Security
*Goal: Enforce role access, subscription entitlements, and abuse protection server-side.*

| Ticket | Status | Task | Files / Deliverables | Definition of Done |
| :--- | :---: | :--- | :--- | :--- |
| **BE-201** | `[x]` | Better Auth setup with Drizzle + Redis session store | `src/server/auth/index.ts`, `src/app/api/auth/[...all]/route.ts` | Email/password & Google OAuth work; role attached to session |
| **BE-202** | `[x]` | Server-side RBAC & Plan Entitlement guards | `src/server/auth/guards.ts`, `src/server/services/entitlements.ts`, `src/server/http/errors.ts` | Clean helpers: `requireRole()`, `getStudentEntitlements()`, `assertInternshipApplyEligible()` |
| **BE-203** | `[x]` | Redis sliding-window rate limiter | `src/server/redis/rate-limit.ts` | Protects auth, visitor demo quest, and LLM grading endpoints |

---

## Phase B3 — Visitor & Student Discovery APIs
*Goal: Fast cached catalog, 5-question demo, 3-step onboarding, and Dream Job selection.*

| Ticket | Status | Task | Endpoints / Services | Definition of Done |
| :--- | :---: | :--- | :--- | :--- |
| **BE-301** | `[x]` | Public Fields & Job Catalog APIs (Redis-cached) | `GET /api/fields`, `GET /api/jobs`, `GET /api/jobs/[slug]` | Filters by field, country, remote, difficulty; returns localized content |
| **BE-302** | `[x]` | Visitor 5-question demo quest | `GET/POST /api/demo/quest` | Scores 5-question sample per field without requiring signup |
| **BE-303** | `[x]` | 3-step Student onboarding endpoint | `GET/PATCH /api/student/onboarding` | Saves language (`fr`/`ar`/`en`), country, level (Bac/Uni), interests, specialty |
| **BE-304** | `[x]` | Dream Job goal + backup jobs engine | `GET/POST /api/student/goal` | Free tier enforces 1 active dream job; returns suggested backup jobs |

---

## Phase B4 — Practical AI Quest Engine, Readiness % & Roadmaps
*Goal: Timed practical mini-tasks (no pure trivia), AI grading, Readiness % math, Gap Report, and Retest loop.*

| Ticket | Status | Task | Endpoints / Services | Definition of Done |
| :--- | :---: | :--- | :--- | :--- |
| **BE-401** | `[x]` | Timed Quest session & Redis anti-cheat lock | `GET /api/quests`, `POST /api/quests/start`, `src/server/redis/quest-timer.ts` | Server enforces task time limits & prevents duplicate replay submissions |
| **BE-402** | `[x]` | Hybrid Practical Grader (Deterministic + AI SDK) | `POST /api/quests/[attemptId]/submit`, `src/server/services/quest-grader.ts` | Grades debugging/case/spreadsheet/FR-EN tasks via structured rubric → `ai_assessed` |
| **BE-403** | `[x]` | Readiness % & Gap Report calculation service | `src/server/services/readiness.ts`, `GET /api/student/readiness`, `GET /api/student/gaps` | Deterministic weighted readiness %, radar breakdown, ranked gaps, backup triggers on low score |
| **BE-404** | `[x]` | Roadmap scheduler & course-to-retest loop | `GET/POST /api/student/roadmap`, `PATCH /api/student/roadmap/[id]`, `src/server/services/roadmap.ts` | Groups short/long courses by semester/year; marking done queues skill retest (`retest_pending`) |
| **BE-405** | `[x]` | Student XP, streaks, badges & CV export | `GET /api/student/portfolio`, `POST /api/student/cv/export`, `src/server/services/pdf-cv.ts` | Generates structured CV PDF stored in MinIO with signed download URL |

---

## Phase B5 — Internships, TND Payments & Company Portal
*Goal: Free internship browsing, 1-click paid apply, Konnect/Flouci TND billing, and full Company ATS.*

| Ticket | Status | Task | Endpoints / Services | Definition of Done |
| :--- | :---: | :--- | :--- | :--- |
| **BE-501** | `[x]` | Internship catalog & live match % engine | `GET /api/internships`, `src/server/services/internship-match.ts` | Free browsing for all students; calculates match % vs student skills, filters by city/remote |
| **BE-502** | `[x]` | Internship application & 70% Readiness / Plan gate | `POST /api/internships/[id]/apply`, `GET /api/student/applications` | Auto-builds profile snapshot; gates 1-click apply & priority matching cleanly |
| **BE-503** | `[x]` | Tunisia payments (Konnect / Flouci / ClickToPay) | `POST /api/payments/checkout`, `POST /api/payments/webhook/[provider]`, `src/server/services/payments.ts` | Handles TND micro-packs, Annual, Multi-year with idempotency |
| **BE-504** | `[x]` | Company offer creation + AI JD-to-Skill mapper | `GET/PUT /api/company/profile`, `GET/POST /api/company/offers`, `POST /api/company/offers/extract-skills`, `src/server/services/jd-skill-mapper.ts` | Company pastes JD → maps to catalog skills → posts offer |
| **BE-505** | `[x]` | Company candidate search, ATS pipeline & hire fee trigger | `GET /api/company/candidates`, `PATCH /api/company/applications/[id]/stage` | Filter by readiness %, verified skills, city; `hired` generates `company_invoice` + success story hook |

---

## Phase B6 — Mentor Verification & Multi-Year History
*Goal: Human credibility layer (`mentor_verified`) and multi-year student retention.*

| Ticket | Status | Task | Endpoints / Services | Definition of Done |
| :--- | :---: | :--- | :--- | :--- |
| **BE-601** | `[x]` | Student project submission + MinIO presigned upload | `POST /api/student/projects/upload-url`, `GET/POST /api/student/projects` | Secure direct-to-MinIO upload + creates pending review item |
| **BE-602** | `[x]` | Mentor review queue & `mentor_verified` upgrade | `GET/PUT /api/mentor/profile`, `GET /api/mentor/reviews`, `POST /api/mentor/reviews/[id]` | Mentor rubric approval upgrades skill proof from `ai_assessed` → `mentor_verified` |
| **BE-603** | `[x]` | Mentor Q&A endpoints | `GET/POST /api/questions`, `POST /api/questions/[id]/answer` | Students ask skill-tagged questions; mentors answer |
| **BE-604** | `[x]` | Multi-year progress snapshots | `src/server/services/history.ts`, `GET /api/student/history` | Preserves annual readiness & skill snapshots for Multi-year plan users |

---

## Phase B7 — Background Workers (BullMQ), Admin CMS & Analytics
*Goal: Automated engagement, admin operations, and platform observability.*

| Ticket | Status | Task | Endpoints / Services | Definition of Done |
| :--- | :---: | :--- | :--- | :--- |
| **BE-701** | `[x]` | BullMQ Redis worker service | `src/server/workers/index.ts`, `src/server/workers/queues.ts`, `src/server/workers/inactivity.ts` | Runs 7-day inactivity nudges (`seven_day_nudge`) via Redis + `notification_logs` |
| **BE-702** | `[x]` | Admin Content, Question Bank & AI Prompt CMS | `/api/admin/fields`, `/jobs`, `/skills`, `/courses`, `/quests`, `/prompts` | Full CRUD guarded by `requireRole(['admin'])` + Redis cache invalidation |
| **BE-703** | `[x]` | Admin Users, Invoices & Funnel Analytics | `POST /api/analytics/events`, `GET /api/admin/analytics`, `/api/admin/users`, `/api/admin/invoices` | Tracks drop-off by screen, popular dream jobs, hire rate, and TND revenue |
