// PROTOTYPE 3 — "Sinal ASCII": the same flight over the terrain as prototype 2, rendered as pixel-art ASCII.
// 3D comes from voxel-space raycasting (front to back, one column of cells at a time, with occlusion), so it
// reads as depth without any 3D library. Built for phones first: few chunky cells, 24 fps cap, tap ripples,
// and the cases live in a fixed card instead of labels that fly out of the screen.

"use client"

import { useEffect, useRef } from "react"
import type { Palette } from "../palettes"
import { CASES } from "./sections"
import { CasesProof, ContactScope, Counters } from "./terrain-sections"
import { Decisions, SystemSection } from "./more-sections"
import { HoleTrigger } from "./egg"
import { HeroSplit } from "./recruiter"
import { clamp, smooth, useStickyProgress } from "./scroll"
import { AsciiCanvas, BLOCKS, FrameBudget, NOISE, RAMP, glyph, gridSpec } from "./ascii-engine"

const mono = "font-mono text-[11px] uppercase tracking-[0.3em]"
const PEAKS = [
  { x: -9, z: 40, c: CASES[0] },
  { x: 9, z: 60, c: CASES[1] },
  { x: -5, z: 80, c: CASES[2] },
]
const PEAK_H = 7.5
const CAM_KEYS: [number, number][] = [[0, -6], [0.18, 4], [0.28, 16], [0.84, 94], [1, 104]]
const camZAt = (p: number) => {
  for (let i = 1; i < CAM_KEYS.length; i++) {
    if (p <= CAM_KEYS[i][0]) {
      const [p0, z0] = CAM_KEYS[i - 1], [p1, z1] = CAM_KEYS[i]
      return z0 + ((p - p0) / (p1 - p0)) * (z1 - z0)
    }
  }
  return CAM_KEYS[CAM_KEYS.length - 1][1]
}
const chapterAt = (p: number) => (p < 0.14 ? 0 : p < 0.34 ? 1 : p < 0.86 ? 2 : 3)
const HUD = ["I · SINAL", "II · RUÍDO", "III · RELEVO", "IV · DISPONÍVEL"]
const noise = (x: number, z: number, t: number) =>
  Math.sin(x * 0.21 + z * 0.13 + t * 0.6) * 0.5 + Math.sin(x * 0.47 - z * 0.31 - t * 0.4) * 0.3 + Math.sin(x * 0.09 + z * 0.51 + t * 0.25) * 0.4

// tones: index into the colour list given to AsciiCanvas, plus one
const FG = 1, A1 = 2, A2 = 3 // 4 = mute, reserved
const G_UNDER = glyph("_"), G_DASH = glyph("-"), G_TILDE = glyph("~"), G_BAR = glyph("|"), G_DOT = glyph("·"), G_PLUS = glyph("+")
const RAMP_G = [...RAMP].map(glyph)
const BLOCK_G = [...BLOCKS].map(glyph)
const NOISE_G = [...NOISE].map(glyph)

export function AsciiTerrainPage({ pal }: { pal: Palette }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const chapters = useRef<(HTMLDivElement | null)[]>([])
  const hud = useRef<HTMLSpanElement>(null)
  const card = useRef<HTMLAnchorElement>(null)
  const cardMeta = useRef<HTMLSpanElement>(null)
  const cardTitle = useRef<HTMLSpanElement>(null)
  const st = useRef({ p: 0, inView: true, mx: 0, my: 0, camX: 0, tapT: -99 })

  const ref = useStickyProgress<HTMLElement>((p, inView) => {
    st.current.p = p
    st.current.inView = inView
  })

  useEffect(() => {
    const cv = canvas.current!
    const s = st.current
    const coarse = matchMedia("(pointer: coarse)").matches
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    const budget = new FrameBudget(coarse || innerWidth < 768 ? 24 : 30)
    let grid: AsciiCanvas | null = null
    let W = 0, H = 0, raf = 0, lastP = -1, chapter = -1, glitchUntil = 0, active = -2, quality = 1, frame = 0
    let ybuf = new Int16Array(0), shift = new Int8Array(0)
    let alive = true

    const setup = () => {
      if (!grid) return
      // clientWidth leaves out the scrollbar, so markers clamped to the grid stay fully on screen
      W = document.documentElement.clientWidth
      H = innerHeight
      grid.resize(W, H)
      ybuf = new Int16Array(grid.cols)
      shift = new Int8Array(grid.rows)
      lastP = -1
    }

    const showCase = (i: number) => {
      if (i === active || !card.current) return
      active = i
      const el = card.current
      if (i < 0) {
        el.style.opacity = "0"
        el.style.pointerEvents = "none"
        el.tabIndex = -1
        return
      }
      const c = PEAKS[i].c
      el.href = c.url
      el.tabIndex = 0
      if (cardMeta.current) cardMeta.current.textContent = `${c.n} / 03 · ${c.status}`
      if (cardTitle.current) cardTitle.current.textContent = c.t
      el.style.opacity = "1"
      el.style.pointerEvents = "auto"
    }

    const draw = (tms: number) => {
      raf = requestAnimationFrame(draw)
      if (!s.inView || !grid) return
      const p = s.p
      if (reduce) {
        if (Math.abs(p - lastP) < 0.0008) return
      } else if (!budget.due(tms)) return
      lastP = p
      const t0 = performance.now()
      frame++
      // ambient time moves in 12 steps per second: the "on twos" cadence of pixel-art animation
      const t = reduce ? 0 : Math.floor(tms / 83) * 0.083
      const tSec = tms / 1000

      const chap = chapterAt(p)
      if (chap !== chapter) {
        if (chapter !== -1 && !reduce) glitchUntil = tms + 260
        chapter = chap
        if (hud.current) hud.current.textContent = `> ${HUD[chap]}`
      }

      // same chapter curves as the line terrain: noise -> peaks -> calm, clean signal
      const order = smooth(0.8, 0.97, p)
      const calm = (d: number) => clamp((order * 100 - d) / 26)
      const noiseAmp = 0.5 + smooth(0.08, 0.2, p) * 2.4 - smooth(0.3, 0.45, p) * 1.2
      const peakAmp = smooth(0.24, 0.36, p)
      const camZ = camZAt(p)
      const camY = 16 - smooth(0.05, 0.3, p) * 7 + smooth(0.86, 1, p) * 10
      const next = PEAKS.find((pk) => pk.z > camZ + 2)
      s.camX += (((next ? next.x * 0.55 : 0) * (1 - order) + s.mx * 4) - s.camX) * 0.08
      const camX = s.camX
      const f = H * 1.05
      // a tall phone screen would leave half of it as empty sky, so the horizon sits higher in portrait
      const base = H > W * 1.2 ? 0.27 : 0.4
      const horizon = H * (base + smooth(0.3, 0.5, p) * 0.1 + s.my * 0.03 - smooth(0.86, 1, p) * 0.12)
      const mxWorld = camX + s.mx * 22, mzWorld = camZ + 24
      const ripGain = coarse ? Math.exp(-Math.max(0, tSec - s.tapT) * 0.9) : 1
      const ripPhase = coarse ? (tSec - s.tapT) * 7 : t * 4

      const h = (x: number, z: number) => {
        const k = 1 - calm(z - camZ)
        let y = noise(x, z, t) * noiseAmp * k
        for (const pk of PEAKS) {
          const dx = x - pk.x, dz = z - pk.z
          y += PEAK_H * peakAmp * k * Math.exp(-(dx * dx + dz * dz) / 60)
        }
        const r = Math.hypot(x - mxWorld, z - mzWorld)
        y += 1.4 * ripGain * Math.sin(r * 1.2 - ripPhase) * Math.exp(-r * 0.12) * (1 - order)
        y += (1 - k) * 0.6 * Math.sin(x * 0.3 - t * 1.3)
        return y
      }

      const { cw, ch, px } = grid.spec
      const cellW = cw * px, cellH = ch * px
      const cols = grid.cols, rows = grid.rows
      grid.clear()
      ybuf.fill(rows)

      // voxel space: for every column, march away from the camera and only paint cells nothing nearer covered
      for (let c = 0; c < cols; c++) {
        const sx = (c + 0.5) * cellW
        let dz = 2.2, prevY = NaN, prevBand = -1
        while (dz < 118) {
          const z = camZ + dz
          const k = f / dz
          const wx = camX + (sx - W / 2) / k
          const y = h(wx, z)
          const ry = Math.floor((horizon + (camY - y) * k) / cellH)
          const band = Math.floor(z / 3.2)
          const top = ybuf[c]
          if (ry < top) {
            const fog = 1 - clamp((dz - 6) / 108)
            const slope = Number.isNaN(prevY) ? 0 : y - prevY
            const light = clamp(0.45 + slope * 0.9, 0.08, 1)
            const contour = band !== prevBand
            const tone = y > 4.2 ? A1 : Math.hypot(wx - mxWorld, z - mzWorld) < 5 * ripGain ? A2 : FG
            for (let r = Math.max(0, ry); r < top; r++) {
              const edge = r === ry
              const depthIn = (r - ry) / Math.max(1, top - ry) // 0 at the ridge, 1 at the foot of the slope
              let shade = fog * (edge ? 0.55 + light * 0.45 : light * (1 - depthIn * 0.55))
              let g: number
              if (edge && contour) {
                g = Math.abs(slope) < 0.18 ? G_UNDER : dz < 40 ? G_TILDE : G_DASH
                shade = Math.min(1, shade + 0.25)
              } else if (dz < 22 && !edge) {
                g = BLOCK_G[Math.min(3, Math.floor(shade * 4))] // near field: chunky dithered pixels
              } else {
                g = RAMP_G[Math.max(1, Math.min(RAMP_G.length - 1, Math.floor(shade * RAMP_G.length)))]
              }
              if (shade < 0.1) continue
              let lv = shade > 0.78 ? 3 : shade > 0.52 ? 2 : shade > 0.3 ? 1 : 0
              if (tone === A1 && !edge) lv = Math.min(lv, 1) // peaks: bright ridges, dim faces, so the accent stays an accent
              grid.put(c, r, g, tone, lv)
            }
            ybuf[c] = Math.max(0, ry)
            if (ry <= 0) break
          }
          prevY = y
          prevBand = band
          dz += (0.35 + dz * 0.022) * quality
        }
      }

      // sky: sparse static, fixed per cell (hash), twinkling slowly; only touches cells the terrain left empty
      // stays empty on the opening chapter, where the name and the stack list sit on top of it
      const tw = Math.floor(tms / 400)
      const sky = 0.03 * smooth(0.12, 0.22, p)
      for (let c = 0; sky > 0.001 && c < cols; c++) {
        for (let r = 0; r < ybuf[c]; r++) {
          const hsh = Math.sin(c * 127.1 + r * 311.7) * 43758.5453
          const v = hsh - Math.floor(hsh)
          if (v > sky) continue
          const on = reduce || ((v * 1000 + tw) | 0) % 5 !== 0
          if (on) grid.put(c, r, v < 0.006 ? G_PLUS : G_DOT, FG, v < 0.012 ? 1 : 0)
        }
      }

      // case markers, drawn in the grid itself and clamped inside it
      const narrow = cols < 70
      let best = -1, bestDz = 1e9
      PEAKS.forEach((pk, i) => {
        const dz = pk.z - camZ
        if (dz < 3 || dz > 78 || peakAmp < 0.4 || order > 0.5) return
        const k = f / dz
        const cx = Math.floor((W / 2 + (pk.x - camX) * k) / cellW)
        const cy = Math.floor((horizon + (camY - (PEAK_H * peakAmp + 0.6)) * k) / cellH)
        const label = narrow ? `[${pk.c.n}]` : `[${pk.c.n} ${pk.c.t}]`
        const lx = Math.round(clamp(cx - Math.floor(label.length / 2), 0, cols - label.length))
        const ly = Math.round(clamp(cy - 4, 2, rows - 4))
        grid!.text(lx, ly, label, A2, 3)
        for (let yy = ly + 1; yy < Math.min(cy, rows); yy++) grid!.put(Math.round(clamp(cx, 0, cols - 1)), yy, G_BAR, A2, 2)
        if (dz > 6 && dz < 46 && dz < bestDz) {
          best = i
          bestDz = dz
        }
      })
      showCase(best)

      // signal noise: a few cells flicker to code glyphs, a few times a second
      if (!reduce && frame % 3 === 0) {
        const n = Math.floor(cols * rows * 0.004)
        for (let i = 0; i < n; i++) {
          const idx = (Math.random() * cols * rows) | 0
          if (grid.tone[idx]) {
            grid.chars[idx] = NOISE_G[(Math.random() * NOISE_G.length) | 0]
            grid.tone[idx] = A1
          }
        }
      }

      // chapter change: a short glitch (row tearing + scrambled glyphs), then back to clean
      if (tms < glitchUntil) {
        for (let y = 0; y < rows; y++) shift[y] = Math.random() < 0.22 ? ((Math.random() * 9) | 0) - 4 : 0
        for (let i = 0; i < cols * rows * 0.08; i++) {
          const idx = (Math.random() * cols * rows) | 0
          grid.chars[idx] = NOISE_G[(Math.random() * NOISE_G.length) | 0]
          grid.tone[idx] = Math.random() < 0.5 ? A2 : A1
          grid.level[idx] = 3
        }
        grid.flush(shift)
      } else grid.flush()

      // chapter overlays
      const ranges: [number, number, number, number][] = [[-1, -0.5, 0.1, 0.16], [0.14, 0.2, 0.3, 0.36], [0.34, 0.4, 0.78, 0.84], [0.88, 0.94, 1.01, 1.02]]
      chapters.current.forEach((el, i) => {
        if (!el) return
        const [a, b, c2, d] = ranges[i]
        const o = smooth(a, b, p) * (1 - smooth(c2, d, p))
        el.style.opacity = String(o)
        el.style.transform = `translateY(${Math.round((1 - o) * 6) * 4}px)` // moves in 4px steps, like the grid
      })

      // slow device: thin out the depth samples instead of dropping frames
      const ema = budget.record(performance.now() - t0)
      if (ema > 10 && quality < 2) quality += 0.25
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      s.mx = (e.clientX / innerWidth) * 2 - 1
      s.my = (e.clientY / innerHeight) * 2 - 1
    }
    const onTouch = (e: TouchEvent) => {
      const tt = e.touches[0]
      if (!tt) return
      s.mx = (tt.clientX / innerWidth) * 2 - 1
      s.my = 0
      s.tapT = performance.now() / 1000
    }

    document.fonts.ready.then(() => {
      if (!alive) return
      grid = new AsciiCanvas(cv, gridSpec(innerWidth, coarse), [pal.fg, pal.a1, pal.a2, pal.mute], pal.bg)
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
    }
  }, [pal])

  const big = "text-[clamp(3.2rem,9vw,9rem)] leading-[0.84]"
  const box = { background: pal.bg, border: `1.5px solid ${pal.fg}`, boxShadow: `8px 8px 0 ${pal.a1}` }
  return (
    <main style={{ background: pal.bg, color: pal.fg }}>
      <section ref={ref} id="hero" className="relative" style={{ height: "320vh" }}>
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <canvas ref={canvas} className="absolute left-0 top-0" style={{ imageRendering: "pixelated" }} aria-hidden />
          {/* CRT scanlines: one static layer, no per-frame cost */}
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "repeating-linear-gradient(to bottom, transparent 0 3px, rgba(0,0,0,.22) 3px 4px)" }} />
          <span ref={hud} className={`${mono} pointer-events-none absolute bottom-6 left-6 px-2 py-1 md:left-10`} style={{ color: pal.a1, background: pal.bg }}>&gt; I · SINAL</span>

          <div ref={(el) => { chapters.current[0] = el }} className="pointer-events-none absolute inset-0">
            <HeroSplit pal={pal} />
          </div>
          <div ref={(el) => { chapters.current[1] = el }} className="pointer-events-none absolute bottom-[14vh] left-4 right-4 opacity-0 md:left-16 md:right-auto"><div className="p-6 md:p-8" style={box}>
            <p className={mono} style={{ color: pal.a1 }}>$ como-eu-trabalho</p>
            <h2 className={`${big} mt-3`} style={{ fontFamily: "var(--font-bebas)" }}>DO PEDIDO VAGO<br />AO PRODUTO NO AR.</h2>
            <p className="mt-5 max-w-lg text-xl italic" style={{ fontFamily: "var(--font-literata)", color: pal.mute }}>Modelagem, API, front end, testes, cobrança e entrega. Ponta a ponta.</p>
          </div></div>
          <div ref={(el) => { chapters.current[2] = el }} className="pointer-events-none absolute left-4 top-[12vh] max-w-xs opacity-0 md:left-16"><div className="p-5" style={{ ...box, boxShadow: `6px 6px 0 ${pal.a1}` }}>
            <p className={mono} style={{ color: pal.a1 }}>$ ls cases/</p>
            <h2 className="mt-3 text-5xl leading-[0.9]" style={{ fontFamily: "var(--font-bebas)" }}>TRÊS PRODUTOS<br />REAIS.</h2>
            <p className={`${mono} mt-4`} style={{ color: pal.fg }}>cada pico é um case · abra pelo card</p>
          </div></div>
          <div ref={(el) => { chapters.current[3] = el }} className="pointer-events-none absolute bottom-[12vh] left-4 right-4 opacity-0 md:left-16 md:right-auto"><div className="p-6 md:p-8" style={box}>
            <p className={mono} style={{ color: pal.a1 }}>$ status --disponivel</p>
            <h2 className={`${big} mt-3`} style={{ fontFamily: "var(--font-bebas)" }}>VAGAS DE<br />FULL STACK PLENO.</h2>
            <p className="mt-5 max-w-md text-xl italic" style={{ fontFamily: "var(--font-literata)", color: pal.mute }}>Remoto no Brasil ou Londrina, CLT. Abaixo, os números e os cases em detalhe. ↓</p>
          </div></div>

          {/* the case under the camera, always inside the screen and big enough to tap */}
          <a
            ref={card}
            target="_blank"
            rel="noreferrer"
            tabIndex={-1}
            className="absolute bottom-16 left-4 right-4 flex min-h-[56px] items-center justify-between gap-4 px-4 py-3 opacity-0 transition-opacity duration-150 md:left-auto md:right-10 md:w-[30rem]"
            style={{ background: pal.bg, border: `1.5px solid ${pal.a2}`, boxShadow: `4px 4px 0 ${pal.a1}`, color: pal.fg, pointerEvents: "none" }}
          >
            <span>
              <span ref={cardMeta} className={`${mono} block`} style={{ color: pal.a2 }} />
              <span ref={cardTitle} className="block text-3xl leading-none" style={{ fontFamily: "var(--font-bebas)" }} />
            </span>
            <span className={`${mono} whitespace-nowrap`} style={{ color: pal.a1 }}>abrir ↗</span>
          </a>
        </div>
      </section>
      <Counters pal={pal} id="proof" />
      <CasesProof pal={pal} id="cases" />
      <Decisions pal={pal} id="decisions" />
      <SystemSection pal={pal} id="system" />
      <ContactScope pal={pal} id="contact" />
      <HoleTrigger pal={pal} />
    </main>
  )
}
