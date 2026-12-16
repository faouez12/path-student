# Design System & UI/UX Architecture (`PathStudent`)

Built from the verified **`ui-ux-pro-max`**, **`frontend-design`**, **`design-system`**, and **`ui-styling`** specifications, grounded directly in the backend taxonomy (`SEED_FIELDS`, `AI-assessed` vs `Mentor-verified` trust tiers, Readiness % gates, and FR/AR/EN locales).

---

## 1. Visual Direction & Anti-Cliché Principles

- **Layout Paradigm:** **Bento Box Grid + Soft UI Evolution** (`rtl_level: full` verified) — crisp modular tiles, generous breathing room on mobile (`375px+`), subtle hairline borders + soft layered depth (`box-shadow` used sparingly), zero generic repetitive gradient cards.
- **Professional Game Feel (Ages 18–22):** Clean XP counters, streak indicators, and 2.5D Quest islands — disciplined and career-focused rather than cartoonish.
- **RTL-First Architecture:** All spacing, borders, and alignment use CSS logical properties (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`) paired with `<html dir="rtl" lang="ar">` when active. Icons representing direction (arrows, chevrons, timelines) mirror cleanly in RTL; charts/radars remain legible across locales.
- **Accessible by Default:** WCAG AA (`>= 4.5:1` text contrast, visible keyboard focus rings, `>= 44x44px` touch targets, `prefers-reduced-motion` + `saveData` 3D fallbacks, never color-only status indicators).

---

## 2. Verification Against Backend Colors & Taxonomy

Inspection of `src/app/globals.css`, `src/server/db/schema/taxonomy.ts`, and `src/server/db/seed-data.ts` confirmed:
- The starter app currently contains only boilerplate `#ffffff` / `#171717` CSS variables.
- The PostgreSQL schema and seed define **4 specialty fields (`it`, `management`, `economics`, `accounting`)**, **skill verification states (`ai_assessed`, `mentor_verified`)**, **readiness thresholds (`< 50%`, `50–69%`, `>= 70%`)**, and **ATS pipeline stages**, rather than hardcoded hex values.
- Therefore, all color tokens live in a clean **3-Layer Token Architecture (Primitive -> Semantic -> Component)** inside `src/app/globals.css`, keyed cleanly to backend slugs and states.

---

## 3. Color Palette (3-Layer Token System)

### 3.1 Core Brand, Surface & Semantic Colors (Stripe × Linear × Emerald Mix)

| Role | Name | Hex | Contrast / Usage Notes |
| :--- | :--- | :--- | :--- |
| **Primary Brand & CTA** | Electric Indigo | `#4F46E5` | Main brand anchor, primary action buttons (`#FFFFFF` text = `6.29:1` AAA/AA pass), active nav pills, focus rings. |
| **Primary Hover** | Deep Indigo | `#4338CA` | Hover/pressed state for primary buttons. |
| **Primary Soft** | Indigo Tint | `#EEF2FF` | Active subtle chips, badge tints, progress track fill. |
| **Secondary** | Stripe Midnight Ink | `#0A2540` | Strong headings, B2B dark buttons, high-authority typography (`#FFFFFF` ink = `15.4:1`). |
| **Action / XP Gold** | Reward Gold | `#F59E0B` | XP streaks, achievement highlights, warm contrast accents (`#0A2540` dark ink on gold). |
| **Background** | Pure Crisp White | `#FFFFFF` | Clean spacious canvas — maximum legibility and zero muddiness. |
| **Subtle Surface** | Cool Ice Tint | `#F6F8FC` | Alternating sections, subtle surface panels, skeleton placeholders. |
| **Card / Surface** | Pure White | `#FFFFFF` | Clean elevated cards with `1px solid #E2E8F0`. |
| **Foreground Ink** | Midnight Ink | `#0A2540` | Primary headings & body copy. |
| **Muted Ink** | Cool Slate | `#475569` | Captions, metadata, timestamps. |
| **Border** | Crisp Hairline | `#E2E8F0` | Architectural hairline rules, card borders (`#CBD5E1` inputs). |
| **3D / Dark Stage** | Linear Obsidian | `#090A0F` | Interactive 3D & GSAP Career Compass frame (`#11131A` card, `#1F2430` border). |
| **Destructive** | Crimson 600 | `#DC2626` | Errors, failed validation, critical missing gap alert. |

### 3.2 Dark Mode Palette (`prefers-color-scheme: dark`)

| Role | Hex | Usage |
| :--- | :--- | :--- |
| **Dark Background** | `#090A0F` | Obsidian midnight canvas. |
| **Dark Card Surface** | `#11131A` | Elevated cards with `1px solid #1F2430`. |
| **Dark Primary** | `#6366F1` | Bright electric indigo for crisp dark-surface contrast. |
| **Dark Foreground** | `#F8FAFC` | Crisp off-white primary text (`#94A3B8` muted text). |

### 3.3 Specialty Identity Tokens (Mapped to Backend `fields.slug`)

| Backend Field `slug` | Accent Hex | Soft Tint | Label / Icon Pair |
| :--- | :--- | :--- | :--- |
| `it` | `#2563EB` (Cobalt Blue) | `#EFF6FF` | IT & Software (`Code2`) |
| `management` | `#4F46E5` (Electric Indigo) | `#EEF2FF` | Management & Operations (`Briefcase`) |
| `economics` | `#10B981` (Emerald) | `#ECFDF5` | Economics & Finance (`TrendingUp`) |
| `accounting` *(admin-toggleable)* | `#F59E0B` (Reward Gold) | `#FFFBEB` | Accounting & Audit (`Calculator`) |

### 3.4 Readiness, Trust & Gamification Tokens

| Concept | Hex | Soft Tint | UI Treatment |
| :--- | :--- | :--- | :--- |
| **Readiness `>= 70%` (Unlocked)** | `#10B981` | `#ECFDF5` | Emerald bar (`#059669` text) + `CheckCircle2` (*"Internships Unlocked"*). |
| **Readiness `50%–69%` (Building)** | `#F59E0B` | `#FFFBEB` | Gold bar + `ArrowUpRight` next step. |
| **Readiness `< 50%` (Encouraging Start)** | `#0EA5E9` | `#F0F9FF` | Sky blue (encouraging, never punishing red) + backup job suggestion. |
| **`Mentor-verified` Badge** | `#059669` | `#ECFDF5` | Emerald seal + `ShieldCheck` — highest human trust validation. |
| **`AI-assessed` Badge** | `#4F46E5` | `#EEF2FF` | Electric Indigo + `Sparkles` — clearly distinguished from mentor sign-off. |
| **XP & Streak Flame** | `#F59E0B` | `#FFFBEB` | Reward Gold glow for daily streaks & quest XP rewards. |
| **Integrity Score (`>= 80`)** | `#0A2540` | `#F6F8FC` | Crisp verified shield on candidate profiles for companies. |

### 3.5 Colorblind-Safe Chart Ramp (Recharts Skill Radar & Admin Analytics)

Kept visually distinct from primary/alert chrome:
- **Student Current Score:** `#2563EB` (`fillOpacity: 0.28`, `strokeWidth: 2`)
- **Target Job Requirement (Overlay):** `#0F766E` (dashed stroke `#0F766E`, `fillOpacity: 0.08`)
- **Cohort / Market Benchmark:** `#7C3AED`
- **Gap / Missing Delta Series:** `#D97706`

---

## 4. Typography (Multilingual FR / EN + Arabic RTL)

Loaded natively via `next/font/google` in `src/app/[locale]/layout.tsx` (zero external layout flash):

| Role | Latin (`fr`, `en`) | Arabic (`ar` — RTL) | Sizes & Rules |
| :--- | :--- | :--- | :--- |
| **Display & Headings** | `Plus Jakarta Sans` (`600`, `700`, `800`) | `Noto Sans Arabic` (`600`, `700`, `800`) | `clamp()` responsive titles (`line-height: 1.15`, `letter-spacing: -0.02em` Latin only). |
| **Body & Controls** | `Plus Jakarta Sans` (`400`, `500`, `600`) | `Noto Sans Arabic` (`400`, `500`, `600`) | Minimum `16px` body (`14px` dense metadata), `line-height: 1.5` Latin / `1.65` Arabic, `< 80ch` measure. |
| **Technical / Metrics** | `JetBrains Mono` (`500`, `600`) | `JetBrains Mono` (`tabular-nums`) | Used strictly for readiness %, TND amounts, code debugging quests, and XP counters (`font-variant-numeric: tabular-nums`). |

---

## 5. Layout, Elevation, Motion & 3D Rules

- **Radius Scale:** `rounded-lg` (`8px`) inputs/buttons, `rounded-xl` (`12px`) nested cards, `rounded-2xl` (`16px`) Bento dashboard containers.
- **Max 3 Fields / Screen Rule:** Multi-step forms (`Signup`, `Onboarding`, `Offer Builder`, `Mentor Review`) break inputs into focused 1–3 field cards with a persistent step bar.
- **1 Primary CTA / Screen:** Each screen assigns exactly one solid `--color-primary` (or high-intent `--color-accent` in Quests) primary button; secondary links use `variant="outline"` or `variant="ghost"`.
- **Motion Budget:** `150ms–220ms` `cubic-bezier(0.2, 0.8, 0.2, 1)` for state feedback (`transform`, `opacity` only — never animate width/height).
- **Adaptive 3D + GSAP Strategy (Device-Aware Rendering):**
  - **Desktop with Capable GPU (`>= 1024px`, WebGL2, `hardwareConcurrency >= 4`, non-`saveData`):** Lazy-loaded **React Three Fiber** 3D Career Compass (`next/dynamic` `{ ssr: false }`) using palette `#0F766E`, `#2563EB`, `#7C3AED`, `#059669`, `#EA580C`.
  - **Mobile (`< 1024px`) & Low-GPU / Low-Power Machines:** Zero WebGL chunk loaded (`0 KB` 3D bundle); replaced cleanly by an engineered **GSAP + Crisp Layered SVG** animated Career Compass.
  - **Reduced Motion (`prefers-reduced-motion: reduce`):** Renders the final crisp static SVG snapshot immediately with zero continuous animation.
  - **`/[locale]/quests`:** 2.5D Isometric SVG islands colored dynamically by `SEED_FIELDS` tokens (`it`, `management`, `economics`, `accounting`).
