// PROTOTYPE 4 — "Olho". The eye is the centre of the page and everything is composed around it.
//
// Anatomy (so it reads as an eye, not as a pattern): almond lids with a round inner corner and a pointed outer one,
// lid crease, waterline, lid shadow on the eyeball, caruncle; an iris with spiralling fibres, crypts, a zig-zag
// collarette, contraction furrows, a dark pupillary ruff and a limbal ring; a window-shaped catch light; and, inside
// the pupil, the curved reflection of a screen with code on it. The dive at the end goes through that screen.
//
// Alive: wakes up on load, blinks (fast close, slow open), saccades and micro-saccades, follows the pointer or the
// last touch, the pupil constricts when the pointer comes close (light) and drifts on its own (hippus).
// Pulse: a lub-dub heartbeat; each beat is a wave of light born in the pupil that crosses the iris and leaves as two
// sonar rings. Composition: a reticle with 10° ticks that turns with the gaze, 48 dotted spokes converging on the eye,
// breathing rings and a vignette. Text lives in one caption band at the bottom, never on top of the eye.

"use client"

import { useEffect, useRef } from "react"
import { rgb, type Palette } from "../palettes"
import { CASES } from "./sections"
import { CasesXRay, Rigor, StackPlain } from "./eye-sections"
import { EyeOutro } from "./eye-outro"
import { HoleTrigger } from "./egg"
import { ShuffleText } from "./shuffle"
import { clamp, smooth, useStickyProgress } from "./scroll"
import { AsciiCanvas, FrameBudget, RAMP, glyph, type GridSpec } from "./ascii-engine"

const label = "font-mono text-[11px] uppercase tracking-[0.22em]"
const body = "font-mono text-[13px] leading-relaxed md:text-[15px]"
const display = { fontFamily: "var(--font-bebas)" }
// DRAFT copy, waiting for the owner's approval: THESIS, THESIS_BODY, SELF_*
const THESIS = "TODA INTERFACE ESCONDE UM SISTEMA."
const THESIS_BODY = "Meu trabalho começa nele: entender as regras, pesar as alternativas e entregar o que se sustenta em produção."
const SELF_LABEL = "Esta página"
const SELF_TITLE = "TAMBÉM É UM CASO."
const SELF_BODY = "Renderer ASCII escrito do zero em canvas, sem biblioteca gráfica. Medido: 45 fps num celular emulado com CPU 4× mais lenta."
const EYEBROW = "Engenheiro de Software · Full Stack Pleno"
const SCOPE = "Da interface à arquitetura, em Java e TypeScript. Mais de 4 anos."

// colour slots in the atlas (index + 1)
const FG = 1, A1 = 2, A2 = 3, AMB = 4, DEEP = 5
const RAMP_G = [...RAMP].map(glyph)
const DIR_G = [..."-\\|/"].map(glyph) // a line's direction on screen (y down), in 45° steps
// the reflected screen shows this page's own render loop (uppercase: the atlas has no lowercase)
const CODE = [
  "CONST GRID = NEW ASCIICANVAS(CANVAS)",
  "FUNCTION DRAW(T) {",
  "  CONST P = SCROLL.PROGRESS",
  "  GRID.CLEAR()",
  "  FOR (CONST CELL OF GRID) {",
  "    CELL.PUT(GLYPH, TONE, LEVEL)",
  "  }",
  "  GRID.FLUSH()",
  "  REQUESTANIMATIONFRAME(DRAW)",
  "}",
  "",
  "// DA INTERFACE À ARQUITETURA",
].map((l) => [...l].map(glyph))
const G_DOT = glyph("·"), G_PLUS = glyph("+"), G_BLOCK = glyph("█"), G_HASH = glyph("#"), G_EQ = glyph("="), G_TILDE = glyph("~"), G_AT = glyph("@"), G_BAR = glyph("|")

const HUD = ["Abertura", "Olhar", "Tese", "Mergulho", "Casos", "Esta página"]
const chapterAt = (p: number) => (p < 0.06 ? 0 : p < 0.2 ? 1 : p < 0.34 ? 2 : p < 0.5 ? 3 : p < 0.9 ? 4 : 5)
// timeline (scroll progress of the hero)
const ZOOM: [number, number] = [0.34, 0.52] // the camera falls into the pupil
const TUNNEL: [number, number] = [0.5, 0.56] // the pupil's darkness becomes a tunnel of iris fibres
const STATIONS: [number, number][] = [[0.55, 0.66], [0.67, 0.78], [0.79, 0.9]] // one proof per portal
const OUT: [number, number] = [0.9, 0.97]
// the portals show the surface of the same three cases the X-ray section opens below (no fourth project up here)
const PROOFS = CASES.map((c) => ({ k: c.t, v: c.d, tag: c.status }))

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const dirGlyph = (ang: number) => {
  let a = ang % Math.PI
  if (a < 0) a += Math.PI
  return DIR_G[Math.round(a / (Math.PI / 4)) % 4]
}
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}
const vnoise = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y)
  const xf = x - xi, yf = y - yi
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf)
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}
// iris fibres: 720 angular bins of smoothed noise, computed once
const FIB = (() => {
  const n = 720
  let a = Array.from({ length: n }, (_, i) => hash(i * 0.73, 3.1))
  for (let pass = 0; pass < 2; pass++) a = a.map((_, i) => (a[(i + n - 1) % n] + a[i] * 2 + a[(i + 1) % n]) / 4)
  const mn = Math.min(...a), mx = Math.max(...a)
  return Float32Array.from(a.map((v) => (v - mn) / (mx - mn)))
})()
// lub-dub, ~55 bpm
const BEAT = 1.1
const beat = (t: number) => {
  const ph = t % BEAT
  return Math.exp(-((ph / 0.07) ** 2)) + 0.55 * Math.exp(-(((ph - 0.24) / 0.07) ** 2))
}
const level = (v: number) => (v > 0.78 ? 3 : v > 0.52 ? 2 : v > 0.3 ? 1 : 0)
const mix = (a: string, b: string, t: number) => {
  const A = rgb(a), B = rgb(b)
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`
}
// reflected screen inside the pupil, in pupil units (centre, half width, half height)
const RCX = 0.08, RCY = 0.12, RHW = 0.44, RHH = 0.28

// each portal shows its product's real screen, translated into glyphs: brightness picks the glyph, hue the colour
const SAMPLE_W = 160, SAMPLE_H = 90
type Shot = { lum: Float32Array; hue: Uint8Array } // hue: 0 neutral, 1 warm, 2 cool
function loadShot(src: string, photo: boolean): Promise<Shot> {
  return new Promise((res, rej) => {
    const img = new Image()
    img.onload = () => {
      const c = document.createElement("canvas")
      c.width = SAMPLE_W
      c.height = SAMPLE_H
      const x = c.getContext("2d", { willReadFrequently: true })!
      x.drawImage(img, 0, 0, SAMPLE_W, SAMPLE_H)
      const d = x.getImageData(0, 0, SAMPLE_W, SAMPLE_H).data
      const n = SAMPLE_W * SAMPLE_H
      const lum = new Float32Array(n), hue = new Uint8Array(n), satv = new Float32Array(n)
      let mx = 0.001
      for (let i = 0; i < n; i++) {
        const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]
        const l = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
        lum[i] = l
        if (l > mx) mx = l
        const sat = Math.max(r, g, b) - Math.min(r, g, b)
        hue[i] = sat < 40 ? 0 : r > b + 20 ? 1 : 2
        satv[i] = sat / 255
      }
      // dark UI: card backgrounds sit in the mid-greys and turn into a wall of ':'. Push them down with a curve, and
      // lift the edges (text, chart lines, borders) with a local-contrast term so the screen still reads
      const base = Float32Array.from(lum, (l) => l / mx)
      if (photo) {
        // a photo keeps its shading: stretch between its own 10th and 97th percentiles
        const sorted = Float32Array.from(base).sort()
        const lo = sorted[Math.floor(n * 0.1)], hi = Math.max(lo + 0.01, sorted[Math.floor(n * 0.97)])
        for (let i = 0; i < n; i++) lum[i] = Math.min(1, Math.max(0, (base[i] - lo) / (hi - lo)) ** 1.1)
        res({ lum, hue })
        return
      }
      for (let y = 0; y < SAMPLE_H; y++)
        for (let x = 0; x < SAMPLE_W; x++) {
          const i = y * SAMPLE_W + x
          let sum = 0, cnt = 0
          for (let dy = -1; dy <= 1; dy++)
            for (let dx = -1; dx <= 1; dx++) {
              const xx = x + dx, yy = y + dy
              if (xx < 0 || yy < 0 || xx >= SAMPLE_W || yy >= SAMPLE_H) continue
              sum += base[yy * SAMPLE_W + xx]
              cnt++
            }
          const edge = Math.abs(base[i] - sum / cnt)
          const tone = Math.pow(Math.max(0, (base[i] - 0.22) / 0.78), 1.4)
          lum[i] = Math.min(1, Math.max(tone, edge * 3.2, satv[i] > 0.25 ? 0.55 + satv[i] * 0.4 : 0)) // colour accents (chart lines, buttons) always show
        }
      res({ lum, hue })
    }
    img.onerror = rej
    img.src = src
  })
}

export function EyePage({ pal }: { pal: Palette }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const chapters = useRef<(HTMLDivElement | null)[]>([])
  const hud = useRef<HTMLSpanElement>(null)
  const st = useRef({
    p: 0, inView: true, tx: 0, ty: 0, gx: 0, gy: 0, mjx: 0, mjy: 0, light: 0, lightT: 0,
    lastInput: -99, vel: 0, prevP: 0, lastT: 0, nextSaccade: 0, nextMicro: 0, blinkT: -9, nextBlink: 3.2,
  })

  const ref = useStickyProgress<HTMLElement>((p, inView) => {
    st.current.p = p
    st.current.inView = inView
  })

  useEffect(() => {
    const cv = canvas.current!
    const s = st.current
    const coarse = matchMedia("(pointer: coarse)").matches
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    const small = coarse || innerWidth < 768
    const spec: GridSpec = small ? { cw: 4, ch: 7, px: 2 } : { cw: 5, ch: 8, px: 2 }
    const budget = new FrameBudget(small ? 24 : 30)
    let grid: AsciiCanvas | null = null
    let W = 0, H = 0, raf = 0, lastP = -1, chapter = -1, glitchUntil = 0, alive = true
    let shift = new Int8Array(0)
    const eye = { x: 0, y: 0, A: 1 } // iris centre and size, for the input handlers
    const shots: (Shot | null)[] = CASES.map(() => null) // case 01 is a UI screenshot, the others are photos
    CASES.forEach((c, i) => loadShot(c.img, i !== 0).then((sh) => (shots[i] = sh)).catch(() => {}))

    const setup = () => {
      if (!grid) return
      W = document.documentElement.clientWidth
      H = innerHeight
      grid.resize(W, H)
      shift = new Int8Array(grid.rows)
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
      const tSec = tms / 1000
      const t = reduce ? 0 : tSec
      const narrow = W < 768

      const chap = chapterAt(p)
      if (chap !== chapter) {
        if (chapter !== -1 && !reduce) glitchUntil = tms + 200
        chapter = chap
        if (hud.current) hud.current.textContent = `0${chap + 1} / 06 · ${HUD[chap]}`
      }

      // ---- timeline -------------------------------------------------------------------------------------------
      // speed of the scroll, for the light-speed streaks
      const dt = Math.max(0.016, (tms - s.lastT) / 1000)
      s.vel = s.vel * 0.85 + (Math.abs(p - s.prevP) / dt) * 0.15
      s.prevP = p
      s.lastT = tms
      if (p > TUNNEL[0] + 0.01) {
        drawTunnel(p, t, tms)
        return
      }
      const dive = Math.pow(smooth(ZOOM[0], ZOOM[1], p), 2.6)
      const zc = smooth(ZOOM[0], ZOOM[0] + 0.08, p) // the pupil slides to the centre before the fall
      const field = 1 - smooth(ZOOM[0], ZOOM[0] + 0.07, p)
      const come = 0.88 + smooth(0.05, 0.35, p) * 0.12
      // portrait: the iris fills the width. The fall is exponential, so it feels like acceleration
      const A = (narrow ? W * 0.56 : Math.min(W * 0.34, H * 0.7)) * come * Math.pow(90, dive)
      const B = A * (narrow ? 0.66 : 0.55)
      const ri = A * (narrow ? 0.5 : 0.43)

      // waking up on its own, then the scroll opens it wide
      const intro = reduce ? 0.5 : smooth(0.7, 1.5, tSec) * 0.5
      let open = Math.max(intro, smooth(0.06, 0.28, p))
      if (!reduce && open > 0.25 && dive < 0.005) {
        if (tSec > s.nextBlink) {
          s.blinkT = tSec
          s.nextBlink = tSec + 2.6 + Math.random() * 4.5
        }
        const b = tSec - s.blinkT
        if (b < 0.26) open *= b < 0.08 ? 1 - b / 0.08 : (b - 0.08) / 0.18 // fast close, slower open
      }

      // gaze
      if (!reduce) {
        if (tSec - s.lastInput > 2.2 && tSec > s.nextSaccade) {
          s.tx = (Math.random() * 2 - 1) * 0.85
          s.ty = (Math.random() * 2 - 1) * 0.55
          s.nextSaccade = tSec + 0.7 + Math.random() * 1.8
        }
        if (tSec > s.nextMicro) {
          s.mjx = (Math.random() - 0.5) * 0.06
          s.mjy = (Math.random() - 0.5) * 0.06
          s.nextMicro = tSec + 0.25 + Math.random() * 0.35
        }
        if (tSec - s.lastInput > 1.5) s.lightT *= 0.95
      }
      const stare = 1 - smooth(0.26, 0.34, p) // before the dive it looks straight at you
      s.gx += ((s.tx + s.mjx) * stare - s.gx) * 0.32
      s.gy += ((s.ty + s.mjy) * stare - s.gy) * 0.32
      s.light += (s.lightT * stare - s.light) * 0.08
      const gx = s.gx * (A - ri) * 0.48, gy = s.gy * B * 0.32

      // pupil: dilates with the scroll, beats, drifts, constricts in the "light" of the pointer
      const hb = reduce ? 0 : beat(t)
      const beatPh = reduce ? 0 : (t % BEAT) / BEAT
      const hippus = reduce ? 0 : Math.sin(t * 1.7) * 0.015 + Math.sin(t * 0.63) * 0.01
      const rp = ri * (0.3 + smooth(0.2, 0.34, p) * 0.3 + smooth(ZOOM[0], ZOOM[1] - 0.06, p) * 0.36 + hb * 0.045 + hippus) * (1 - s.light * 0.32)

      // centre: the eye owns the middle of the screen; while diving, the reflected screen slides to the centre
      const cx0 = W / 2, cy0 = H * (narrow ? 0.42 : 0.47)
      const cx = cx0 + (W / 2 - (cx0 + gx)) * zc
      const cy = cy0 + (H * (narrow ? 0.42 : 0.47) - (cy0 + gy)) * zc
      const icx = cx + gx, icy = cy + gy
      eye.x = icx
      eye.y = icy
      eye.A = A

      const wOf = (u: number) => Math.max(0, u < 0 ? 1 - Math.pow(-u, 2.4) : 1 - u * u) // round inner corner, pointed outer
      const lidU = (u: number) => {
        const w = wOf(u)
        return cy + B * 0.18 * w - open * B * 0.82 * Math.pow(w, narrow ? 1 : 0.75)
      }
      const lidL = (u: number) => {
        const w = wOf(u)
        return cy + B * 0.18 * w + open * B * 0.5 * Math.pow(w, 1.1)
      }
      const crease = (u: number) => lidU(u) - (B * 0.26 + open * B * 0.1) * Math.pow(wOf(u), 0.9)
      const slopeOf = (f: (u: number) => number, u: number) => Math.atan((f(u + 0.01) - f(u - 0.01)) / (0.02 * A))

      // ---- raster ----------------------------------------------------------------------------------------------
      const { cw, ch, px } = grid.spec
      const cellW = cw * px, cellH = ch * px
      const cols = grid.cols, rows = grid.rows
      const R1 = A * 1.16
      const rot = (reduce ? 0 : t * 0.04) + s.gx * 0.15
      const maxWH = Math.max(W, H)
      const codeLevel = 1
      const showScreen = dive < 0.02 // the reflection belongs to the 'focus' beat; falling, the pupil is just dark
      grid.clear()

      for (let r = 0; r < rows; r++) {
        const py = (r + 0.5) * cellH
        for (let c = 0; c < cols; c++) {
          const pxl = (c + 0.5) * cellW
          const u = (pxl - cx) / A
          const au = Math.abs(u)

          if (au < 1.02 && wOf(u) > 0) {
            const yu = lidU(u), yl = lidL(u)
            // upper lid margin: thick, the strongest line of the drawing
            if (py > yu - cellH * 1.1 && py < yu + cellH * 0.35 && au < 0.99) {
              const ang = slopeOf(lidU, u)
              grid.put(c, r, Math.abs(ang) < 0.18 ? G_EQ : dirGlyph(ang), FG, 3)
              continue
            }
            if (open > 0.03 && Math.abs(py - yl) < cellH * 0.5 && au < 0.97) {
              grid.put(c, r, dirGlyph(slopeOf(lidL, u)), FG, 1)
              continue
            }
            if (py < yu && au < 0.82 && Math.abs(py - crease(u)) < cellH * 0.45) {
              grid.put(c, r, dirGlyph(slopeOf(crease, u)), FG, 0)
              continue
            }

            if (py > yu && py < yl) {
              const shadow = 0.4 + 0.6 * clamp((py - yu) / (cellH * 3)) // the upper lid shades the eyeball
              const ix = pxl - icx, iy = py - icy
              const rr = Math.hypot(ix, iy)

              // catch lights: a window with four panes, and a small second one
              const hx = ix + ri * 0.4, hy = iy + ri * 0.36
              const hw = Math.max(ri * 0.15, cellW * 1.2), hh = Math.max(ri * 0.11, cellH * 0.9)
              if (dive < 0.05 && (hx * hx) / (hw * hw) + (hy * hy) / (hh * hh) < 1.2 && Math.abs(hx) < hw && Math.abs(hy) < hh) {
                const mull = Math.abs(hx) < Math.max(ri * 0.02, cellW * 0.5) || Math.abs(hy) < Math.max(ri * 0.018, cellH * 0.5)
                grid.put(c, r, mull ? G_DOT : G_BLOCK, FG, mull ? 1 : 3)
                continue
              }
              if (dive < 0.05 && Math.hypot(ix - ri * 0.3, iy - ri * 0.34) < Math.max(ri * 0.045, cellW * 0.6)) {
                grid.put(c, r, G_PLUS, FG, 2)
                continue
              }

              if (rr < rp) {
                // pupil: black, with the curved reflection of a screen
                if (open > 0.4 && showScreen) {
                  const nx = ix / rp, ny = iy / rp
                  const k = 1 + 0.25 * (nx * nx + ny * ny) // a cornea is curved: the frame bulges, the text stays on a grid
                  const mx = nx * k - RCX, my = ny * k - RCY
                  if (Math.abs(mx) < RHW && Math.abs(my) < RHH) {
                    const ex = (RHW - Math.abs(mx)) / (cellW / rp), ey = (RHH - Math.abs(my)) / (cellH / rp)
                    if (ex < 1.5 || ey < 1) {
                      grid.put(c, r, ey < ex ? G_EQ : G_BAR, A2, 1 + codeLevel)
                      continue
                    }
                    const pitch = Math.max(cellH * 1.6, (2 * RHH * rp) / 16) // never more than 16 lines, never denser than 1.6 cells
                    const rowF = ((ny - RCY + RHH) * rp) / pitch
                    const li = Math.floor(rowF)
                    const fy = rowF - li
                    if (fy > 0.15 && fy < 0.85) {
                      const line = CODE[li % CODE.length]
                      const ci = Math.floor(((nx - RCX + RHW) * rp) / cellW) - 2
                      if (ci >= 0 && ci < line.length) {
                        if (line[ci]) grid.put(c, r, line[ci], li === 1 || li === 11 ? A1 : FG, codeLevel)
                        continue
                      }
                      if (li === 2 && ci === line.length + 1 && (reduce || Math.floor(t * 2) % 2 === 0)) {
                        grid.put(c, r, G_BLOCK, A1, 2) // caret
                        continue
                      }
                    }
                  }
                }
                continue
              }

              if (rr < ri) {
                const q = (rr - rp) / (ri - rp) // 0 at the pupil, 1 at the rim
                const th = Math.atan2(iy, ix)
                const bin = (((th + Math.PI) / (2 * Math.PI)) * 720 + q * 20 + t * 0.4) | 0 // fibres twist a little
                const fib = FIB[((bin % 720) + 720) % 720]
                const wave = reduce ? 0 : Math.exp(-(((q - beatPh * 1.7) / 0.09) ** 2)) + 0.5 * Math.exp(-(((q - (beatPh - 0.22) * 1.7) / 0.09) ** 2))
                let tone = q < 0.3 ? A1 : q < 0.62 ? AMB : A2
                let g = dirGlyph(th)
                let v = 0.22 + fib * 0.62
                if (q < 0.07) {
                  tone = AMB // pupillary ruff
                  g = G_HASH
                  v = 0.35
                } else if (q > 0.9) {
                  tone = DEEP // limbal ring
                  g = G_HASH
                  v = 0.55
                } else {
                  const qc = 0.32 + 0.045 * Math.sin(th * 14)
                  if (Math.abs(q - qc) < 0.04) {
                    tone = AMB // collarette
                    g = G_TILDE
                    v = 0.85
                  } else if (q > 0.62 && Math.sin(q * 58) > 0.8 && fib < 0.55) {
                    g = dirGlyph(th + Math.PI / 2) // contraction furrows run around, not out
                    v = 0.45
                  } else if (q > 0.22 && q < 0.7 && vnoise(th * 8 + 3, q * 6) < 0.2) {
                    continue // crypts
                  }
                }
                v = clamp((v + wave * 0.45) * shadow)
                if (v < 0.18) continue
                grid.put(c, r, g, tone, level(v))
                continue
              }

              // sclera
              if (u < -0.88 && u > -0.95 && Math.abs(py - (yu + yl) / 2) < cellH * 0.6) {
                grid.put(c, r, G_AT, A1, 0) // caruncle
                continue
              }
              if (au > 0.5 && Math.abs(vnoise(pxl * 0.02, py * 0.05) - 0.5) < 0.025) {
                grid.put(c, r, G_TILDE, A1, 0) // a few veins towards the corners
                continue
              }
              const v = clamp(Math.min(py - yu, yl - py) / (cellH * 2.4)) * (0.28 + (1 - au) * 0.42) * shadow
              if (v > 0.15 && hash(c, r) < 0.5 + v * 0.5) grid.put(c, r, RAMP_G[1 + Math.min(2, (v * 4) | 0)], FG, v > 0.5 ? 1 : 0)
              continue
            }
          }

          // ---- around the eye -----------------------------------------------------------------------------------
          if (field < 0.01) continue
          const bx = pxl - icx, by = py - icy
          const d = Math.hypot(bx, by)
          const ang = Math.atan2(by, bx)
          const deg = ((((ang + rot) * 180) / Math.PI) % 360 + 360) % 360
          // reticle: four arcs with gaps on the diagonals
          if (Math.abs(d - R1) < cellH * 0.5) {
            const m = deg % 90
            if (m > 8 && m < 82) {
              grid.put(c, r, dirGlyph(ang + Math.PI / 2), FG, level(0.4 * field + hb * 0.25))
              continue
            }
          }
          // ticks every 10°, longer every 45°
          if (d > R1 + cellH * 0.5 && d < R1 + cellH * 1.7) {
            const m10 = Math.min(deg % 10, 10 - (deg % 10))
            if (m10 < ((cellW * 0.6) / d) * (180 / Math.PI)) {
              const major = Math.min(deg % 45, 45 - (deg % 45)) < 1
              if (major || d < R1 + cellH * 1.1) {
                grid.put(c, r, dirGlyph(ang), A2, major ? 2 : 0)
                continue
              }
            }
          }
          if (!reduce) {
            // the beat leaves the iris as two sonar rings (lub, dub)
            const s1 = ri * 1.1 + beatPh * maxWH * 0.8
            if (Math.abs(d - s1) < cellW * 0.7) {
              grid.put(c, r, beatPh < 0.3 ? G_PLUS : G_DOT, A2, beatPh < 0.35 ? 2 : beatPh < 0.7 ? 1 : 0)
              continue
            }
            const s2 = ri * 1.1 + (beatPh - 0.22) * maxWH * 0.8
            if (beatPh > 0.22 && Math.abs(d - s2) < cellW * 0.6) {
              grid.put(c, r, G_DOT, A2, 0)
              continue
            }
          }
          // 48 dotted spokes converging on the eye
          if (d > R1 + cellH * 2) {
            const a = (ang / (2 * Math.PI)) * 48 + rot * 7.64
            const fr = a - Math.floor(a)
            if (Math.abs(fr - 0.5) < (cellW * 0.45) / ((d * 2 * Math.PI) / 48) && (r + c) % 3 === 0) {
              grid.put(c, r, G_DOT, FG, 0)
              continue
            }
          }
          // rings that breathe with the beat
          if (Math.sin(d / (cellH * 1.8) - t * 2.2) > 0.95 && hash(c, r) < (0.35 + hb * 0.4) * field) grid.put(c, r, G_DOT, FG, hb > 0.4 ? 1 : 0)
        }
      }

      // lashes: hang down when shut, flip up and curl outward as it opens; lower ones short and sparse
      if (dive < 0.03) {
        const flip = smooth(0.1, 0.42, open)
        for (let k = -12; k <= 12; k += 2) {
          const u = k / 14 + (hash(k, 4) - 0.5) * 0.03
          const au = Math.abs(u)
          const out = u < 0 ? -1 : 1
          let x = cx + u * A, y = lidU(u) - cellH * 0.6
          let ang = lerp(Math.PI / 2 - u * 1.0, -Math.PI / 2 + u * 1.15, flip)
          const L = Math.round((narrow ? 2 : 3) * (0.5 + au * 0.9) * (0.85 + hash(k, 8) * 0.3))
          for (let step = 0; step < L; step++) {
            x += Math.cos(ang) * cellH * 0.7
            y += Math.sin(ang) * cellH * 0.7
            grid.put(Math.floor(x / cellW), Math.floor(y / cellH), dirGlyph(ang), FG, step === 0 ? 2 : 1)
            ang += out * 0.28 * (flip > 0.5 ? 1 : -1)
          }
        }
        if (open > 0.3) {
          for (let k = -9; k <= 9; k++) {
            if (Math.abs(k) < 3) continue
            const u = k / 10
            const a2 = Math.PI / 2 - u * 0.9
            const x = cx + u * A + Math.cos(a2) * cellH, y = lidL(u) + cellH * 0.9
            grid.put(Math.floor(x / cellW), Math.floor(y / cellH), dirGlyph(a2), FG, 0)
          }
        }
      }

      if (tms < glitchUntil) {
        for (let y = 0; y < rows; y++) shift[y] = Math.random() < 0.2 ? ((Math.random() * 7) | 0) - 3 : 0
        grid.flush(shift)
      } else grid.flush()

      overlays(p)
    }

    // text overlays, in 4 px steps like the grid
    const ranges: [number, number, number, number][] = [
      [-1, -0.5, 0.04, 0.08],
      [0.2, 0.24, 0.31, 0.35],
      ...STATIONS.map(([a, b]): [number, number, number, number] => [a + 0.015, a + 0.035, b - 0.025, b - 0.005]),
      [0.93, 0.96, 1.01, 1.02],
    ]
    const overlays = (p: number) => {
      chapters.current.forEach((el, i) => {
        if (!el) return
        const [a, b, c2, d] = ranges[i]
        const o = smooth(a, b, p) * (1 - smooth(c2, d, p))
        el.style.opacity = String(o)
        el.style.visibility = o < 0.01 ? "hidden" : "visible"
        el.style.transform = `translateY(${Math.round((1 - o) * 6) * 4}px)`
      })
    }

    // inside the eye: the iris fibres stretched to infinity, rushing past. Each cell is projected back to a depth
    // (depth = focal / distance from the centre); a fibre lights the cells whose depth falls inside its moving dash.
    // Scroll fast and the dashes stretch into light-speed streaks. Portals (one per proof) come from the centre.
    const drawTunnel = (p: number, t: number, tms: number) => {
      if (!grid) return
      const { cw, ch, px } = grid.spec
      const cellW = cw * px, cellH = ch * px
      const cols = grid.cols, rows = grid.rows
      const k = smooth(TUNNEL[0], TUNNEL[1], p) * (1 - smooth(OUT[0], OUT[1], p))
      const hb = reduce ? 0 : beat(t)
      const beatPh = reduce ? 0 : (t % BEAT) / BEAT
      const cxT = W / 2 + (reduce ? 0 : Math.sin(t * 0.5) * W * 0.02), cyT = H * (W < 768 ? 0.42 : 0.47) + (reduce ? 0 : Math.cos(t * 0.37) * H * 0.015)
      const focal = Math.min(W, H) * 0.5
      const len = 0.05 + Math.min(0.6, s.vel * 3) // streak length grows with speed
      const travel = p * 70 + t * 0.35
      const bins = 120
      const twist = (reduce ? 0 : t * 0.03) + p * 2
      grid.clear()
      for (let r = 0; r < rows; r++) {
        const dy = (r + 0.5) * cellH - cyT
        for (let c = 0; c < cols; c++) {
          const dx = (c + 0.5) * cellW - cxT
          const d = Math.hypot(dx, dy)
          if (d < cellW) continue
          const depth = focal / d
          const near = clamp(1.6 / depth) // 1 at the edges (close to you), dim at the centre (far)
          const ang = Math.atan2(dy, dx)
          const bin = Math.floor((((ang + twist) / (2 * Math.PI)) % 1 + 1) % 1 * bins)
          const h1 = hash(bin, 1)
          if (h1 < 0.5) {
            const v = depth * 0.5 + travel * (0.6 + h1) + h1 * 7
            if (v - Math.floor(v) < len * (0.6 + near)) {
              const tone = h1 < 0.17 ? A1 : h1 < 0.3 ? AMB : h1 < 0.45 ? A2 : FG
              grid.put(c, r, dirGlyph(ang), tone, level(near * k * (0.7 + hb * 0.3) + 0.1))
              continue
            }
          }
          // tunnel wall: rings of dots rushing at you, brighter on the beat
          const wv = depth * 0.3 + travel * 0.4
          if (wv - Math.floor(wv) < 0.035 && (r + c) % 2 === 0) {
            grid.put(c, r, G_DOT, FG, level(near * k * (0.45 + hb * 0.4)))
            continue
          }
          // heartbeat shock ring, born at the centre
          if (!reduce && Math.abs(d - beatPh * Math.max(W, H) * 0.75) < cellW * 0.6) grid.put(c, r, G_PLUS, A2, level(0.5 * k + 0.2))
        }
      }
      // portals: a frame that grows from the vanishing point; you pass through it while its proof is on screen
      STATIONS.forEach(([a, b], i) => {
        const sp = (p - a) / (b - a)
        if (sp <= 0 || sp >= 1.05) return
        const R = focal * 0.05 * Math.pow(60, sp)
        const hw = R * 1.6, hh = R
        const lv = level(clamp(sp * 1.6) * k + 0.2)
        const c0 = Math.floor((cxT - hw) / cellW), c1 = Math.floor((cxT + hw) / cellW)
        const r0 = Math.floor((cyT - hh) / cellH), r1 = Math.floor((cyT + hh) / cellH)
        for (let c = c0; c <= c1; c++) {
          grid!.put(c, r0, G_EQ, A1, lv)
          grid!.put(c, r1, G_EQ, A1, lv)
        }
        for (let r = r0 + 1; r < r1; r++) {
          grid!.put(c0, r, G_BAR, A1, lv)
          grid!.put(c1, r, G_BAR, A1, lv)
        }
        // the product's screen inside the frame; it hides the tunnel behind it
        const shot = shots[i]
        const fade = clamp(sp * 2.2) * k
        const lx = cxT - hw, ly = cyT - hh
        for (let r = Math.max(0, r0 + 1); r < Math.min(rows, r1); r++) {
          const v = ((r + 0.5) * cellH - ly) / (2 * hh)
          const sy = Math.min(SAMPLE_H - 1, Math.max(0, Math.floor(v * SAMPLE_H)))
          for (let c = Math.max(0, c0 + 1); c < Math.min(cols, c1); c++) {
            if (!shot) {
              grid!.put(c, r, RAMP_G[0], FG, 0)
              continue
            }
            const u = ((c + 0.5) * cellW - lx) / (2 * hw)
            const si = sy * SAMPLE_W + Math.min(SAMPLE_W - 1, Math.max(0, Math.floor(u * SAMPLE_W)))
            const L = shot.lum[si]
            if (L < 0.14) {
              grid!.put(c, r, RAMP_G[0], FG, 0)
              continue
            }
            const hu = shot.hue[si]
            grid!.put(c, r, RAMP_G[Math.min(RAMP_G.length - 1, 1 + Math.floor(L * (RAMP_G.length - 1)))], hu === 1 ? A1 : hu === 2 ? A2 : FG, level(Math.min(1, L * 1.25 + 0.15) * fade))
          }
        }
        const tag = `[ ${String(i + 1).padStart(2, "0")} / 03 ]`
        if (r0 - 1 >= 0) grid!.text(Math.floor(cxT / cellW - tag.length / 2), r0 - 1, tag, A2, lv)
      })
      grid.flush()
      overlays(p)
    }

    const aim = (x: number, y: number) => {
      s.tx = clamp((x - eye.x) / (eye.A * 1.6), -1, 1)
      s.ty = clamp((y - eye.y) / (eye.A * 1.2), -1, 1)
      s.lightT = clamp(1 - Math.hypot(x - eye.x, y - eye.y) / (eye.A * 0.75))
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
      grid = new AsciiCanvas(cv, spec, [pal.fg, pal.a1, pal.a2, mix(pal.a1, pal.fg, 0.45), mix(pal.a2, pal.bg, 0.55)], pal.bg)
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

  const go = (id: string) => () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
  // every chapter caption sits in the same place: bottom-left, on the page grid, over a static scrim
  const caption = "pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-20 opacity-0 md:px-12 md:pb-20"
  return (
    <main style={{ background: pal.bg, color: pal.fg }}>
      <section ref={ref} id="hero" className="relative" style={{ height: "620vh" }}>
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <canvas ref={canvas} className="absolute left-0 top-0" style={{ imageRendering: "pixelated" }} aria-hidden />
          {/* vignette, scanlines and the caption scrim: static layers, no per-frame cost */}
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 47%, transparent 42%, rgba(0,0,0,.6) 100%)" }} />
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "repeating-linear-gradient(to bottom, transparent 0 3px, rgba(0,0,0,.22) 3px 4px)" }} />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[42vh]" style={{ background: `linear-gradient(to top, ${pal.bg} 0%, ${pal.bg}e6 38%, transparent 100%)` }} />

          {/* 01 · opening: who, in the corner; the eye owns the middle */}
          <div ref={(el) => { chapters.current[0] = el }} className="pointer-events-none absolute inset-0">
            <div className="pointer-events-auto flex items-start justify-between gap-4 px-5 pt-6 md:px-12 md:pt-9">
              <div>
                <p className={label} style={{ color: pal.a1 }}><ShuffleText text={EYEBROW} delay={900} radius={60} inherit /></p>
                <h1 className="mt-2 text-[clamp(2.4rem,4.6vw,4.6rem)] leading-[0.85]" style={display}>
                  <ShuffleText text={"SÉRGIO\nALEXANDRE"} accent={pal.a1} />
                </h1>
              </div>
              <button onClick={go("contact")} className={`${label} shrink-0 px-4 py-2 font-bold`} style={{ background: pal.a1, color: pal.bg }}>Falar comigo</button>
            </div>
            <div className="absolute inset-x-0 bottom-0 px-5 pb-20 md:px-12">
              <p className={`${body} max-w-md`}>{SCOPE}</p>
            </div>
          </div>

          {/* 03 · the thesis */}
          <div ref={(el) => { chapters.current[1] = el }} className={caption}>
            <h2 className="max-w-3xl text-[clamp(2.6rem,6vw,6rem)] leading-[0.86]" style={display}>{THESIS}</h2>
            <p className={`${body} mt-3 max-w-md`} style={{ color: pal.mute }}>{THESIS_BODY}</p>
          </div>

          {/* 05 · one case per portal */}
          {PROOFS.map((pr, i) => (
            <div key={pr.k} ref={(el) => { chapters.current[2 + i] = el }} className={caption}>
              <p className={label} style={{ color: pal.a2 }}>Caso {String(i + 1).padStart(2, "0")} / 03 · {pr.tag}</p>
              <h3 className="mt-2 max-w-3xl text-[clamp(2.6rem,6vw,6rem)] leading-[0.86]" style={display}>{pr.k}</h3>
              <p className={`${body} mt-3 max-w-md`}>{pr.v}</p>
            </div>
          ))}

          {/* 06 · the page itself as proof, then down into the cases */}
          <div ref={(el) => { chapters.current[5] = el }} className={caption}>
            <p className={label} style={{ color: pal.a2 }}>{SELF_LABEL}</p>
            <h2 className="mt-2 max-w-3xl text-[clamp(2.6rem,6vw,6rem)] leading-[0.86]" style={display}>{SELF_TITLE}</h2>
            <p className={`${body} mt-3 max-w-md`} style={{ color: pal.mute }}>{SELF_BODY}</p>
            <button onClick={go("cases")} className={`${label} pointer-events-auto mt-5 border px-4 py-2`} style={{ borderColor: pal.fg, color: pal.fg }}>Ver os casos por dentro ↓</button>
          </div>

          {/* index + a way out for people who only want to evaluate */}
          <div className={`${label} absolute bottom-6 left-5 flex items-center gap-4 whitespace-nowrap md:left-12 md:gap-5`} style={{ color: pal.mute }}>
            <span ref={hud} style={{ color: pal.a1 }}>01 / 06 · Abertura</span>
            <button onClick={go("cases")} className="underline decoration-1 underline-offset-4 hover:opacity-80"><span className="md:hidden">Casos ↓</span><span className="hidden md:inline">Pular para os casos</span></button>
          </div>
        </div>
      </section>
      <CasesXRay pal={pal} id="cases" />
      <Rigor pal={pal} id="rigor" />
      <StackPlain pal={pal} id="stack" />
      <EyeOutro pal={pal} id="contact" />
      <HoleTrigger pal={pal} />
    </main>
  )
}
