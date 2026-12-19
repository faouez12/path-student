"use client"

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"

/**
 * Film Ridge Gallery Hero
 * A dark gallery hero: a two-voice headline (a plain sans line over an italic serif
 * line) above a ridge of education & career photographs. The strip is endless and its
 * cards stand on a hill: the further a card is from the centre, the lower and slightly
 * smaller it sits, and the centre card is always on top. The strip glides on its own
 * clock of eased moves and holds, and it is yours to scrub: drag or swipe it with inertia,
 * click a card to bring it to the crown, or use the arrow keys.
 */

export type RidgePhoto = { src: string; w: number; h: number; alt: string }

export type FilmRidgeGalleryHeroProps = {
  /** The plain sans line of the headline. */
  line1?: string
  /** The italic serif line of the headline. */
  line2?: string
  body?: string
  ctaLabel?: string
  ctaHref?: string
  /** Three faint labels across the top: left, centre, right. The right one is followed by the frame counter. */
  labels?: [string, string, string]
  photos?: RidgePhoto[]
  /** Optional atmospheric backdrop rendered behind the hero content. */
  backdrop?: ReactNode
  /** Delays the entrance animation until true (e.g. after a splash screen). */
  ready?: boolean
  autoplay?: boolean
  height?: string | number
  className?: string
}

const FONT_HREF =
  "https://fonts.googleapis.com/css2?family=Roboto:wght@400;500&family=Playfair+Display:ital,wght@1,400&display=swap"

const CSS =
  ".frg-root{position:relative;box-sizing:border-box;width:100%;overflow:hidden;container-type:size;background:#111315;color:#F8F7F4;font-family:Roboto,ui-sans-serif,system-ui,sans-serif;isolation:isolate;display:flex;flex-direction:column;-webkit-font-smoothing:antialiased}" +
  ".frg-root *{box-sizing:border-box}" +
  ".frg-root img{max-width:none;display:block}" +
  ".frg-top{flex:none;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:calc(var(--frg-u) * 20px) calc(var(--frg-gut) * 1px) 0;font-size:max(11px,calc(var(--frg-u) * 7.5px));line-height:1.2;color:rgba(248,247,244,.38);letter-spacing:.02em;white-space:nowrap}" +
  ".frg-top>span:first-child{justify-self:start}" +
  ".frg-top>span:last-child{justify-self:end;font-variant-numeric:tabular-nums}" +
  ".frg-copy{position:relative;z-index:2;flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:calc(var(--frg-u) * 24px) calc(var(--frg-gut) * 1px) calc(var(--frg-u) * 14px)}" +
  ".frg-h{margin:0;font-weight:400;font-size:calc(var(--frg-hu) * 52px);line-height:.84;letter-spacing:-.014em}" +
  ".frg-l{display:block;overflow:hidden;padding:.06em .08em .16em;margin:-.06em -.08em -.16em}" +
  ".frg-l>span{display:block;transform:translateY(130%);transition:transform 1.1s cubic-bezier(.16,1,.3,1);transition-delay:var(--d,0s)}" +
  ".frg-l2{font-family:'Playfair Display',Georgia,'Times New Roman',serif;font-style:italic;letter-spacing:-.018em;margin-top:.04em;color:#F8F7F4}" +
  ".frg-b{margin:calc(var(--frg-u) * 16px) 0 0;max-width:max(320px,calc(var(--frg-u) * 250px));font-size:max(13px,calc(var(--frg-u) * 8px));line-height:1.4;color:rgba(248,247,244,.65);opacity:0;transform:translateY(10px);transition:opacity .9s ease,transform 1s cubic-bezier(.16,1,.3,1);transition-delay:var(--d,0s)}" +
  ".frg-fade{opacity:0;transition:opacity 1.2s ease;transition-delay:var(--d,0s)}" +
  ".frg-root.is-in .frg-l>span{transform:none}" +
  ".frg-root.is-in .frg-b{opacity:1;transform:none}" +
  ".frg-root.is-in .frg-fade{opacity:1}" +
  ".frg-stage{position:relative;z-index:2;flex:none;height:calc(var(--frg-t) * 214px);cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none;outline:none}" +
  ".frg-stage.is-drag{cursor:grabbing}" +
  ".frg-stage:focus-visible .frg-cta{box-shadow:0 0 0 2px #111315,0 0 0 4px rgba(15,118,110,.85)}" +
  ".frg-card{position:absolute;left:0;top:0;transform-origin:50% 0;will-change:transform}" +
  ".frg-face{position:absolute;inset:0;overflow:hidden;background:#1C1F22;box-shadow:0 calc(var(--frg-t) * 10px) calc(var(--frg-t) * 22px) calc(var(--frg-t) * -12px) rgba(0,0,0,.75);transition:transform .5s cubic-bezier(.2,.7,.2,1),filter .5s ease}" +
  ".frg-face img{width:100%;height:100%;object-fit:cover;pointer-events:none;-webkit-user-drag:none}" +
  ".frg-card:hover .frg-face{transform:translateY(calc(var(--frg-t) * -5px));filter:brightness(1.08)}" +
  ".frg-stage.is-drag .frg-card:hover .frg-face{transform:none;filter:none}" +
  ".frg-cta{position:absolute;left:50%;top:calc(var(--frg-t) * 74.5px);z-index:500;display:flex;align-items:center;justify-content:center;width:calc(var(--frg-t) * 182px);height:calc(var(--frg-t) * 35px);border-radius:calc(var(--frg-t) * 10px);color:#F8F7F4;text-decoration:none;font-size:max(13px,calc(var(--frg-u) * 13.5px));font-weight:500;letter-spacing:.02em;line-height:1;white-space:nowrap;background:rgba(15,118,110,.32);border:1px solid rgba(20,184,166,.55);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);text-shadow:0 1px 10px rgba(0,0,0,.45);opacity:0;translate:-50% 10px;transition:opacity 1s ease,translate 1.1s cubic-bezier(.16,1,.3,1),background .35s ease,border-color .35s ease;transition-delay:var(--d,0s)}" +
  ".frg-root.is-in .frg-cta{opacity:1;translate:-50% 0}" +
  ".frg-cta:hover{background:rgba(15,118,110,.88);border-color:rgba(20,184,166,.95);transition-delay:0s}" +
  ".frg-cta:focus-visible{outline:2px solid #14B8A6;outline-offset:3px}" +
  ".frg-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
  "@container (max-width:760px){.frg-top{grid-template-columns:1fr}.frg-top>span:not(:last-child){display:none}}" +
  "@container (max-aspect-ratio:4/5){.frg-copy{flex:none;margin-top:auto}.frg-stage{margin-bottom:auto}}" +
  "@media (prefers-reduced-motion:reduce){.frg-l>span,.frg-b,.frg-fade,.frg-cta,.frg-face{transition:none}}"

const uImg = (id: string, w: number, h: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`

// Verified 200 OK education-focused Unsplash photography across IT, Management & Economics
const EDUCATION_PHOTOS: RidgePhoto[] = [
  { src: uImg("photo-1523240795612-9a054b0db644", 720, 480), w: 720, h: 480, alt: "University students collaborating around laptops" },
  { src: uImg("photo-1522202176988-66273c2fd55f", 480, 600), w: 480, h: 600, alt: "Study group working together on a project" },
  { src: uImg("photo-1517245386807-bb43f82c33c4", 640, 480), w: 640, h: 480, alt: "Students attending a modern career workshop" },
  { src: uImg("photo-1524178232363-1fb2b075b655", 480, 640), w: 480, h: 640, alt: "Lecturer guiding university students in class" },
  { src: uImg("photo-1531482615713-2afd69097998", 640, 480), w: 640, h: 480, alt: "Two developers pairing on a software roadmap" },
  { src: uImg("photo-1434030216411-0b793f4b4173", 480, 480), w: 480, h: 480, alt: "Notebook and laptop setup for focused study" },
  { src: uImg("photo-1498050108023-c5249f4df085", 720, 480), w: 720, h: 480, alt: "Clean coding desk for software engineering practice" },
  { src: uImg("photo-1516321318423-f06f85e504b3", 480, 600), w: 480, h: 600, alt: "Student following an online video course on laptop" },
  { src: uImg("photo-1503676260728-1c00da094a0b", 640, 480), w: 640, h: 480, alt: "Open textbooks and study essentials on desk" },
  { src: uImg("photo-1456513080510-7bf3a84b82f8", 480, 640), w: 480, h: 640, alt: "Quiet library desk during exam preparation" },
  { src: uImg("photo-1519389950473-47ba0277781c", 720, 480), w: 720, h: 480, alt: "Team of graduates collaborating with laptops" },
  { src: uImg("photo-1509062522246-3755977927d7", 480, 480), w: 480, h: 480, alt: "Classroom discussion and mentorship session" },
  { src: uImg("photo-1488190211105-8b0e65b80b4e", 640, 480), w: 640, h: 480, alt: "Student writing notes beside a laptop" },
  { src: uImg("photo-1552664730-d307ca884978", 480, 600), w: 480, h: 600, alt: "Management team planning sprint on whiteboard" },
  { src: uImg("photo-1531545514256-b1400bc00f31", 640, 480), w: 640, h: 480, alt: "Graduates reviewing career opportunities together" },
]

// #region ridge
export const REF_W = 736
export const REF_H = 414
export const PITCH = 92
export const CARD_SIDE = 118

export const easeInOutQuint = (t: number) =>
  t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2
export const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5)

export const VKEYS: [number, number][] = [
  [0, 0], [0.4, 0.48], [2.8, 0.44], [3.25, 1.23], [3.6, 2.52], [3.95, 2.04], [4.2, 1.09], [4.45, 0.34],
  [4.65, 3.06], [4.85, 3.75], [5.15, 2.04], [5.45, 0.45], [6.2, 0.25], [6.8, 0], [7, 0], [7.2, -0.13],
  [7.6, -0.45], [8, -0.72], [8.4, -1.52], [8.8, -2.71], [9.2, -3.9], [9.6, -4.24], [10, -3.14], [10.4, -2.12],
  [10.8, -1.27], [11.2, -0.72], [11.6, -0.36], [12, -0.12], [12.25, 0], [12.4, -0.37], [12.8, -0.23], [13.2, -0.15],
  [13.6, -0.05], [13.85, 0], [14, 0], [14.2, 0.24], [14.4, 0.51], [14.6, 0.95], [14.8, 2.21], [15.05, 3.47],
  [15.3, 1.9], [15.5, 1.25], [15.7, 0.95], [15.9, 0.5], [16.05, 0.2], [16.25, 0], [19, 0],
]

export const GLIDES: [number, number, number][] = [
  [0, 7.0, -6.2],
  [7.0, 12.3, 8.55],
  [12.3, 13.95, 0.27],
  [13.95, 16.3, -2.62],
]

export const CYCLE = VKEYS[VKEYS.length - 1][0]
const STEP = 1 / 240
const TABLE: number[] = (() => {
  const speed = (t: number) => {
    let i = 0
    while (i < VKEYS.length - 2 && VKEYS[i + 1][0] <= t) i++
    const [t0, v0] = VKEYS[i]
    const [t1, v1] = VKEYS[i + 1]
    const k = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)))
    return v0 + (v1 - v0) * (0.5 - Math.cos(Math.PI * k) / 2)
  }
  const n = Math.round(CYCLE / STEP)
  const raw = [0]
  for (let i = 1; i <= n; i++) raw.push(raw[i - 1] + speed((i - 0.5) * STEP) * STEP)
  const out = raw.slice()
  for (const [a, b, by] of GLIDES) {
    const ia = Math.round(a / STEP)
    const ib = Math.round(b / STEP)
    const got = raw[ib] - raw[ia]
    const k = got === 0 ? 0 : by / got
    const base = out[ia]
    for (let i = ia + 1; i <= ib; i++) out[i] = base + (raw[i] - raw[ia]) * k
    for (let i = ib + 1; i <= n; i++) out[i] = out[ib]
  }
  return out
})()

export function scheduleAt(t: number): number {
  const u = ((t % CYCLE) + CYCLE) % CYCLE
  const f = u / STEP
  const i = Math.min(TABLE.length - 2, Math.floor(f))
  return TABLE[i] + (TABLE[i + 1] - TABLE[i]) * (f - i)
}

export function wrap(d: number, n: number): number {
  return d - n * Math.floor(d / n + 0.5)
}

export function hill(d: number): { drop: number; scale: number } {
  const a = Math.abs(d)
  const drop = 0.3 * a + 0.0068 * Math.max(0, a - 180) ** 2
  const scale = 1 - 0.09 * Math.min(1, a / 368)
  return { drop, scale }
}

export function cardSize(w: number, h: number): { w: number; h: number } {
  const ar = w / h
  return { w: CARD_SIDE * Math.sqrt(ar), h: CARD_SIDE / Math.sqrt(ar) }
}
// #endregion

type Layout = { W: number; H: number; u: number; hu: number; t: number; gut: number }

type Sim = {
  n: number
  born: number
  clock: number
  base: number
  pos: number
  vel: number
  glide: null | { from: number; to: number; t0: number; dur: number }
  drag: null | { x0: number; p0: number; lastX: number; lastT: number; moved: boolean; id: number }
  idleUntil: number
  visible: boolean
  raf: number
  last: number
  shown: number
  written: string[]
}

function measure(W: number, H: number): Layout {
  const f = Math.min(1.85, Math.max(1, 1 + (900 - W) / 500))
  const t = Math.max(0.5, Math.min(H / REF_H, (W / REF_W) * f, 2.6))
  const u = Math.min(t, 2.3)
  const gut = Math.max(20, Math.round(W * 0.139))
  const hu = Math.min(u, (W - 2 * Math.max(20, W * 0.06)) / (52 * 7.4))
  return { W, H, u, hu, t, gut: W < 760 ? Math.max(20, Math.round(W * 0.06)) : gut }
}

export default function FilmRidgeGalleryHero({
  line1 = "Careers that",
  line2 = "never sit still",
  body = "Free video roadmaps, structured profiles, and transparent AI matching to real opportunities across Tunisia and remote teams.",
  ctaLabel = "Browse Live Jobs",
  ctaHref = "/internships",
  photos = EDUCATION_PHOTOS,
  backdrop,
  ready = true,
  autoplay = true,
  height = "100svh",
  className,
}: FilmRidgeGalleryHeroProps) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const sim = useRef<Sim | null>(null)
  const [lay, setLay] = useState<Layout | null>(null)
  const [inView, setInView] = useState(false)
  const n = photos.length

  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const apply = () => {
      const r = el.getBoundingClientRect()
      if (r.width <= 0 || r.height <= 0) return
      const next = measure(r.width, r.height)
      setLay((prev) => (prev && prev.W === next.W && prev.H === next.H ? prev : next))
    }
    apply()
    const ro = new ResizeObserver(apply)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!ready) return
    let gone = false
    const go = () => {
      if (!gone) setInView(true)
    }
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts
    const wait = fonts
      ? Promise.all([fonts.load("400 46px Roboto"), fonts.load("italic 400 46px 'Playfair Display'")])
      : Promise.resolve()
    Promise.race([wait, new Promise((r) => setTimeout(r, 1400))]).then(go, go)
    return () => {
      gone = true
    }
  }, [ready])

  useEffect(() => {
    const root = rootRef.current
    const stage = stageRef.current
    if (!root || !stage || !lay || !inView || n === 0) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const T = lay.t
    const sizes = photos.map((p) => cardSize(p.w, p.h))
    const maxW = Math.max(...sizes.map((s) => s.w)) * T
    const half = lay.W / 2
    cardRefs.current.forEach((c, i) => {
      if (!c) return
      c.style.width = sizes[i].w * T + "px"
      c.style.height = sizes[i].h * T + "px"
    })

    if (!sim.current || sim.current.n !== n) {
      const mid = Math.floor(n / 2)
      sim.current = {
        n,
        born: performance.now(),
        clock: 0,
        base: mid,
        pos: mid,
        vel: 0,
        glide: null,
        drag: null,
        idleUntil: 0,
        visible: true,
        raf: 0,
        last: 0,
        shown: -1,
        written: [],
      }
    }
    const st = sim.current
    st.last = performance.now()
    st.shown = -1
    st.written = []
    st.drag = null

    const intro = (i: number, x: number, now: number) => {
      if (reduced) return 1
      const rank = Math.abs(x) / (PITCH * T)
      const t = (now - st.born - 250 - rank * 70) / 1150
      return easeOutQuint(Math.min(1, Math.max(0, t)))
    }

    const paint = (now: number) => {
      let crown = 0
      let best = Infinity
      for (let i = 0; i < n; i++) {
        const c = cardRefs.current[i]
        if (!c) continue
        const d = wrap(i - st.pos, n)
        const x = d * PITCH * T
        if (Math.abs(x) < best) {
          best = Math.abs(x)
          crown = i
        }
        const { drop, scale } = hill(x / T)
        const w = sizes[i].w * T
        const k = intro(i, x, now)
        const y = drop * T + (1 - k) * (lay.H * 0.62)
        const tx = half + x - w / 2
        const off = Math.abs(x) > half + maxW
        const tf =
          "translate3d(" + tx.toFixed(2) + "px," + y.toFixed(2) + "px,0) scale(" + scale.toFixed(4) + ")"
        const z = String(400 - Math.round(Math.abs(d) * 10))
        const key = tf + z + (off ? "h" : "")
        if (st.written[i] !== key) {
          st.written[i] = key
          c.style.transform = tf
          c.style.zIndex = z
          c.style.opacity = off ? "0" : "1"
        }
      }
      if (crown !== st.shown) {
        st.shown = crown
      }
    }

    const tick = () => {
      const now = performance.now()
      const dt = Math.min(0.05, Math.max(0, (now - st.last) / 1000))
      st.last = now
      const introDone = now - st.born > 1500
      if (st.drag) {
        // pos is written by pointer
      } else if (st.glide) {
        const g = st.glide
        const p = Math.min(1, Math.max(0, (now - g.t0) / (g.dur * 1000)))
        st.pos = g.from + (g.to - g.from) * easeInOutQuint(p)
        if (p >= 1) {
          st.glide = null
          st.idleUntil = now + 2600
        }
      } else if (Math.abs(st.vel) > 0.04) {
        st.pos += st.vel * dt
        st.vel *= Math.exp(-dt / 0.42)
        if (Math.abs(st.vel) <= 0.04) {
          const to = Math.round(st.pos)
          st.glide = { from: st.pos, to, t0: now, dur: 0.55 + Math.min(0.5, Math.abs(to - st.pos)) }
          st.vel = 0
        }
      } else if (autoplay && !reduced && introDone && now > st.idleUntil && st.visible) {
        if (st.clock === 0 && st.base !== st.pos) st.base = st.pos
        st.clock += dt
        st.pos = st.base + scheduleAt(st.clock)
      }
      paint(now)
      st.raf = requestAnimationFrame(tick)
    }

    const handBack = (now: number) => {
      st.clock = 0
      st.base = st.pos
      st.idleUntil = now + 2600
    }

    const cardAt = (target: EventTarget | null) => {
      const el = (target as HTMLElement | null)?.closest?.("[data-frg-i]") as HTMLElement | null
      return el ? Number(el.dataset.frgI) : -1
    }

    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest(".frg-cta")) return
      if (e.button !== 0) return
      st.glide = null
      st.vel = 0
      st.drag = { x0: e.clientX, p0: st.pos, lastX: e.clientX, lastT: performance.now(), moved: false, id: e.pointerId }
    }
    const onMove = (e: PointerEvent) => {
      const d = st.drag
      if (!d || e.pointerId !== d.id) return
      const dx = e.clientX - d.x0
      if (!d.moved && Math.abs(dx) > 5) {
        d.moved = true
        stage.classList.add("is-drag")
        try {
          stage.setPointerCapture(e.pointerId)
        } catch {
          /* synthetic pointers have nothing to capture */
        }
      }
      if (!d.moved) return
      const now = performance.now()
      const step = (e.clientX - d.lastX) / (PITCH * T)
      const ddt = Math.max(0.008, (now - d.lastT) / 1000)
      st.vel = st.vel * 0.6 + (-step / ddt) * 0.4
      d.lastX = e.clientX
      d.lastT = now
      st.pos = d.p0 - dx / (PITCH * T)
    }
    const onUp = (e: PointerEvent) => {
      const d = st.drag
      if (!d || e.pointerId !== d.id) return
      st.drag = null
      stage.classList.remove("is-drag")
      const now = performance.now()
      if (d.moved) {
        if (reduced || now - d.lastT > 90) st.vel = 0
        st.vel = Math.max(-14, Math.min(14, st.vel))
        if (Math.abs(st.vel) <= 0.04) {
          const to = Math.round(st.pos)
          st.glide = { from: st.pos, to, t0: now, dur: reduced ? 0.001 : 0.6 }
        }
      } else {
        const i = cardAt(e.target)
        if (i >= 0) {
          const to = st.pos + wrap(i - st.pos, n)
          st.glide = {
            from: st.pos,
            to,
            t0: now,
            dur: reduced ? 0.001 : 0.9 + Math.min(0.6, Math.abs(to - st.pos) * 0.12),
          }
        }
      }
      handBack(now)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
      e.preventDefault()
      const now = performance.now()
      const from = st.glide ? st.glide.to : st.pos
      const to = Math.round(from) + (e.key === "ArrowRight" ? 1 : -1)
      st.vel = 0
      st.glide = { from: st.pos, to, t0: now, dur: reduced ? 0.001 : 0.7 }
      handBack(now)
    }
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      st.glide = null
      st.pos += e.deltaX / (PITCH * T)
      st.vel = 0
      const now = performance.now()
      st.glide = { from: st.pos, to: Math.round(st.pos), t0: now + 140, dur: 0.6 }
      handBack(now)
    }

    stage.addEventListener("pointerdown", onDown)
    stage.addEventListener("pointermove", onMove)
    stage.addEventListener("pointerup", onUp)
    stage.addEventListener("pointercancel", onUp)
    stage.addEventListener("keydown", onKey)
    stage.addEventListener("wheel", onWheel, { passive: false })
    const io = new IntersectionObserver(([en]) => {
      st.visible = en.isIntersecting
    })
    io.observe(root)
    const onVis = () => {
      st.last = performance.now()
    }
    document.addEventListener("visibilitychange", onVis)
    st.raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(st.raf)
      io.disconnect()
      document.removeEventListener("visibilitychange", onVis)
      stage.removeEventListener("pointerdown", onDown)
      stage.removeEventListener("pointermove", onMove)
      stage.removeEventListener("pointerup", onUp)
      stage.removeEventListener("pointercancel", onUp)
      stage.removeEventListener("keydown", onKey)
      stage.removeEventListener("wheel", onWheel)
    }
  }, [lay, inView, n, photos, autoplay])

  const vars = lay
    ? ({ "--frg-u": lay.u, "--frg-hu": lay.hu, "--frg-t": lay.t, "--frg-gut": lay.gut } as CSSProperties)
    : ({ "--frg-u": 1, "--frg-hu": 1, "--frg-t": 1, "--frg-gut": 100, visibility: "hidden" } as CSSProperties)

  return (
    <section
      ref={rootRef}
      className={"frg-root" + (inView ? " is-in" : "") + (className ? " " + className : "")}
      style={{ height, ...vars }}
      aria-label={line1 + " " + line2}
    >
      <link rel="stylesheet" href={FONT_HREF} />
      <style>{CSS}</style>
      {backdrop}
      <div className="frg-copy">
        <h1 className="frg-h">
          <span className="frg-l">
            <span style={{ "--d": "0.15s" } as CSSProperties}>{line1}</span>
          </span>
          <span className="frg-l frg-l2">
            <span style={{ "--d": "0.32s" } as CSSProperties}>{line2}</span>
          </span>
        </h1>
        <p className="frg-b" style={{ "--d": "0.55s" } as CSSProperties}>
          {body}
        </p>
      </div>
      <div
        ref={stageRef}
        className="frg-stage"
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label="Education gallery strip. Drag, or use the left and right arrow keys, to move it."
      >
        {photos.map((p, i) => (
          <div
            key={p.src + i}
            ref={(el) => {
              cardRefs.current[i] = el
            }}
            className="frg-card"
            data-frg-i={i}
            style={{ transform: "translate3d(-9999px,0,0)" }}
          >
            <div className="frg-face">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.src}
                alt={p.alt}
                width={p.w}
                height={p.h}
                loading="eager"
                decoding="async"
                draggable={false}
              />
            </div>
          </div>
        ))}
        <a className="frg-cta" href={ctaHref} style={{ "--d": "0.85s" } as CSSProperties}>
          {ctaLabel}
        </a>
      </div>
    </section>
  )
}
