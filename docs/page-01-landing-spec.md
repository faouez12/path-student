# Page 1 Specification & Architecture: Landing Page (`/[locale]`)

**Ticket:** `FE-101` · **Access:** Public (Visitor) · **Locales:** `/fr` (default), `/ar` (RTL), `/en`  
**Core Job:** Convert a Tunisian Bac or university student in under 60 seconds into taking the **5-Question Demo Quest** (`/[locale]/demo`) or creating an account (`/[locale]/signup`).

---

## 1. Adaptive Rendering Strategy (Desktop 3D vs. Mobile/Low-GPU GSAP)

To deliver a standout visual showcase on powerful desktops **without** slowing down Tunisian 4G phones or weak-GPU laptops, Page 1 uses a **strict progressive capability switch**:

```text
Landing Hero Visual Slot (<AdaptiveHeroVisual />)
│
├── 1. prefers-reduced-motion: reduce
│      └── Renders <HeroStaticSvg /> immediately (0 KB 3D, 0 KB GSAP continuous loops)
│
├── 2. Desktop + Capable GPU
│      Conditions (ALL must pass client-side):
│      • viewport >= 1024px (lg)
│      • navigator.connection?.saveData !== true
│      • navigator.hardwareConcurrency >= 4
│      • WebGL2 context available & renderer string NOT software/SwiftShader/llvmpipe
│      └── Dynamic-imports <HeroCanvas3D /> (next/dynamic, ssr: false)
│          (React Three Fiber + Three.js ONLY downloaded when this branch runs!)
│
└── 3. Mobile (< 1024px), Tablet, Low-GPU, or Save-Data Machine
       └── Dynamic-imports <HeroGsapSvg /> (next/dynamic, ssr: false)
           (0 KB Three.js downloaded — runs crisp ~25 KB GSAP + layered SVG vector choreography)
```

---

## 2. File & Component Architecture (Page 1 Only)

```text
src/
├── app/[locale]/(public)/
│   └── page.tsx                          # RSC: Reads locale messages, fetches active fields, checks session for smart header CTA
│
├── features/landing/
│   ├── components/
│   │   ├── LandingView.tsx               # Page composer (assembles the 5 vertical sections with clean spacing)
│   │   ├── HeroSection.tsx               # Split 12-col desktop / stacked mobile Hero + 1 Primary CTA ("Try 5-Question Demo")
│   │   ├── AdaptiveHeroVisual.tsx        # Client capability detector ('use client') switching 3D vs GSAP SVG vs Static SVG
│   │   ├── HeroStaticSvg.tsx             # SSR-safe crisp initial SVG (Zero CLS, instant first paint)
│   │   ├── SpecialtyBentoGrid.tsx        # 4-Specialty cards (it, management, economics, accounting*) with live counts & field tokens
│   │   ├── JourneyStepsStrip.tsx         # 3-Step visual flow (Goal -> AI Quest & Roadmap -> Verified Internship)
│   │   ├── TrustSignalsSection.tsx       # Partner trust badges + "AI-assessed" vs "Mentor-verified" proof comparison + Sample Radar
│   │   └── FinalCtaBanner.tsx            # Closing high-contrast Teal banner -> Demo / Signup
│   ├── hooks/
│   │   └── useHeroRenderMode.ts          # Evaluates viewport, hardwareConcurrency, saveData, reduced-motion, and WebGL GPU tier
│   └── types.ts                          # LandingFieldItem, TrustMetric types
│
├── components/
│   ├── 3d/
│   │   └── HeroCanvas3D.tsx              # Desktop-only Three.js / R3F Career Compass scene (inside WebGL ErrorBoundary)
│   └── motion/
│       └── HeroGsapSvg.tsx               # Mobile & Low-GPU GSAP + SVG animated Career Compass + subtle scroll reveals
```

---

## 3. Section-by-Section Layout & Visual Wireframe

### Desktop (`1440px`) vs. Mobile (`375px`) Structure

```text
DESKTOP (12-Column Grid, max-w-7xl)                     MOBILE (375px Single Column, 16px side padding)
┌─────────────────────────────────────────────────┐     ┌─────────────────────────────┐
│ [Logo]   Fields  Pricing  Partners  [FR|AR|EN]  │     │ [Logo]   [FR|AR|EN] [Login] │
│                         [Login] [Try Demo CTA]  │     ├─────────────────────────────┤
├────────────────────────┬────────────────────────┤     │ Tag: Tunisia Career Path    │
│ Hero Copy (Cols 1-6)   │ Visual Slot (Cols 7-12)│     │ "Know exactly what to learn │
│ "Know exactly what     │                        │     │  for your dream job"        │
│  to learn for your     │  [Desktop: 3D Compass] │     │ [Try 5-Question Demo] (CTA) │
│  dream job"            │  (Orbiting 4 specialty │     │  Secondary link: Sign in    │
│                        │   nodes + pointer tilt)│     ├─────────────────────────────┤
│ [Try 5-Question Demo]  │                        │     │ [GSAP Animated SVG Compass] │
│ Secondary: Sign in     │                        │     │ (0 KB Three.js on mobile)   │
├────────────────────────┴────────────────────────┤     ├─────────────────────────────┤
│ SECTION 2: Choose Your Track (Bento Grid)       │     │ SECTION 2: Stacked Field    │
│ [IT #2563EB (2x1)]  [Management #7C3AED (1x1)]  │     │ Cards (44px+ tap targets)   │
│ [Economics #059669] [Accounting #D97706*]       │     │                             │
├─────────────────────────────────────────────────┤     ├─────────────────────────────┤
│ SECTION 3: 3-Step Loop (Interactive GSAP/CSS)   │     │ SECTION 3: Vertical 3-Step  │
│ (1) Pick Goal  --> (2) AI Quest  --> (3) Hired  │     │ Timeline                    │
├─────────────────────────────────────────────────┤     ├─────────────────────────────┤
│ SECTION 4: Trust Signals & Sample Dashboard     │     │ SECTION 4: Trust Badges +   │
│ [AI-assessed vs Mentor-verified] + Partner Strip│     │ Sample Readiness Preview    │
├─────────────────────────────────────────────────┤     ├─────────────────────────────┤
│ SECTION 5: High-Contrast Teal Final CTA         │     │ SECTION 5: Sticky-clean CTA │
└─────────────────────────────────────────────────┘     └─────────────────────────────┘
```

### Section Rules & Design Tokens Applied

1. **Header (`<AppHeader variant="public" />`)**
   - Surface: `bg-background/90 backdrop-blur-md border-b border-border`
   - Links: `Fields` (`/[locale]/fields`), `Pricing` (`/[locale]/pricing`), `Partners` (`/[locale]/partners`)
   - Always visible: **Language Switcher (`FR` | `AR` | `EN`)** + `Login` link.
2. **Hero Section (`HeroSection.tsx`)**
   - Background: `#F8FAFC` light canvas with a subtle `#CCFBF1` radial glow behind the visual frame (`#0B1120` card spotlight frame for the 3D/GSAP Compass so `#2563EB`, `#7C3AED`, `#059669`, `#EA580C` colors pop at high contrast).
   - Headline (`Plus Jakarta Sans` 800 / `Noto Sans Arabic` 800): *"Know exactly what to learn for your dream job"* (FR default, AR RTL, EN). **No cliché highlighted single word.**
   - **1 Primary CTA Button:** `#0F766E` (`hover:#115E59`) *"Try 5-Question Demo"* (`min-h-12 px-6`, `rounded-xl`) linking to `/[locale]/demo`.
   - Secondary quiet text action: *"Already have an account? Sign in"* -> `/[locale]/login`.
   - **No form inputs** in the Hero (keeps friction zero).
3. **Specialty Bento Grid (`SpecialtyBentoGrid.tsx`)**
   - Wired directly to `GET /api/fields` (showing active fields; `accounting` displays as *"Coming Soon"* badge or visible when toggled active by Admin).
   - Each card uses its exact token from [design-system.md](./design-system.md):
     - `it`: `#2563EB` border/icon tint + `Code2`
     - `management`: `#7C3AED` border/icon tint + `Briefcase`
     - `economics`: `#059669` border/icon tint + `TrendingUp`
     - `accounting`: `#D97706` border/icon tint + `Calculator`
   - Clicking a card navigates cleanly to `/[locale]/fields?focus=<slug>`.
4. **3-Step Journey Strip (`JourneyStepsStrip.tsx`)**
   - Sequence `01 -> 02 -> 03` (genuine sequence, valid use of numbered markers):
     1. **Set Dream Job Goal** (IT, Management, Economics)
     2. **Play AI Skill Quests & Build Roadmap** (Timed debugging/case + curated free/paid courses)
     3. **Unlock Internships at 70% Readiness** (Verified skills + auto-built CV)
5. **Trust Signals & Proof (`TrustSignalsSection.tsx`)**
   - Clear side-by-side trust chips: **`AI-assessed`** (`#4F46E5` + `Sparkles`) vs. **`Mentor-verified`** (`#0F766E` + `ShieldCheck`).
   - Mini preview widget showing how a **Readiness Score (`74%`)** unlocks internship matches (pure visual preview using real semantic colors, clearly labeled *"Sample Student Profile"* so nothing looks like fake telemetry).
   - Partner Logos strip (Universities & Tunisian partner companies).

---

## 4. Technical Specs: Desktop 3D vs. Mobile GSAP

### A. Desktop 3D Spec (`HeroCanvas3D.tsx`)
- **Visual Concept:** A dark midnight-framed (`#0B1120`) **Career Compass**:
  - Central octagonal compass core (`#0F766E` metallic-matte Teal with `#14B8A6` glowing edge ring).
  - 4 orbiting low-poly skill/specialty nodes colored `#2563EB` (`IT`), `#7C3AED` (`Management`), `#059669` (`Economics`), and `#EA580C` (`XP / Target`).
  - Subtle pointer-driven camera tilt (mouse & touch NDC coordinates) + optional gentle auto-orbit.
- **Strict WebGL Performance Guardrails (from `ui-ux-pro-max` Three.js rules):**
  - **Lazy-loaded only on `desktop-3d` mode:** `dynamic(() => import("@/components/3d/HeroCanvas3D"), { ssr: false })`.
  - **Zero external heavy `.glb` assets required for MVP:** Procedural low-poly `Three.js` / `R3F` meshes (`< 2,500` triangles total) — optionally swappable for a Draco-compressed `.glb` (`< 250KB`) or **Spline** export later.
  - **Single `WebGLRenderer`** scoped to the container's `clientWidth`/`clientHeight`, capped `dpr={[1, 2]}` (`Math.min(devicePixelRatio, 2)`).
  - **`IntersectionObserver` Pause:** Sets `frameloop="demand"` or pauses `requestAnimationFrame` whenever the Hero scrolls out of the viewport or browser tab is hidden (`visibilitychange`).
  - **ErrorBoundary Fallback:** If WebGL context fails/loses context, seamlessly falls back to `<HeroGsapSvg />` with zero page crash.

### B. Mobile & Low-GPU GSAP Spec (`HeroGsapSvg.tsx`)
- **Visual Concept:** Same dark `#0B1120` spotlight card frame containing a crisp multi-layer SVG **Career Compass** + orbiting specialty chips (`IT`, `Management`, `Economics`, `70% Readiness`).
- **GSAP Choreography (with `gsap.context()` cleanup on unmount):**
  1. **Compass Core & Orbital Rings:** Smooth continuous slow rotation (`repeat: -1`, `ease: "none"`) on outer SVG ring + subtle `y: ±6px` floating float on the 4 specialty nodes (`yoyo: true`, GPU-composited `transform` only).
  2. **Scroll Reveal on Sections 2–4 (`ScrollTrigger`):** Single batched reveal (`opacity: 0 -> 1`, `y: 12px -> 0`, `duration: 0.35`, `ease: "power1.out"`, `start: "top 90%"`, `toggleActions: "play none none none"`) — ensures below-the-fold cards never stay invisible if JS pauses.
  3. **Zero layout thrashing:** Never animates `width`, `height`, `top`, or `left` — only `transform` (`x`, `y`, `rotation`, `scale`) and `opacity`.
  4. **`gsap.matchMedia()` Guard:** Automatically kills/skips motion if `prefers-reduced-motion: reduce` activates.

---

## 5. RTL (`ar`) & Mobile (`375px`) Verification Rules for Page 1
- Hero 2-column grid reverses naturally in `dir="rtl"` (Arabic copy on right, Compass visual on left) using logical CSS grid placement (`text-start`, `ms-auto`).
- Arrow icons inside buttons/steps mirror cleanly via `rtl:rotate-180`.
- Initial SSR renders `<HeroStaticSvg />` inside a fixed aspect-ratio box (`aspect-[4/3]` desktop, `aspect-[16/11]` mobile) so swapping in **3D** or **GSAP SVG** causes **0.00 Cumulative Layout Shift (CLS)**.

---

## 6. Page 1 Definition of Done (`FE-101`)
- [ ] First-paint Hero headline + *"Try 5-Question Demo"* CTA visible immediately (`< 1s` LCP target).
- [ ] Network check on mobile (`375px`) confirms **`0 KB` Three.js / `@react-three/fiber`** bundle requested.
- [ ] Desktop capable GPU (`>= 1024px`) smoothly loads `<HeroCanvas3D />` with `0.00` CLS and pauses WebGL when scrolled past Hero.
- [ ] `FR`, `AR` (`dir="rtl"`), and `EN` render all 5 sections cleanly with `0px` horizontal overflow at `375px`.
- [ ] `pnpm typecheck`, `pnpm lint`, and `pnpm build` pass cleanly.
