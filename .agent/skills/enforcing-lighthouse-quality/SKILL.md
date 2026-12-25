---
name: enforcing-lighthouse-quality
description: >-
  Enforces Lighthouse Performance, Accessibility, Best Practices, and SEO rules
  whenever building, editing, or reviewing UI components, pages, layouts,
  media, animations, or Next.js configuration in this project. Use when writing
  or auditing frontend code, images, videos, forms, buttons, ARIA, contrast,
  viewport meta, security headers, or Core Web Vitals.
---

# Enforcing Lighthouse & Accessibility Quality

## When to use this skill
- Creating or editing React/Next.js components, pages, layouts, or CSS.
- Adding images, videos, SVGs, forms, modals, drawers, buttons, or animations.
- Updating `next.config.ts`, fonts, viewport metadata, or third-party scripts.
- Reviewing or optimizing Lighthouse scores (Performance, Accessibility, Best Practices, SEO).

## Pre-Finish Checklist
Copy and verify every applicable item before finishing UI work:
- [ ] **Viewport**: Never set `user-scalable=no` or `maximumScale < 5` in `viewport` metadata.
- [ ] **Images**: Use `next/image` with explicit `width`/`height` or `fill` + accurate `sizes`. Provide descriptive `alt` text (or `alt=""` for purely decorative images).
- [ ] **Buttons & Links**: Every icon-only `<button>` and `<a>` has a clear `aria-label`. Never nest interactive elements.
- [ ] **Forms**: Every `<input>`, `<select>`, and `<textarea>` has an associated `<label htmlFor>` or `aria-label`.
- [ ] **ARIA & Semantics**: Only valid `aria-*` attributes, unique `id`s, `<li>` always inside `<ul>`/`<ol>`/`<menu>`, proper heading hierarchy (`h1` once per page).
- [ ] **SVGs**: Decorative SVGs have `aria-hidden="true"`. Meaningful SVGs with `role="img"` include `<title>` or `aria-label`.
- [ ] **Video**: Decorative background loops use `aria-hidden="true"` + `muted` + `playsInline`. Informational videos include `<track kind="captions" />`.
- [ ] **Contrast**: Normal text meets WCAG AA (`>= 4.5:1`); large text/UI meets `>= 3:1`. Avoid ultra-low opacity text (e.g., `/40` or `/45`) on small labels.
- [ ] **Animations & Reflows**: Animate only composited properties (`transform`, `opacity`). Never animate `width`/`height`/`top`/`left`/`box-shadow`. Batch DOM reads before writes.
- [ ] **Bundle Size**: Lazy-load heavy client-only modules (Three.js, charts, 3D scenes) with `next/dynamic(..., { ssr: false })` and `IntersectionObserver` / user intent when below the fold.
- [ ] **No Console/Hydration Errors**: Avoid server/client mismatches; keep `suppressHydrationWarning` only on root client-mutated nodes (like `<html>` with Lenis).
- [ ] **Security Headers**: Keep CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Strict-Transport-Security`, and `Cross-Origin-Opener-Policy` configured in `next.config.ts`.

## Code Patterns

### Responsive Image
```tsx
<Image
  src="/images/example.webp"
  alt="Descriptive text for screen readers"
  width={1200}
  height={675}
  sizes="(max-width: 768px) 100vw, 50vw"
  className="object-cover"
/>
```

### Lazy-Loaded Heavy 3D / Client Scene
```tsx
const CampusPreviewCanvas = dynamic(
  () => import("@/features/rooms/components/CampusPreviewCanvas"),
  { ssr: false }
);
```

### Icon-Only Button
```tsx
<button type="button" aria-label="Close notifications" onClick={onClose}>
  <X className="h-4 w-4" aria-hidden="true" />
</button>
```

## Validation Loop
1. Run static checks on modified files:
   ```bash
   pnpm typecheck && npx eslint <modified-files>
   ```
2. For Lighthouse audits, always test against a **production build** (not `next dev`) in an **Incognito window** with no browser extensions installed:
   ```bash
   pnpm build && pnpm start
   ```
