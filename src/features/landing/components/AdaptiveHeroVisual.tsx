"use client";

import dynamic from "next/dynamic";
import { useHeroRenderMode } from "../hooks/useHeroRenderMode";
import { HeroStaticSvg } from "./HeroStaticSvg";

const HeroCanvas3D = dynamic(() => import("@/components/3d/HeroCanvas3D"), {
  ssr: false,
});

const HeroGsapSvg = dynamic(() => import("@/components/motion/HeroGsapSvg"), {
  ssr: false,
});

type AdaptiveHeroVisualProps = {
  centerLabel: string;
  readinessLabel: string;
  hint3dLabel: string;
  hintGsapLabel: string;
};

/**
 * Full-width adaptive visual container: 3D on capable desktop, GSAP SVG on mobile/low-GPU.
 */
export function AdaptiveHeroVisual({
  centerLabel,
  readinessLabel,
  hint3dLabel,
  hintGsapLabel,
}: AdaptiveHeroVisualProps) {
  const mode = useHeroRenderMode();

  const staticFallback = (
    <HeroStaticSvg
      centerLabel={centerLabel}
      readinessLabel={readinessLabel}
    />
  );

  const gsapFallback = (
    <HeroGsapSvg
      centerLabel={centerLabel}
      readinessLabel={readinessLabel}
      hintLabel={hintGsapLabel}
    />
  );

  return (
    <div className="aspect-[16/10] w-full sm:aspect-[16/8] lg:aspect-[21/9]">
      {mode === "desktop-3d" ? (
        <HeroCanvas3D
          readinessLabel={readinessLabel}
          hintLabel={hint3dLabel}
          fallback={gsapFallback}
        />
      ) : mode === "gsap-svg" ? (
        gsapFallback
      ) : (
        staticFallback
      )}
    </div>
  );
}
