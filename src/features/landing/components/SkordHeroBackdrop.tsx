"use client";

import dynamic from "next/dynamic";
import { useHeroRenderMode } from "@/features/landing/hooks/useHeroRenderMode";

const SkordHeroCanvas3D = dynamic(
  () => import("@/components/3d/SkordHeroCanvas3D"),
  { ssr: false }
);

const SkordHeroGsap = dynamic(
  () => import("@/components/motion/SkordHeroGsap"),
  { ssr: false }
);

function StaticArchitecturalGlow() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -top-24 end-10 h-[380px] w-[380px] rounded-full bg-[#E5C07B]/15 blur-[130px]" />
    </div>
  );
}

/**
 * Progressive Hero background: Three.js 3D on capable desktop, GSAP SVG on mobile/low-GPU.
 */
export function SkordHeroBackdrop() {
  const mode = useHeroRenderMode();

  if (mode === "desktop-3d") {
    return <SkordHeroCanvas3D fallback={<SkordHeroGsap />} />;
  }
  if (mode === "gsap-svg") {
    return <SkordHeroGsap />;
  }
  return <StaticArchitecturalGlow />;
}
