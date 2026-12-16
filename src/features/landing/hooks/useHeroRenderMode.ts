"use client";

import { useEffect, useState } from "react";
import type { HeroRenderMode } from "../types";

type NetworkConnectionInfo = {
  saveData?: boolean;
};

type NavigatorWithExtras = Navigator & {
  connection?: NetworkConnectionInfo;
  deviceMemory?: number;
};

const SOFTWARE_GPU_PATTERN = /(swiftshader|llvmpipe|software|microsoft basic render)/i;

function detectHardwareWebgl(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      (canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) as
        | WebGL2RenderingContext
        | null) ??
      (canvas.getContext("webgl", { failIfMajorPerformanceCaveat: true }) as
        | WebGLRenderingContext
        | null);

    if (!gl) return false;

    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
    if (debugInfo) {
      const renderer = String(
        gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) ?? ""
      );
      if (SOFTWARE_GPU_PATTERN.test(renderer)) {
        return false;
      }
    }

    const loseCtx = gl.getExtension("WEBGL_lose_context");
    loseCtx?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function evaluateRenderMode(): HeroRenderMode {
  if (typeof window === "undefined") return "static";

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return "static";
  }

  const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
  if (!isDesktop) {
    return "gsap-svg";
  }

  const nav = navigator as NavigatorWithExtras;
  if (nav.connection?.saveData) {
    return "gsap-svg";
  }

  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  if (cores < 4 || memory < 4) {
    return "gsap-svg";
  }

  return detectHardwareWebgl() ? "desktop-3d" : "gsap-svg";
}

/**
 * Selects Desktop 3D vs Mobile/Low-GPU GSAP SVG vs Reduced-Motion Static SVG.
 */
export function useHeroRenderMode(): HeroRenderMode {
  const [mode, setMode] = useState<HeroRenderMode>("static");

  useEffect(() => {
    let cancelled = false;
    const desktopMql = window.matchMedia("(min-width: 1024px)");
    const motionMql = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => {
      if (cancelled) return;
      setMode(evaluateRenderMode());
    };

    const rafId = window.requestAnimationFrame(update);
    desktopMql.addEventListener("change", update);
    motionMql.addEventListener("change", update);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      desktopMql.removeEventListener("change", update);
      motionMql.removeEventListener("change", update);
    };
  }, []);

  return mode;
}
