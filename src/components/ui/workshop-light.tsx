"use client";

import { useEffect, useRef } from "react";

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform vec3 uBase;
uniform vec3 uLight;
uniform float uIntensity;
uniform float uDust;
uniform float uGrain;
uniform float uCursor;
uniform float uReveal;

out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = frag / uRes;
  float unit = min(uRes.x, uRes.y);
  vec2 p = frag / unit;
  vec2 size = uRes / unit;
  vec2 mouse = uMouse * size;
  float t = uTime;

  float sway = sin(t * 0.08) * 0.04 + (uMouse.x - 0.5) * 0.09 * uCursor;
  vec2 dir = normalize(vec2(0.62 + sway, -1.0));
  vec2 origin = vec2(size.x * 0.08, size.y + 0.32);
  vec2 d = p - origin;
  float along = dot(d, dir);
  float across = dot(d, vec2(-dir.y, dir.x));
  float width = 0.22 + along * 0.26;
  float open = smoothstep(0.0, 1.0, uReveal);
  float reach = width * mix(0.05, 1.0, open);
  float shape =
    smoothstep(reach, reach * 0.28, abs(across)) *
    smoothstep(0.0, 0.35, along) *
    exp(-along * 0.45) *
    open;

  float a = across / width;
  shape *= 1.0 - 0.48 * smoothstep(0.07, 0.0, abs(a));
  shape *= 1.0 - 0.32 * smoothstep(0.05, 0.0, abs(along - 0.85));

  float beam = 0.0;
  float dust = 0.0;

  if (shape > 0.001) {
    float haze = fbm(p * vec2(2.2, 3.0) + vec2(t * 0.03, -t * 0.045));
    float shafts = noise(vec2(across * 13.0, t * 0.12));
    beam = shape * (0.52 + 0.9 * haze) * (0.72 + 0.5 * shafts);

    for (int l = 0; l < 2; l++) {
      float fl = float(l);
      float scale = 22.0 + fl * 16.0;
      vec2 q = p * scale;
      q.y -= t * (0.35 + fl * 0.2);
      q.x += sin(t * 0.25 + fl * 2.0 + q.y * 0.08) * 0.6;
      vec2 id = floor(q);
      vec2 f = fract(q) - 0.5;
      float h = hash(id + fl * 13.1);
      vec2 offset = vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5;
      float r = length(f - offset * 0.7);
      float twinkle = 0.55 + 0.45 * sin(t * (0.8 + h * 2.0) + h * 30.0);
      dust += step(0.85, h) * smoothstep(mix(0.05, 0.13, h), 0.0, r) * twinkle * (1.0 - fl * 0.35);
    }
    dust *= smoothstep(0.02, 0.35, shape);
  }

  vec2 m = p - mouse;
  float glow = exp(-dot(m, m) * 6.5) * uCursor;

  vec3 col = uBase + uLight * (beam * uIntensity + dust * uDust * 0.65 + glow * 0.09);
  col *= mix(0.76, 1.0, smoothstep(1.25, 0.35, length((uv - 0.5) * vec2(1.2, 1.0))));
  col += (hash(frag + fract(t * 7.3) * 91.0) - 0.5) * uGrain;

  fragColor = vec4(col, 1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * Forge-inspired raw WebGL2 volumetric window-light beam shader tuned for Skill Bridge
 * (#111315 Charcoal + #0F766E / Mint-Emerald sunlit haze & floating dust motes).
 * Zero external dependencies; pauses off-screen and in hidden tabs; CSS fallback on failure.
 */
export function WorkshopLight({
  base = [0.067, 0.075, 0.082],
  light = [0.16, 0.78, 0.68],
  intensity = 0.28,
  dust = 0.65,
  grain = 0.02,
  cursor = 0.45,
}: {
  base?: [number, number, number];
  light?: [number, number, number];
  intensity?: number;
  dust?: number;
  grain?: number;
  cursor?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let teardown = () => {};

    const setup = () => {
      const gl = canvas.getContext("webgl2", {
        antialias: false,
        alpha: false,
        powerPreference: "low-power",
      });
      if (!gl) return () => {};

      const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
      const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
      const program = gl.createProgram();
      const vao = gl.createVertexArray();
      if (!vertex || !fragment || !program) return () => {};

      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return () => {};

      gl.useProgram(program);
      gl.bindVertexArray(vao);

      const at = (name: string) => gl.getUniformLocation(program, name);
      const uRes = at("uRes");
      const uTime = at("uTime");
      const uMouse = at("uMouse");
      const uReveal = at("uReveal");
      const uCursor = at("uCursor");

      gl.uniform3fv(at("uBase"), base);
      gl.uniform3fv(at("uLight"), light);
      gl.uniform1f(at("uIntensity"), intensity);
      gl.uniform1f(at("uDust"), dust);
      gl.uniform1f(at("uGrain"), grain);

      const target = { x: 0.3, y: 0.72 };
      const mouse = { ...target };
      const rect = { left: 0, top: 0, width: 1, height: 1 };
      let frame = 0;
      let visible = true;
      let stale = false;
      let last = performance.now();
      let time = 0;

      const resize = () => {
        const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.75;
        const width = Math.max(1, Math.round(canvas.clientWidth * scale));
        const height = Math.max(1, Math.round(canvas.clientHeight * scale));
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
          gl.viewport(0, 0, width, height);
        }
        gl.uniform2f(uRes, width, height);
      };

      const measure = () => {
        const box = canvas.getBoundingClientRect();
        stale = false;
        rect.left = box.left;
        rect.top = box.top;
        rect.width = box.width || 1;
        rect.height = box.height || 1;
      };

      const draw = (now: number) => {
        time += Math.min(now - last, 50) * 0.001;
        last = now;
        mouse.x += (target.x - mouse.x) * 0.04;
        mouse.y += (target.y - mouse.y) * 0.04;

        gl.uniform1f(uTime, reduceMotion ? 12 : time);
        gl.uniform1f(uReveal, reduceMotion ? 1 : Math.min(1, time / 1.6));
        gl.uniform1f(uCursor, finePointer && !reduceMotion ? cursor : 0);
        gl.uniform2f(uMouse, mouse.x, mouse.y);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };

      const loop = (now: number) => {
        draw(now);
        frame = requestAnimationFrame(loop);
      };

      const stop = () => {
        cancelAnimationFrame(frame);
        frame = 0;
      };

      const sync = () => {
        const run = !reduceMotion && visible && !document.hidden;
        if (run && !frame) {
          last = performance.now();
          frame = requestAnimationFrame(loop);
        } else if (!run && frame) {
          stop();
        }
        if (!run) draw(performance.now());
      };

      const handlePointer = (event: PointerEvent) => {
        if (!finePointer || reduceMotion) return;
        if (stale) measure();
        target.x = (event.clientX - rect.left) / rect.width;
        target.y = 1 - (event.clientY - rect.top) / rect.height;
      };

      const markStale = () => {
        stale = true;
      };

      const ro = new ResizeObserver(() => {
        resize();
        measure();
        if (!frame) draw(performance.now());
      });

      const io = new IntersectionObserver(([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        sync();
      });

      resize();
      measure();
      draw(performance.now());
      canvas.style.opacity = "0.85";
      sync();

      ro.observe(canvas);
      io.observe(canvas);
      document.addEventListener("visibilitychange", sync);
      window.addEventListener("scroll", markStale, { passive: true });
      window.addEventListener("pointermove", handlePointer, { passive: true });

      return () => {
        stop();
        ro.disconnect();
        io.disconnect();
        document.removeEventListener("visibilitychange", sync);
        window.removeEventListener("scroll", markStale);
        window.removeEventListener("pointermove", handlePointer);
        gl.deleteVertexArray(vao);
        gl.deleteProgram(program);
        gl.deleteShader(vertex);
        gl.deleteShader(fragment);
      };
    };

    const handleLost = (e: Event) => {
      e.preventDefault();
      teardown();
      teardown = () => {};
    };
    const handleRestored = () => {
      teardown = setup();
    };

    teardown = setup();
    canvas.addEventListener("webglcontextlost", handleLost);
    canvas.addEventListener("webglcontextrestored", handleRestored);

    return () => {
      teardown();
      canvas.removeEventListener("webglcontextlost", handleLost);
      canvas.removeEventListener("webglcontextrestored", handleRestored);
    };
  }, [base, cursor, dust, grain, intensity, light]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(148deg, transparent 8%, rgba(15,118,110,0.16) 24%, rgba(20,184,166,0.06) 44%, transparent 64%)",
        }}
      />
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-1000"
      />
    </div>
  );
}
