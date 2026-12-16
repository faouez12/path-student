"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ReactLenis, type LenisRef } from "lenis/react";
import { type ReactNode, useEffect, useRef, useState } from "react";

gsap.registerPlugin(ScrollTrigger);

type LenisProviderProps = {
  children: ReactNode;
};

/**
 * Provides app-wide Lenis smooth scrolling synchronized cleanly with GSAP's frame ticker.
 */
export function LenisProvider({ children }: LenisProviderProps) {
  const lenisRef = useRef<LenisRef>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setReducedMotion(mql.matches);
    const rafId = window.requestAnimationFrame(syncPreference);
    mql.addEventListener("change", syncPreference);

    return () => {
      window.cancelAnimationFrame(rafId);
      mql.removeEventListener("change", syncPreference);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    function update(time: number) {
      lenisRef.current?.lenis?.raf(time * 1000);
    }

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    const instance = lenisRef.current?.lenis;
    instance?.on("scroll", ScrollTrigger.update);

    return () => {
      instance?.off("scroll", ScrollTrigger.update);
      gsap.ticker.remove(update);
    };
  }, [reducedMotion]);

  if (reducedMotion) {
    return <>{children}</>;
  }

  return (
    <ReactLenis
      ref={lenisRef}
      root
      options={{
        autoRaf: false,
        lerp: 0.085,
        smoothWheel: true,
      }}
    >
      {children}
    </ReactLenis>
  );
}
