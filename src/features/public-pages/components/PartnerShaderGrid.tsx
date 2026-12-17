"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BadgeCheck, MapPin } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef } from "react";
import * as THREE from "three";

gsap.registerPlugin(ScrollTrigger);

export type PartnerShowcaseCard = {
  id: string;
  name: string;
  industry: string;
  city: string;
  openRolesLabel: string;
  verifiedLabel: string;
  imageUrl: string;
  isSamplePreview?: boolean;
};

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec2 vUvCover;
  uniform vec2 uTextureSize;
  uniform vec2 uQuadSize;

  void main() {
    vUv = uv;

    float texR = uTextureSize.x / max(uTextureSize.y, 1.0);
    float quadR = uQuadSize.x / max(uQuadSize.y, 1.0);
    vec2 s = vec2(1.0);
    if (quadR > texR) {
      s.y = texR / quadR;
    } else {
      s.x = quadR / texR;
    }
    vUvCover = vUv * s + (1.0 - s) * 0.5;

    gl_Position = vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform sampler2D uTexture;
  uniform vec2 uTextureSize;
  uniform vec2 uQuadSize;
  uniform float uTime;
  uniform float uScrollVelocity;
  uniform float uVelocityStrength;

  varying vec2 vUv;
  varying vec2 vUvCover;

  void main() {
    vec2 texCoords = vUvCover;

    float amt = 0.03 * uVelocityStrength;
    float t = uTime * 0.8;
    texCoords.y += sin((texCoords.x * 8.0) + t) * amt;
    texCoords.x += cos((texCoords.y * 6.0) - t * 0.8) * amt * 0.6;

    float dir = sign(uScrollVelocity);
    vec2 tc = texCoords;

    float r = texture2D(uTexture, tc + vec2(amt * 0.50 * dir, 0.0)).r;
    float g = texture2D(uTexture, tc + vec2(amt * 0.25 * dir, 0.0)).g;
    float b = texture2D(uTexture, tc + vec2(-amt * 0.35 * dir, 0.0)).b;

    gl_FragColor = vec4(r, g, b, 1.0);
  }
`;

/**
 * Renders 4–6 Skørd-styled partner cards powered by Three.js + GSAP ScrollTrigger velocity RGB distortion.
 */
export function PartnerShaderGrid({ cards }: { cards: PartnerShowcaseCard[] }) {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !gridRef.current) {
      return;
    }

    const frameEls = Array.from(
      gridRef.current.querySelectorAll<HTMLElement>(".partner-shader-frame")
    );
    if (frameEls.length === 0) return;

    const velocityProxy = { v: 0, s: 0 };
    const clamp = gsap.utils.clamp(-2000, 2000);

    const scrollTriggerInstance = ScrollTrigger.create({
      start: 0,
      end: () =>
        Math.max(1, document.documentElement.scrollHeight - window.innerHeight),
      onUpdate(self) {
        const raw = clamp(self.getVelocity());
        const norm = raw / 1000;
        const strength = Math.min(1, Math.abs(norm));

        if (Math.abs(strength) > Math.abs(velocityProxy.s)) {
          velocityProxy.v = norm;
          velocityProxy.s = strength;
          gsap.to(velocityProxy, {
            v: 0,
            s: 0,
            duration: 0.8,
            ease: "sine.inOut",
            overwrite: true,
          });
        }
      },
    });

    const cleanups: Array<() => void> = [];

    for (const frameEl of frameEls) {
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        break;
      }

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.domElement.className =
        "absolute inset-0 z-10 block h-full w-full";
      frameEl.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const geom = new THREE.PlaneGeometry(2, 2);

      const uniforms = {
        uTexture: { value: null as THREE.Texture | null },
        uTextureSize: { value: new THREE.Vector2(1, 1) },
        uQuadSize: { value: new THREE.Vector2(1, 1) },
        uTime: { value: 0 },
        uScrollVelocity: { value: 0 },
        uVelocityStrength: { value: 0 },
      };

      const mat = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
      });

      const mesh = new THREE.Mesh(geom, mat);
      scene.add(mesh);

      const layout = () => {
        const { width, height } = frameEl.getBoundingClientRect();
        if (width <= 0 || height <= 0) return;
        renderer.setSize(width, height, false);
        uniforms.uQuadSize.value.set(width, height);
      };

      const resizeObserver = new ResizeObserver(layout);
      resizeObserver.observe(frameEl);

      const url = frameEl.getAttribute("data-img") ?? "/images/skord-hero.jpg";
      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin("anonymous");
      let loadedTexture: THREE.Texture | null = null;
      let disposed = false;

      loader.load(url, (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        loadedTexture = tex;
        uniforms.uTexture.value = tex;
        uniforms.uTextureSize.value.set(
          tex.image?.width || 1200,
          tex.image?.height || 900
        );
        layout();
      });

      let last = performance.now();
      const tick = (now: number) => {
        if (disposed) return;
        const dt = (now - last) * 0.001;
        last = now;
        uniforms.uTime.value += dt;
        uniforms.uScrollVelocity.value = velocityProxy.v;
        uniforms.uVelocityStrength.value = velocityProxy.s;
        renderer.render(scene, camera);
      };

      gsap.ticker.add(tick);
      layout();

      cleanups.push(() => {
        disposed = true;
        gsap.ticker.remove(tick);
        resizeObserver.disconnect();
        geom.dispose();
        mat.dispose();
        loadedTexture?.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      });
    }

    return () => {
      scrollTriggerInstance.kill();
      for (const cleanup of cleanups) {
        cleanup();
      }
    };
  }, [cards]);

  return (
    <div ref={gridRef} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((card) => (
        <article
          key={card.id}
          className="group flex flex-col justify-between border border-[#141210]/15 bg-[#FCF9F0] transition-colors hover:border-[#141210]"
        >
          <div>
            <div
              data-img={card.imageUrl}
              className="partner-shader-frame relative aspect-[4/3] w-full overflow-hidden bg-[#141210]"
            >
              {/* Static fallback visible underneath unless WebGL canvas overlays cleanly */}
              <Image
                src={card.imageUrl}
                alt={card.name}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
            </div>

            <div className="p-5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase tracking-[-0.01em] text-[#141210]">
                  {card.name}
                </h3>
                <span className="inline-flex shrink-0 items-center gap-1 bg-[#957D83] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F6F2E5]">
                  <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                  {card.verifiedLabel}
                </span>
              </div>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#957D83]">
                {card.industry}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#141210]/15 px-5 py-3 text-xs text-[#141210]/75">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-[#957D83]" aria-hidden="true" />
              {card.city}
            </span>
            <span className="font-mono font-bold text-[#141210]">
              {card.openRolesLabel}
            </span>
          </div>
        </article>
      ))}
    </div>
  );
}
