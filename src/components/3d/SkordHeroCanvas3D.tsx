"use client";

import { useLenis } from "lenis/react";
import { Component, type ReactNode, useEffect, useRef } from "react";
import * as THREE from "three";

class BackdropErrorBoundary extends Component<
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

function ArchitecturalStage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef({ progress: 0, velocity: 0 });

  useLenis((lenis) => {
    scrollRef.current.progress = lenis.progress;
    scrollRef.current.velocity = lenis.velocity;
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x110f0d, 0.08);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(1.2, 0.6, 8.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    // Warm architectural gallery lighting matching Skord's dark espresso + limestone contrast
    const ambient = new THREE.AmbientLight(0xf4efe6, 0.55);
    const warmSpot = new THREE.PointLight(0xf5d08a, 28, 26);
    warmSpot.position.set(3.5, 4.0, 5.0);
    const coolEdge = new THREE.PointLight(0x4f46e5, 10, 22);
    coolEdge.position.set(-4.5, -2.0, 3.0);
    scene.add(ambient, warmSpot, coolEdge);

    const structureGroup = new THREE.Group();
    structureGroup.position.set(1.4, 0.4, 0);
    scene.add(structureGroup);

    // Ascending architectural career monolith slabs
    const slabMatDark = new THREE.MeshStandardMaterial({
      color: 0x26221e,
      roughness: 0.35,
      metalness: 0.4,
    });
    const slabMatWarm = new THREE.MeshStandardMaterial({
      color: 0xd6c7b2,
      roughness: 0.28,
      metalness: 0.25,
    });
    const slabMatAccent = new THREE.MeshStandardMaterial({
      color: 0x4f46e5,
      roughness: 0.22,
      metalness: 0.5,
      emissive: 0x4f46e5,
      emissiveIntensity: 0.2,
    });

    const slabs: Array<{
      mesh: THREE.Mesh;
      geo: THREE.BoxGeometry;
      baseY: number;
      phase: number;
    }> = [];

    const slabLayout = [
      { w: 1.5, h: 3.4, d: 0.35, x: -1.9, y: -0.6, z: -0.4, mat: slabMatDark },
      { w: 1.6, h: 4.1, d: 0.35, x: -0.2, y: -0.1, z: 0.2, mat: slabMatWarm },
      { w: 1.5, h: 4.8, d: 0.35, x: 1.5, y: 0.4, z: -0.3, mat: slabMatDark },
      { w: 0.55, h: 2.2, d: 0.55, x: 2.9, y: 0.9, z: 0.5, mat: slabMatAccent },
    ];

    slabLayout.forEach((cfg, idx) => {
      const geo = new THREE.BoxGeometry(cfg.w, cfg.h, cfg.d);
      const mesh = new THREE.Mesh(geo, cfg.mat);
      mesh.position.set(cfg.x, cfg.y, cfg.z);
      mesh.rotation.y = -0.28;
      structureGroup.add(mesh);
      slabs.push({ mesh, geo, baseY: cfg.y, phase: idx * 0.9 });
    });

    // Thin architectural wireframe frame
    const frameGeo = new THREE.TorusGeometry(2.9, 0.015, 12, 96);
    const frameMat = new THREE.MeshBasicMaterial({
      color: 0xf4efe6,
      transparent: true,
      opacity: 0.22,
    });
    const frameRing = new THREE.Mesh(frameGeo, frameMat);
    frameRing.rotation.set(Math.PI / 2.6, 0.25, 0);
    structureGroup.add(frameRing);

    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };

    const updatePointer = (cx: number, cy: number) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerTarget.x = ((cx - rect.left) / rect.width) * 2 - 1;
      pointerTarget.y = -((cy - rect.top) / rect.height) * 2 + 1;
    };

    const onMouseMove = (e: MouseEvent) => updatePointer(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    let rafId = 0;
    const start = performance.now();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!visible) return;

      const t = (performance.now() - start) * 0.001;
      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.04;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.04;

      structureGroup.rotation.y =
        pointerCurrent.x * 0.22 + scrollRef.current.progress * 0.6;
      structureGroup.rotation.x = -pointerCurrent.y * 0.1;

      for (const s of slabs) {
        s.mesh.position.y = s.baseY + Math.sin(t * 0.7 + s.phase) * 0.12;
      }
      frameRing.rotation.z = t * 0.08;

      renderer.render(scene, camera);
    };
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
      resizeObserver.disconnect();
      io.disconnect();

      for (const s of slabs) s.geo.dispose();
      slabMatDark.dispose();
      slabMatWarm.dispose();
      slabMatAccent.dispose();
      frameGeo.dispose();
      frameMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={containerRef} className="absolute inset-0" aria-hidden="true" />;
}

/**
 * Full-bleed desktop 3D architectural backdrop for the Skord-inspired Hero.
 */
export default function SkordHeroCanvas3D({ fallback }: { fallback: ReactNode }) {
  return (
    <BackdropErrorBoundary fallback={fallback}>
      <ArchitecturalStage />
    </BackdropErrorBoundary>
  );
}
