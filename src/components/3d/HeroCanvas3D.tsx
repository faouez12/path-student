"use client";

import { useLenis } from "lenis/react";
import { ShieldCheck } from "lucide-react";
import { Component, type ReactNode, useEffect, useRef } from "react";
import * as THREE from "three";

type HeroCanvas3DProps = {
  readinessLabel: string;
  hintLabel: string;
  fallback: ReactNode;
};

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function CareerCompassScene({
  readinessLabel,
  hintLabel,
}: Omit<HeroCanvas3DProps, "fallback">) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollStateRef = useRef({ progress: 0, velocity: 0 });

  // Feeds Lenis scroll velocity & progress into 3D rotation without React re-renders
  useLenis((lenis) => {
    scrollStateRef.current.progress = lenis.progress;
    scrollStateRef.current.velocity = lenis.velocity;
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 260);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 6.1);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    // Lighting tailored to Obsidian (#090A0F) + Electric Indigo (#4F46E5) + Emerald (#10B981)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
    const indigoKeyLight = new THREE.PointLight(0x6366f1, 22, 22);
    indigoKeyLight.position.set(3.2, 3.2, 4.5);
    const emeraldRimLight = new THREE.PointLight(0x10b981, 14, 20);
    emeraldRimLight.position.set(-3.5, -2.5, 3.5);
    scene.add(ambientLight, indigoKeyLight, emeraldRimLight);

    const compassGroup = new THREE.Group();
    scene.add(compassGroup);

    // Central faceted Indigo core
    const coreGeo = new THREE.OctahedronGeometry(0.95, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x4f46e5,
      roughness: 0.22,
      metalness: 0.5,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    compassGroup.add(coreMesh);

    const wireGeo = new THREE.IcosahedronGeometry(1.22, 0);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x818cf8,
      wireframe: true,
      transparent: true,
      opacity: 0.4,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    compassGroup.add(wireMesh);

    // Two tilted gyroscopic orbital rings
    const outerRingGeo = new THREE.TorusGeometry(2.25, 0.024, 14, 84);
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.3,
      metalness: 0.55,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.set(Math.PI / 3.1, Math.PI / 6, 0);
    compassGroup.add(outerRing);

    const innerRingGeo = new THREE.TorusGeometry(1.68, 0.02, 12, 68);
    const innerRingMat = new THREE.MeshStandardMaterial({
      color: 0x6366f1,
      roughness: 0.35,
      metalness: 0.45,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.set(-Math.PI / 3.4, -Math.PI / 8, 0);
    compassGroup.add(innerRing);

    // 4 specialty nodes: IT (#2563EB), Mgmt (#4F46E5), Econ (#10B981), XP Gold (#F59E0B)
    const nodeSpecs = [
      { color: 0x2563eb, radius: 2.25, speed: 0.6, phase: 0, yAmp: 0.3 },
      { color: 0x6366f1, radius: 2.25, speed: 0.6, phase: Math.PI / 2, yAmp: -0.26 },
      { color: 0x10b981, radius: 2.25, speed: 0.6, phase: Math.PI, yAmp: 0.24 },
      { color: 0xf59e0b, radius: 1.68, speed: -0.85, phase: Math.PI * 1.5, yAmp: -0.22 },
    ];

    const nodeGeo = new THREE.DodecahedronGeometry(0.24, 0);
    const orbitingNodes = nodeSpecs.map((spec) => {
      const mat = new THREE.MeshStandardMaterial({
        color: spec.color,
        roughness: 0.25,
        metalness: 0.4,
        emissive: spec.color,
        emissiveIntensity: 0.28,
      });
      const mesh = new THREE.Mesh(nodeGeo, mat);
      compassGroup.add(mesh);
      return { mesh, mat, spec };
    });

    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };

    const updatePointerFromClient = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerTarget.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerTarget.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onMouseMove = (e: MouseEvent) =>
      updatePointerFromClient(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        updatePointerFromClient(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    container.addEventListener("mousemove", onMouseMove);
    container.addEventListener("touchmove", onTouchMove, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onVisibilityChange = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    let rafId = 0;
    let scrollRotationOffset = 0;
    const startTime = performance.now();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = (performance.now() - startTime) * 0.001;
      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.06;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.06;

      // Lenis scroll impulse adds fluid inertial rotation
      scrollRotationOffset +=
        (scrollStateRef.current.velocity * 0.0025 - scrollRotationOffset) * 0.08;

      compassGroup.rotation.y =
        pointerCurrent.x * 0.5 +
        t * 0.14 +
        scrollStateRef.current.progress * 1.4 +
        scrollRotationOffset;
      compassGroup.rotation.x =
        -pointerCurrent.y * 0.3 + Math.sin(t * 0.5) * 0.08;

      coreMesh.rotation.y = t * 0.45;
      wireMesh.rotation.y = -t * 0.3;
      outerRing.rotation.z = t * 0.22;
      innerRing.rotation.z = -t * 0.28;

      for (const node of orbitingNodes) {
        const angle = t * node.spec.speed + node.spec.phase;
        node.mesh.position.set(
          Math.cos(angle) * node.spec.radius,
          Math.sin(angle * 1.4) * node.spec.yAmp,
          Math.sin(angle) * node.spec.radius * 0.72
        );
        node.mesh.rotation.x = t * 0.85;
        node.mesh.rotation.y = t * 0.65;
      }

      renderer.render(scene, camera);
    };
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      container.removeEventListener("mousemove", onMouseMove);
      container.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      resizeObserver.disconnect();
      io.disconnect();

      coreGeo.dispose();
      coreMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      outerRingGeo.dispose();
      outerRingMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      nodeGeo.dispose();
      for (const node of orbitingNodes) {
        node.mat.dispose();
      }
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-3xl border border-[#1F2430] bg-[#090A0F] p-5 text-white shadow-xl sm:p-7">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 start-1/4 h-72 w-72 rounded-full bg-[#4F46E5]/18 blur-3xl"
      />
      <div className="pointer-events-none relative z-10 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/30 bg-[#064E3B]/50 px-3 py-1 text-xs font-semibold text-[#6EE7B7]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {readinessLabel}
        </span>
        <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold">
          <span className="rounded-md bg-[#1E3A8A]/80 px-2 py-0.5 text-[#DBEAFE]">IT</span>
          <span className="rounded-md bg-[#312E81]/80 px-2 py-0.5 text-[#E0E7FF]">Mgmt</span>
          <span className="rounded-md bg-[#064E3B]/80 px-2 py-0.5 text-[#D1FAE5]">Econ</span>
          <span className="rounded-md bg-[#78350F]/80 px-2 py-0.5 text-[#FEF3C7]">XP</span>
        </div>
      </div>

      <div
        ref={containerRef}
        aria-label={hintLabel}
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
      />

      <p className="pointer-events-none relative z-10 mt-auto text-center font-mono text-[11px] text-[#94A3B8]">
        {hintLabel}
      </p>
    </div>
  );
}

/**
 * Desktop-only Three.js Career Compass synced with Lenis scroll velocity & pointer tilt.
 */
export default function HeroCanvas3D({
  readinessLabel,
  hintLabel,
  fallback,
}: HeroCanvas3DProps) {
  return (
    <WebGLErrorBoundary fallback={fallback}>
      <CareerCompassScene
        readinessLabel={readinessLabel}
        hintLabel={hintLabel}
      />
    </WebGLErrorBoundary>
  );
}
