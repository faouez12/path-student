# Modernized Homepage UX Blueprint (`/[locale]` — 5 Interactive Sections)

**Design Hybrid:** Combines the sleek **Skørd dark smoked-glass Navbar & Hero** (Sections 1–2) with **Linear / Stripe / Notion interactive product UX** (Sections 3–5) — built for fast scanning, high readability (`Plus Jakarta Sans` / `Noto Sans Arabic` sentence-case, `>= 16px` body), and direct hands-on interaction on mobile (`375px`) and desktop.

---

## Why This 5-Section Flow Is Easier & More Modern

1. **Zero text walls:** Replaced static manifesto blocks, dual bullet lists, and "journal" essays with **interactive tabs, clickable live UI previews, and scannable modern cards**.
2. **Try before you sign up:** Visitors explore real jobs, salaries, and the AI Quest preview directly on the homepage without leaving the page.
3. **One role at a time:** A clean segmented toggle separates **Students** from **Companies & Mentors** so neither audience has to read irrelevant copy.

---

## Complete Section-by-Section Flow (Top → Bottom)

### Section 1 — Smoked-Glass Corner Navbar *(Implemented — `SkordNavbar.tsx`)*
- Compact top-start smoked-glass bar (`path/student`, `FR | AR | EN`, `MENU`) opening a clean 2-column translucent drawer.

### Section 2 — Full-Bleed Architectural Hero *(Implemented — `SkordHeroSection.tsx`)*
- Full-screen dark warm-stone stage (**3D monoliths on desktop GPU**, **GSAP vector motion on mobile/low-GPU**, Lenis smooth scroll), clear headline, 2-line explainer, and **1 primary CTA (`Try 5-Question Demo`)** + `Sign in`.

---

### Section 3 — Interactive Track & Career Explorer *(Stripe / Coursera UX)*
- **UX Job:** Let students immediately see *real jobs, real TND salaries, and real skills* for their field in one tap.
- **Visual Style:** Clean light `#FFFFFF` / `#F8FAFC` contrast band (`rounded-t-3xl` editorial transition from the dark Hero) for crisp maximum readability.
- **Interactive Layout:**
  - Crisp sentence-case heading (*"Explore real roles by specialty"*) + clickable horizontal **Specialty Pill Tabs** (`IT & Software`, `Management`, `Economics`, `Accounting · Soon`).
  - Switching tabs smoothly swaps **3 Modern Job Cards** wired to PostgreSQL (`GET /api/jobs`):
    - Job Title + Remote/Hybrid/Local pill
    - TND Salary range (monospace `1,200 – 2,200 TND`) + Demand indicator
    - Top 3 required skills as clean chips
    - Direct button: **`Preview 5-Q Quest →`** (`/demo`)

---

### Section 4 — Interactive "See It In Action" Stepper *(Linear / Loom UX)*
- **UX Job:** Show how the **Dream Job → AI Examiner → 70% Internship Unlock** loop works visually instead of writing paragraphs.
- **Interactive Layout (2 Columns on Desktop, Stacked on Mobile):**
  - **Left Column (3 Clickable Steps):**
    - `1. Pick your Dream Job` *(plus realistic backup options)*
    - `2. Play a 10-min Quest & 3-Turn AI Examiner` *(debugging/cases, not trivia)*
    - `3. Close gaps on your Roadmap & unlock internships at 70%`
  - **Right Column (Live Interactive Preview Frame):**
    - Clicking Step 1, 2, or 3 smoothly morphs the UI frame (`GSAP` / CSS transition) to show:
      - Step 1: Sample Goal Selector card
      - Step 2: Sample 3-Turn AI Examiner + **Skill Radar** visual + `AI-assessed` (`#4F46E5`) badge
      - Step 3: **Readiness `74%` Internships Unlocked** card (`#10B981` Emerald progress bar + `Mentor-verified` shield + `+180 XP` gold pill)
- **Benefit:** Eliminates dull static bullet lists AND builds instant trust in `AI-assessed` vs `Mentor-verified`.

---

### Section 5 — One-Toggle Marketplace Strip (`Students` vs `Companies & Mentors`) + Closing CTA & Footer
- **UX Job:** Keep student messaging clean while giving Companies, Mentors, and Universities a fast, focused entry point.
- **Interactive Layout:**
  - Segmented toggle at top: **`For Students (18–22)`** | **`For Companies & Mentors`**
    - **When Students active:** 3 crisp modern cards (*Free Internship Browsing*, *YouTube + Local Roadmap*, *1-Click PDF CV & Portfolio*).
    - **When Companies/Mentors active:** 3 crisp modern cards (*AI Skill Matcher*, *Filter by Readiness & Integrity*, *Mentor Verification & Paid Reviews*).
  - **Closing Conversion Band:** Clean dark Obsidian (`#090A0F`) rounded banner — readable sentence-case headline (*"Find out where you stand in 3 minutes"*), 1-line subtitle (*"Free 5-question demo in French, Arabic, or English"*), and 1 high-contrast button (**`Start Free Demo`**).
  - **Minimal Modern Footer:** Single structured dark row (`path/student` mark, key links, `FR | AR | EN` switcher, copyright).
