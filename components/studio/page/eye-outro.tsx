// PROTOTYPE 4 — the closing. The page opened with an eye waking up; it does not close at the end, it opens onto you.
// The eye wanders while a ring of glyphs repeats the thesis ("toda interface esconde um sistema") and adds the
// invitation; then it stops and looks at the reader, the pupil dilates, and the scroll dives into it: the contact
// lives inside the pupil. Same renderer and glyph language as the hero. Pointer/touch moves the gaze until it locks;
// reduced motion = no blinking, saccades or rotation, the dive still follows the scroll.

"use client"

import { useEffect, useRef } from "react"
import { rgb, type Palette } from "../palettes"
import { LINKS } from "./terrain-sections"
import { clamp, smooth, useStickyProgress } from "./scroll"
import { AsciiCanvas, FrameBudget, RAMP, glyph, type GridSpec } from "./ascii-engine"
import { CREDS, CREDS_EN, langOf, useBase } from "./studio"
import { isStill, watchStill } from "@/lib/motion"

const label = "font-mono text-[11px] uppercase tracking-[0.22em]"
const body = "font-mono text-[13px] leading-relaxed md:text-[15px]"
const display = { fontFamily: "var(--font-bebas)" } as const

const FG = 1, A1 = 2, A2 = 3, AMB = 4
// DRAFT: the second sentence is new copy
const ring = (a: string, b: string) => [...(a + b)].map((c, i) => ({ g: glyph(c), b: i >= a.length }))
const RINGS = {
  pt: ring("TODA INTERFACE ESCONDE UM SISTEMA · ", "O PRÓXIMO PODE SER O SEU · "),
  en: ring("EVERY INTERFACE HIDES A SYSTEM · ", "THE NEXT ONE COULD BE YOURS · "),
}
const DIR_G = [..."-\\|/"].map(glyph)
const RAMP_G = [...RAMP].map(glyph)
const G_DOT = glyph("·"), G_BLOCK = glyph("█"), G_HASH = glyph("#"), G_EQ = glyph("="), G_TILDE = glyph("~")
const dirGlyph = (a: number) => {
  let x = a % Math.PI
  if (x < 0) x += Math.PI
  return DIR_G[Math.round(x / (Math.PI / 4)) % 4]
}
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}
const level = (v: number) => (v > 0.78 ? 3 : v > 0.52 ? 2 : v > 0.3 ? 1 : 0)
const BEAT = 1.1
const beat = (t: number) => {
  const ph = t % BEAT
  return Math.exp(-((ph / 0.07) ** 2)) + 0.55 * Math.exp(-(((ph - 0.24) / 0.07) ** 2))
}
const mix = (a: string, b: string, t: number) => {
  const A = rgb(a), B = rgb(b)
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`
}

export function EyeOutro({ pal, id }: { pal: Palette; id?: string }) {
  const en = langOf(useBase()) === "en"
  const RING = RINGS[en ? "en" : "pt"]
  const canvas = useRef<HTMLCanvasElement>(null)
  const text = useRef<HTMLDivElement>(null)
  const st = useRef({ p: 0, inView: false, tx: 0, ty: 0, gx: 0, gy: 0, lastInput: -99, nextSaccade: 0, blinkT: -9, nextBlink: 2 })
  const ref = useStickyProgress<HTMLElement>((p, inView) => {
    st.current.p = p
    st.current.inView = inView
  })

  useEffect(() => {
    const cv = canvas.current!
    const s = st.current
    let reduce = isStill()
    const offMotion = watchStill((v) => { reduce = v; lastP = -1 })
    const small = matchMedia("(pointer: coarse)").matches || innerWidth < 768
    const spec: GridSpec = small ? { cw: 4, ch: 7, px: 2 } : { cw: 5, ch: 8, px: 2 }
    const budget = new FrameBudget(small ? 24 : 30)
    let grid: AsciiCanvas | null = null
    let W = 0, H = 0, raf = 0, lastP = -1, alive = true
    const eye = { x: 0, y: 0, A: 1 }

    const setup = () => {
      if (!grid) return
      W = document.documentElement.clientWidth
      H = innerHeight
      grid.resize(W, H)
      lastP = -1
    }

    const draw = (tms: number) => {
      raf = requestAnimationFrame(draw)
      if (!s.inView || !grid) return
      const p = s.p
      if (reduce) {
        if (Math.abs(p - lastP) < 0.0008) return
      } else if (!budget.due(tms)) return
      lastP = p
      const t = reduce ? 0 : tms / 1000
      const narrow = W < 768

      // wander → look at the reader → pupil dilates → dive into it; the contact is inside
      const look = smooth(0.26, 0.42, p)
      const dil = smooth(0.34, 0.56, p)
      const dive = smooth(0.5, 0.86, p)
      const tIn = smooth(0.76, 0.92, p)
      if (text.current) {
        text.current.style.opacity = String(tIn)
        text.current.style.transform = `translateY(${Math.round((1 - tIn) * 6) * 4}px)`
        text.current.style.pointerEvents = tIn > 0.5 ? "auto" : "none"
      }
      let open = 1
      if (!reduce && look < 0.5) {
        if (t > s.nextBlink) {
          s.blinkT = t
          s.nextBlink = t + 3 + Math.random() * 4
        }
        const b = t - s.blinkT
        if (b < 0.26) open *= b < 0.08 ? 1 - b / 0.08 : (b - 0.08) / 0.18
      }
      if (!reduce && t - s.lastInput > 2.5 && t > s.nextSaccade) {
        s.tx = (Math.random() * 2 - 1) * 0.7
        s.ty = (Math.random() * 2 - 1) * 0.4
        s.nextSaccade = t + 0.8 + Math.random() * 2
      }
      s.gx += (s.tx - s.gx) * 0.3
      s.gy += (s.ty - s.gy) * 0.3

      const A0 = narrow ? W * 0.42 : Math.min(W * 0.2, H * 0.4)
      const ri0 = A0 * (narrow ? 0.5 : 0.43)
      const rpK = 0.36 + dil * 0.3
      // zoom until the dilated pupil covers the whole screen
      const z = 1 + Math.pow(dive, 2.2) * ((Math.hypot(W, H) * 0.62) / (ri0 * rpK) - 1)
      const A = A0 * z
      const B = A * (narrow ? 0.66 : 0.55)
      const ri = A * (narrow ? 0.5 : 0.43)
      const cx = W / 2, cy = H * ((narrow ? 0.4 : 0.42) + ((narrow ? 0.44 : 0.46) - (narrow ? 0.4 : 0.42)) * dive)
      const free = 1 - look
      const gx = s.gx * free * (A - ri) * 0.45, gy = s.gy * free * B * 0.3
      const icx = cx + gx, icy = cy + gy
      eye.x = icx
      eye.y = icy
      eye.A = A
      const hb = reduce ? 0 : beat(t)
      const beatPh = reduce ? 0 : (t % BEAT) / BEAT
      const rp = ri * (rpK + hb * 0.04 * (1 - dive))

      const wOf = (u: number) => Math.max(0, u < 0 ? 1 - Math.pow(-u, 2.4) : 1 - u * u)
      const lidU = (u: number) => cy + B * 0.18 * wOf(u) - open * B * 0.82 * Math.pow(wOf(u), narrow ? 1 : 0.75)
      const lidL = (u: number) => cy + B * 0.18 * wOf(u) + open * B * 0.5 * Math.pow(wOf(u), 1.1)
      const slope = (f: (u: number) => number, u: number) => Math.atan((f(u + 0.01) - f(u - 0.01)) / (0.02 * A))

      const { cw, ch, px } = grid.spec
      const cellW = cw * px, cellH = ch * px
      grid.clear()
      for (let r = 0; r < grid.rows; r++) {
        const py = (r + 0.5) * cellH
        for (let c = 0; c < grid.cols; c++) {
          const pxl = (c + 0.5) * cellW
          const u = (pxl - cx) / A
          const au = Math.abs(u)
          if (au < 1.02 && wOf(u) > 0) {
            const yu = lidU(u), yl = lidL(u)
            if (py > yu - cellH * 1.1 && py < yu + cellH * 0.35 && au < 0.99) {
              const a = slope(lidU, u)
              grid.put(c, r, Math.abs(a) < 0.18 ? G_EQ : dirGlyph(a), FG, 3)
              continue
            }
            if (open > 0.03 && Math.abs(py - yl) < cellH * 0.5 && au < 0.97) {
              grid.put(c, r, dirGlyph(slope(lidL, u)), FG, 1)
              continue
            }
            if (py > yu && py < yl) {
              const ix = pxl - icx, iy = py - icy
              const rr = Math.hypot(ix, iy)
              const hx = ix + ri * 0.4, hy = iy + ri * 0.36
              if (dive < 0.04 && Math.abs(hx) < Math.max(ri0 * 0.14, cellW) && Math.abs(hy) < Math.max(ri0 * 0.1, cellH * 0.8)) {
                grid.put(c, r, G_BLOCK, FG, 3)
                continue
              }
              if (rr < rp) continue
              if (rr < ri) {
                const q = (rr - rp) / (ri - rp)
                const th = Math.atan2(iy, ix)
                const fib = hash(Math.floor(((th + Math.PI) / (2 * Math.PI)) * 240), 3)
                const wave = reduce ? 0 : Math.exp(-(((q - beatPh * 1.7) / 0.09) ** 2))
                if (q > 0.9) {
                  grid.put(c, r, G_HASH, A2, 1)
                  continue
                }
                if (Math.abs(q - (0.32 + 0.045 * Math.sin(th * 14))) < 0.04) {
                  grid.put(c, r, G_TILDE, AMB, 3)
                  continue
                }
                const v = clamp(0.22 + fib * 0.6 + wave * 0.4)
                if (v < 0.3) continue
                grid.put(c, r, dirGlyph(th), q < 0.3 ? A1 : q < 0.62 ? AMB : A2, level(v))
                continue
              }
              const v = clamp(Math.min(py - yu, yl - py) / (cellH * 2.4)) * (0.28 + (1 - au) * 0.42)
              if (v > 0.15 && hash(c, r) < 0.5 + v * 0.5) grid.put(c, r, RAMP_G[1 + Math.min(2, (v * 4) | 0)], FG, v > 0.5 ? 1 : 0)
              continue
            }
          }
          // faint rings that breathe with the beat, only around the eye
          const d = Math.hypot(pxl - icx, py - icy)
          if (d > A * 1.1 && d < A * 2.4 && Math.sin(d / (cellH * 1.8) - t * 2.2) > 0.96 && hash(c, r) < 0.25 + hb * 0.3) {
            grid.put(c, r, G_DOT, FG, 0)
          }
        }
      }
      // lashes: up while open, hanging when it closes, like the opening in reverse
      const flip = smooth(0.1, 0.42, open)
      for (let k = -12; k <= 12; k += 2) {
        const u = k / 14
        const out = u < 0 ? -1 : 1
        let x = cx + u * A, y = lidU(u) - cellH * 0.6
        let ang = flip * (-Math.PI / 2 + u * 1.15) + (1 - flip) * (Math.PI / 2 - u)
        const L = Math.round((narrow ? 2 : 3) * (0.5 + Math.abs(u) * 0.9))
        for (let step = 0; step < L; step++) {
          x += Math.cos(ang) * cellH * 0.7
          y += Math.sin(ang) * cellH * 0.7
          grid.put(Math.floor(x / cellW), Math.floor(y / cellH), dirGlyph(ang), FG, step === 0 ? 2 : 1)
          ang += out * 0.28 * (flip > 0.5 ? 1 : -1)
        }
      }
      // the ring: the page's thesis and the invitation, turning around the eye, flying out with the dive
      const Rr = A * (narrow ? 1.1 : 1.34)
      if (Rr < Math.hypot(W, H)) {
        // one glyph per cell along the ellipse, so letters neither collide on the sides nor gap at the top
        const rot = (reduce ? 0 : t * 0.06) + p * 1.6
        let a = rot - Math.PI / 2, k = 0
        while (a < rot + Math.PI * 1.5 && k < 2000) {
          const ch = RING[k++ % RING.length]
          const da = 1.05 / Math.hypot((Rr * Math.sin(a)) / cellW, (Rr * 0.92 * Math.cos(a)) / cellH)
          if (!ch.g) { a += da; continue }
          grid.put(Math.floor((icx + Math.cos(a) * Rr) / cellW), Math.floor((cy + Math.sin(a) * Rr * 0.92) / cellH), ch.g, ch.b ? A1 : FG, ch.b ? 3 : 1)
          a += da
        }
      }
      grid.flush()
    }

    const aim = (x: number, y: number) => {
      s.tx = clamp((x - eye.x) / (eye.A * 1.6), -1, 1)
      s.ty = clamp((y - eye.y) / (eye.A * 1.2), -1, 1)
      s.lastInput = performance.now() / 1000
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") aim(e.clientX, e.clientY)
    }
    const onTouch = (e: TouchEvent) => {
      const tt = e.touches[0]
      if (tt) aim(tt.clientX, tt.clientY)
    }
    document.fonts.ready.then(() => {
      if (!alive) return
      grid = new AsciiCanvas(cv, spec, [pal.fg, pal.a1, pal.a2, mix(pal.a1, pal.fg, 0.45)], pal.bg)
      setup()
      raf = requestAnimationFrame(draw)
    })
    addEventListener("resize", setup)
    addEventListener("pointermove", onMove)
    addEventListener("touchstart", onTouch, { passive: true })
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      removeEventListener("resize", setup)
      removeEventListener("pointermove", onMove)
      removeEventListener("touchstart", onTouch)
      offMotion()
    }
  }, [pal])

  return (
    <section ref={ref} id={id} className="relative" style={{ height: "220vh", background: pal.bg, color: pal.fg }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden" style={{ borderTop: `1px solid ${pal.fg}33` }}>
        <canvas ref={canvas} className="absolute left-0 top-0" style={{ imageRendering: "pixelated" }} aria-hidden />
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 42%, transparent 38%, rgba(0,0,0,.55) 100%)" }} />
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "repeating-linear-gradient(to bottom, transparent 0 3px, rgba(0,0,0,.22) 3px 4px)" }} />
        <div ref={text} className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 text-center opacity-0 md:px-12">
          <p className={label} style={{ color: pal.a2 }}>{en ? "Contact" : "Contato"}</p>
          {/* DRAFT */}
          <h2 className="mt-3 text-[clamp(3.4rem,10vw,9rem)] leading-[0.82]" style={display}>{en ? "LET’S TALK." : "VAMOS CONVERSAR."}</h2>
          <p className={`${body} mx-auto mt-4 max-w-xl`} style={{ color: pal.mute }}>{en ? `Software Engineer · Mid-level Full Stack. ${CREDS_EN}.` : `Engenheiro de Software · Full Stack Pleno. ${CREDS}.`}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {LINKS.map((l, i) => (
              <a key={l.label} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer"
                className={`${label} px-5 py-3 ${i === 0 ? "s-btn" : "s-ghost"}`}
                style={i === 0 ? { color: pal.bg } : { border: `1px solid ${pal.fg}`, color: pal.fg }}>
                {l.label} ↗
              </a>
            ))}
          </div>
          <div className={`${label} absolute inset-x-5 bottom-6 flex flex-wrap items-center justify-between gap-3 pt-4 pr-16 text-left md:inset-x-12 md:bottom-8`} style={{ color: pal.mute, borderTop: `1px solid ${pal.fg}22` }}>
            <span>© 2026 Sérgio Alexandre</span>
            {/* DRAFT */}
            <span>{en ? "Drawn in glyphs, rendered from scratch" : "Desenhado em glifos, renderizado do zero"}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
