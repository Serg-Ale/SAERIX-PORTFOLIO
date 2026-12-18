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
import { casesFor } from "./sections"
import { ArchDiagram, ArchStack, ARCHS } from "./arch"
import { HomeIndex } from "./home-index"
import { FacesWall } from "./faces-wall"
import { SLUGS, langOf, useArrived, useBase, usePortal } from "./studio"
import { EyeOutro } from "./eye-outro"
import { HoleTrigger } from "./egg"
import { ShuffleText } from "./shuffle"
import { clamp, smooth, useStickyProgress } from "./scroll"
import { AsciiCanvas, FrameBudget, RAMP, glyph, type GridSpec } from "./ascii-engine"
import { isStill, watchStill } from "@/lib/motion"

const label = "font-mono text-[11px] uppercase tracking-[0.22em]"
const body = "font-mono text-[13px] leading-relaxed md:text-[15px]"
const display = { fontFamily: "var(--font-bebas)" }
// DRAFT copy, waiting for the owner's approval: THESIS, THESIS_BODY, SELF_*
const TXT = {
  pt: {
    THESIS: "TODA INTERFACE ESCONDE UM SISTEMA.",
    THESIS_BODY: "Meu trabalho começa nele: entender as regras, pesar as alternativas e entregar o que se sustenta em produção.",
    SELF_LABEL: "Esta página", SELF_TITLE: "TAMBÉM É UM CASO.",
    SELF_BODY: "Renderer ASCII escrito do zero em canvas, sem biblioteca gráfica. Medido: 45 fps num celular emulado com CPU 4× mais lenta.",
    EYEBROW: "Engenheiro de Software · Full Stack",
    YEARS: "4+ ANOS", SCOPE: "de engenharia de software, da interface à arquitetura, em TypeScript e Java.",
    HUD: ["Abertura", "Olhar", "Tese", "Mergulho", "Casos", "Esta página"],
    CASE: "Caso", ENTER: "Entrar no caso →", SEE: "Ver o trabalho e as frentes ↓", INDEX: "Trabalho ↓", SKIP: "Ir direto ao trabalho ↓",
    UI: "Interface", SYS: "Sistema", ARCH: "Arquitetura do", CODE: "// DA INTERFACE À ARQUITETURA",
  },
  en: {
    THESIS: "EVERY INTERFACE HIDES A SYSTEM.",
    THESIS_BODY: "My work starts there: understanding the rules, weighing the alternatives and shipping what holds up in production.",
    SELF_LABEL: "This page", SELF_TITLE: "IS A CASE TOO.",
    SELF_BODY: "An ASCII renderer written from scratch on canvas, no graphics library. Measured: 45 fps on an emulated phone with a 4× slower CPU.",
    EYEBROW: "Software Engineer · Full Stack",
    YEARS: "4+ YEARS", SCOPE: "of software engineering, from interface to architecture, in TypeScript and Java.",
    HUD: ["Opening", "Gaze", "Thesis", "Dive", "Cases", "This page"],
    CASE: "Case", ENTER: "Enter the case →", SEE: "See the work and the fronts ↓", INDEX: "Work ↓", SKIP: "Skip to the work ↓",
    UI: "Interface", SYS: "System", ARCH: "Architecture of", CODE: "// FROM INTERFACE TO ARCHITECTURE",
  },
}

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
  "",
].map((l) => [...l].map(glyph))
// no '#', '@' or '%' in the drawing: at 4–5 px a cell they binarise into blobs that read as stray currency signs
const G_SH1 = glyph("░"), G_SH2 = glyph("▒")
const G_DOT = glyph("·"), G_PLUS = glyph("+"), G_BLOCK = glyph("█"), G_COLON = glyph(":"), G_EQ = glyph("="), G_TILDE = glyph("~"), G_BAR = glyph("|")

const HIDE_EGG_OVER = ["index"]
const chapterAt = (p: number) => (p < 0.06 ? 0 : p < 0.2 ? 1 : p < 0.34 ? 2 : p < 0.5 ? 3 : p < 0.9 ? 4 : 5)
// timeline (scroll progress of the hero)
const ZOOM: [number, number] = [0.34, 0.52] // the camera falls into the pupil
const TUNNEL: [number, number] = [0.5, 0.56] // the pupil's darkness becomes a tunnel of iris fibres
const STATIONS: [number, number][] = [[0.55, 0.66], [0.67, 0.78], [0.79, 0.9]] // one proof per portal
const OUT: [number, number] = [0.9, 0.97]
// each portal proves the thesis once: the product's real screen fills the doorway (interface), the scan line turns
// it into its architecture (system), and the caption closes on a number (result)
const proofsFor = (lang: "pt" | "en") => casesFor(lang).map((c) => ({ k: c.t, v: c.d, tag: c.status, img: c.img, stat: c.stat }))
const PROOFS = proofsFor("pt") // shape and count only (doors); copy comes from proofsFor(lang)
// within a station the doorway grows fast, then creeps while the proof is read, then rushes past
const grow = (sp: number, h: number) => (sp < 0.3 ? (sp / 0.3) * h : sp < 0.75 ? h + ((sp - 0.3) / 0.45) * 0.06 : h + 0.06 + ((sp - 0.75) / 0.25) * (0.94 - h))
const DOOR_W = 640, DOOR_H = 400 // the doorway's DOM box before scaling (same 1.6 ratio as the ASCII frame)
// on a phone the doorway stands upright and holds the architecture as a readable stack (ArchStack), not the board
const DOOR_WM = 300, DOOR_HM = 400
const PORTRAIT = 0.75 // the phone doorway's width / height

// The timeline above is written in its own units; the hero's scroll distance (vh) is mapped onto it here. The
// stretches with nothing to read (the gaze before the thesis, the dive before the first portal) pass quickly; the
// thesis and each case keep about a third of a screen each, enough to read; "this page" stays on screen after the
// tunnel has gone. Three screens of scroll in all, down from four: a recruiter reaches the profile sooner.
const HERO_VH = 400
// The scene is meant to be felt, not skimmed: a little scroll must not run a whole beat. 600vh on desktop; on a phone,
// where a flick covers much more of the page than a wheel notch, 1000vh. The height is set in CSS so the server and
// the first paint agree; progress is a fraction of the section, so the timeline needs nothing else.
const KNOTS: [number, number][] = [
  [0, 0], [30, 0.08], [62, 0.2], [118, 0.34], [150, 0.52], [158, 0.55], [190, 0.66], [193, 0.67], [225, 0.78], [228, 0.79], [260, 0.9], [280, 0.97], [300, 1],
]
const timeline = (scroll: number) => {
  const v = scroll * (HERO_VH - 100) // the knots are in desktop units; a taller section only spreads them out
  for (let i = 1; i < KNOTS.length; i++) {
    const [v1, p1] = KNOTS[i]
    if (v <= v1) {
      const [v0, p0] = KNOTS[i - 1]
      return p0 + ((v - v0) / (v1 - v0)) * (p1 - p0)
    }
  }
  return 1
}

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
// Many people, one eye. Every couple of blinks the eye opens as someone else: another lid shape and another iris
// colour. Shape and colour are picked independently, so no colour belongs to a shape, and no shape is named after
// a group of people: these are the variations found in any crowd (more or less tilt, a crease that shows or hides
// under the lid, an eye more open or more hooded, longer or shorter lashes, a larger or smaller iris).
type Shape = { tilt: number; peak: number; up: number; low: number; crease: number; creaseVis: number; lash: number; iris: number; rest: number }
const SHAPES: Shape[] = [
  { tilt: 0.12, peak: 0.81, up: 1.32, low: 0.66, crease: 0.32, creaseVis: 1, lash: 1, iris: 1, rest: 0.92 },
  { tilt: 0.26, peak: 0.95, up: 1.08, low: 0.52, crease: 0.12, creaseVis: 0.45, lash: 0.75, iris: 1.06, rest: 0.82 },
  { tilt: 0.02, peak: 0.68, up: 1.5, low: 0.8, crease: 0.5, creaseVis: 1, lash: 1.35, iris: 0.94, rest: 0.97 },
  { tilt: -0.08, peak: 0.88, up: 1.26, low: 0.74, crease: 0.4, creaseVis: 0.9, lash: 1.1, iris: 1, rest: 0.9 },
  { tilt: 0.2, peak: 1.02, up: 1.0, low: 0.5, crease: 0.08, creaseVis: 0.15, lash: 0.65, iris: 1.08, rest: 0.8 },
  { tilt: 0.08, peak: 0.74, up: 1.4, low: 0.6, crease: 0.26, creaseVis: 0.85, lash: 1.25, iris: 0.97, rest: 0.94 },
]
// natural iris colours, from the pupil out: inner ring, middle, outer, limbal ring (lifted to read on a dark page)
const IRISES = [
  ["#d08a45", "#9a5f33", "#6e4428", "#3a2416"], // dark brown
  ["#d9a441", "#8f8a3c", "#5f7a45", "#2f3a22"], // hazel
  ["#c9a24a", "#6fa35a", "#4f8a5c", "#23402c"], // green
  ["#a9c4d8", "#6d9cc6", "#3f6f9e", "#1d3550"], // blue
  ["#c9cfd3", "#9aa4ab", "#6e7a83", "#30383e"], // grey
  ["#f0b13c", "#d48a2a", "#a8661e", "#4a2c0e"], // amber
]
// Expressions, the way a one-eyed character has them: no brow, the feeling is in the cut of the lids, the pupil and
// the gaze. Each value is added to the person's shape.
// - up / low: upper lid height, lower lid depth (negative low pushes the lower lid up into a smile's arc)
// - inner / outer: the upper lid comes down at that side, a diagonal cut (inner: anger, outer: sadness)
// - pupil: scale; gx / gy: where it looks; dart: how restless the gaze is
type Expr = { up: number; low: number; inner: number; outer: number; pupil: number; gx: number; gy: number; dart: number }
const EXPRS = {
  neutral: { up: 0, low: 0, inner: 0, outer: 0, pupil: 1, gx: 0, gy: 0, dart: 0 },
  surprised: { up: 0.45, low: 0.14, inner: 0, outer: 0, pupil: 1.15, gx: 0, gy: -0.1, dart: 0 },
  scared: { up: 0.5, low: 0.04, inner: 0, outer: 0, pupil: 0.55, gx: 0, gy: 0, dart: 1 },
  happy: { up: -0.08, low: -1.15, inner: 0, outer: 0, pupil: 1.06, gx: 0, gy: 0, dart: 0 },
  angry: { up: 0.05, low: -0.3, inner: 1, outer: 0, pupil: 0.72, gx: 0, gy: 0, dart: 0 },
  sad: { up: 0, low: 0.02, inner: 0, outer: 0.9, pupil: 1.04, gx: 0, gy: 0.6, dart: 0 },
  sleepy: { up: -0.62, low: 0, inner: 0, outer: 0, pupil: 1.08, gx: 0, gy: 0.2, dart: 0 },
  suspicious: { up: -0.42, low: -0.36, inner: 0, outer: 0, pupil: 0.86, gx: 0.75, gy: 0, dart: 0 },
} satisfies Record<string, Expr>
type Mood = keyof typeof EXPRS
// moods it drifts into on its own; scared and surprised are reactions (a fast pointer, a click)
const IDLE: Mood[] = ["happy", "suspicious", "sad", "sleepy", "angry", "surprised"]

const IRIS0 = 6 // first atlas slot of the iris colours (after FG, A1, A2, AMB, DEEP)
const irisSlot = (person: number, ring: number) => IRIS0 + person * 4 + ring
const other = (n: number, not: number) => { const k = Math.floor(Math.random() * (n - 1)); return k >= not ? k + 1 : k }

// reflected screen inside the pupil, in pupil units (centre, half width, half height)
const RCX = 0.08, RCY = 0.12, RHW = 0.44, RHH = 0.28

export function EyePage({ pal }: { pal: Palette }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const chapters = useRef<(HTMLDivElement | null)[]>([])
  const hud = useRef<HTMLSpanElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const doors = useRef<{ box: HTMLDivElement | null; out: HTMLDivElement | null; inn: HTMLDivElement | null; li: HTMLSpanElement | null; ls: HTMLSpanElement | null }[]>(PROOFS.map(() => ({ box: null, out: null, inn: null, li: null, ls: null })))
  const base = useBase()
  const lang = langOf(base)
  const tx = TXT[lang]
  const proofs = proofsFor(lang)
  const code = [...CODE.slice(0, -1), [...tx.CODE].map(glyph)]
  const portal = usePortal(pal)
  useArrived()
  const st = useRef({
    p: 0, inView: true, tx: 0, ty: 0, gx: 0, gy: 0, mjx: 0, mjy: 0, light: 0, lightT: 0,
    lastInput: -99, station: -1, vel: 0, prevP: 0, lastT: 0, nextSaccade: 0, nextMicro: 0, blinkT: -9, nextBlink: 3.2,
    shape: 0, iris: 0, blinks: 0, swap: false, last: "neutral" as Mood, cur: { ...SHAPES[0] }, cursor: "",
    mood: "neutral" as Mood, moodUntil: 0, nextMood: 4.5, e: { ...EXPRS.neutral } as Expr, px: -1, py: -1, pt: 0, rest: 0,
  })

  const ref = useStickyProgress<HTMLElement>((p, inView) => {
    st.current.p = timeline(p)
    st.current.inView = inView
  }, 0.3) // close behind the scroll: the hero should move with the page, not trail it

  useEffect(() => {
    const cv = canvas.current!
    const s = st.current
    const coarse = matchMedia("(pointer: coarse)").matches
    let reduce = isStill()
    const offMotion = watchStill((v) => { reduce = v; lastP = -1 })
    // development only: the scene's state, to set a mood or a person by hand
    if (process.env.NODE_ENV !== "production") (window as unknown as { __eye: unknown }).__eye = s
    const small = coarse || innerWidth < 768
    const spec: GridSpec = small ? { cw: 4, ch: 7, px: 2 } : { cw: 5, ch: 8, px: 2 }
    const budget = new FrameBudget(small ? 24 : 30)
    let grid: AsciiCanvas | null = null
    let W = 0, H = 0, raf = 0, lastP = -1, chapter = -1, glitchUntil = 0, alive = true
    let shift = new Int8Array(0)
    let colU = new Float32Array(0), colL = colU, colAU = colU, colAL = colU, colLin = colU, colCr = colU, colACr = colU
    const eye = { x: 0, y: 0, A: 1 } // iris centre and size, for the input handlers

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
      } else if (Math.abs(p - lastP) < 0.0004 && !budget.due(tms)) return // idle at 30 fps, every frame while scrolling
      lastP = p
      const tSec = tms / 1000
      const t = reduce ? 0 : tSec
      const narrow = W < 768

      const chap = chapterAt(p)
      if (chap !== chapter) {
        if (chapter !== -1 && !reduce) glitchUntil = tms + 200
        chapter = chap
        if (hud.current) hud.current.textContent = `0${chap + 1} / 06 · ${tx.HUD[chap]}`
      }

      // ---- timeline -------------------------------------------------------------------------------------------
      // speed of the scroll, for the light-speed streaks
      const dt = Math.max(0.016, (tms - s.lastT) / 1000)
      s.vel = s.vel * 0.85 + (Math.abs(p - s.prevP) / dt) * 0.15
      s.prevP = p
      s.lastT = tms
      if (p > TUNNEL[0] + 0.01) {
        drawTunnel(p, t)
        return
      }
      hideDoors()
      const dive = Math.pow(smooth(ZOOM[0], ZOOM[1], p), 2.6)
      const zc = smooth(ZOOM[0], ZOOM[0] + 0.08, p) // the pupil slides to the centre before the fall
      const field = 1 - smooth(ZOOM[0], ZOOM[0] + 0.07, p)
      const come = 0.94 + smooth(0.05, 0.35, p) * 0.06
      // portrait: the iris fills the width. The fall is exponential, so it feels like acceleration
      // a phone gets the whole eye, corners included, with only a slightly rounder opening (see `tall`): a wide almond still reads as an eye
      const A = (narrow ? W * 0.45 : Math.min(W * 0.37, H * 0.78)) * come * Math.pow(90, dive)
      // the current person's shape, eased so a swap settles while the eye reopens
      const P = s.cur, T = SHAPES[s.shape]
      for (const k of Object.keys(T) as (keyof Shape)[]) P[k] += (T[k] - P[k]) * (reduce ? 1 : 0.3)
      // the mood: one at a time, held for a moment, then back to neutral; reactions override the idle drift
      if (!reduce) {
        if (s.mood !== "neutral" && tSec > s.moodUntil) {
          s.mood = "neutral"
          s.nextMood = tSec + 2.2 + Math.random() * 3
        } else if (s.mood === "neutral" && tSec > s.nextMood && p < 0.2) {
          const pool = IDLE.filter((m) => m !== s.last)
          s.mood = pool[Math.floor(Math.random() * pool.length)]
          s.last = s.mood
          s.moodUntil = tSec + 1.8 + Math.random() * 1.4
        }
        // a pointer resting on the eye for a while is a friend
        if (s.rest && tSec - s.rest > 1.6 && s.mood === "neutral") {
          s.mood = "happy"
          s.moodUntil = tSec + 2.4
          s.rest = 0
        }
      }
      // the face relaxes before the dive: from the thesis on, the eye is neutral again
      const calm = smooth(0.2, 0.3, p)
      const E = s.e, M = EXPRS[s.mood]
      for (const k of Object.keys(M) as (keyof Expr)[]) {
        const target = M[k] + (EXPRS.neutral[k] - M[k]) * calm
        E[k] += (target - E[k]) * (reduce ? 1 : 0.14)
      }
      const ri = A * (narrow ? 0.5 : 0.39) * P.iris
      const tall = narrow ? 1.1 : 1
      // the lids are drawn from the iris, with a human eye's proportions (see lidU/lidL below)
      const B = ri * 1.33

      // waking up on its own, then the scroll opens it wide
      // it opens almost all the way by itself, so the first frame is already a round, looking eye
      const intro = reduce ? P.rest : smooth(0.4, 1.4, tSec) * P.rest
      let open = Math.max(intro, smooth(0.06, 0.28, p))
      if (!reduce && open > 0.25 && dive < 0.005) {
        if (tSec > s.nextBlink) {
          s.blinkT = tSec
          s.nextBlink = tSec + 2.6 + Math.random() * 4.5
          if (++s.blinks % 2 === 0) s.swap = true
        }
        const b = tSec - s.blinkT
        // someone else opens the eye: the change happens while it is shut
        if (s.swap && b >= 0.07 && b < 0.26) {
          s.swap = false
          s.shape = other(SHAPES.length, s.shape)
          s.iris = other(IRISES.length, s.iris)
        }
        if (b < 0.26) open *= b < 0.08 ? 1 - b / 0.08 : (b - 0.08) / 0.18 // fast close, slower open
      }

      // gaze
      if (!reduce) {
        if (tSec - s.lastInput > 2.2 && tSec > s.nextSaccade) {
          s.tx = (Math.random() * 2 - 1) * 0.85
          s.ty = (Math.random() * 2 - 1) * 0.55
          s.nextSaccade = tSec + (0.7 + Math.random() * 1.8) * (1 - 0.8 * s.e.dart)
        }
        if (tSec > s.nextMicro) {
          s.mjx = (Math.random() - 0.5) * 0.06
          s.mjy = (Math.random() - 0.5) * 0.06
          s.nextMicro = tSec + 0.25 + Math.random() * 0.35
        }
        if (tSec - s.lastInput > 1.5) s.lightT *= 0.95
      }
      const stare = 1 - smooth(0.26, 0.34, p) // before the dive it looks straight at you
      s.gx += ((clamp(s.tx + s.e.gx, -1, 1) + s.mjx) * stare - s.gx) * 0.32
      s.gy += ((clamp(s.ty + s.e.gy, -1, 1) + s.mjy) * stare - s.gy) * 0.32
      s.light += (s.lightT * stare - s.light) * 0.08
      const gx = s.gx * (A - ri) * 0.48, gy = s.gy * B * 0.32

      // pupil: dilates with the scroll, beats, drifts, constricts in the "light" of the pointer
      const hb = reduce ? 0 : beat(t)
      const beatPh = reduce ? 0 : (t % BEAT) / BEAT
      const hippus = reduce ? 0 : Math.sin(t * 1.7) * 0.015 + Math.sin(t * 0.63) * 0.01
      const rp = ri * s.e.pupil * (0.34 + smooth(0.2, 0.34, p) * 0.3 + smooth(ZOOM[0], ZOOM[1] - 0.06, p) * 0.36 + hb * 0.045 + hippus) * (1 - s.light * 0.32)

      // centre: the eye owns the middle of the screen; while diving, the reflected screen slides to the centre
      const cx0 = W / 2, cy0 = H * (narrow ? 0.45 : 0.47)
      const cx = cx0 + (W / 2 - (cx0 + gx)) * zc
      const cy = cy0 + (H * (narrow ? 0.45 : 0.47) - (cy0 + gy)) * zc
      const icx = cx + gx, icy = cy + gy
      eye.x = icx
      eye.y = icy
      eye.A = A

      // A human eye, not an ellipse. u runs from the inner corner (-1, by the nose) to the outer corner (+1).
      // - The corners sit below the iris centre: the upper lid is a tall arc, the lower one shallow.
      // - The upper arc peaks towards the inner side; the lower one dips towards the outer side.
      // - The inner corner is blunt (the caruncle sits there); the outer corner is pointed and a little higher.
      // - At rest the upper lid covers the top of the iris and the lower lid meets its base.
      // - A blink is the upper lid coming down onto the lower one, which barely moves.
      // - The upper lid follows the gaze up and down.
      const tOf = (u: number) => (u + 1) / 2
      const SU = (u: number) => { const k = tOf(u); return k <= 0 || k >= 1 ? 0 : Math.pow(Math.sin(Math.PI * Math.pow(k, P.peak)), 0.85) }
      const SL = (u: number) => { const k = tOf(u); return k <= 0 || k >= 1 ? 0 : Math.pow(Math.sin(Math.PI * Math.pow(k, 1.36)), 1.3) }
      const base = (u: number) => cy + ri * 0.35 + ri * (P.tilt / 2 - P.tilt * tOf(u))
      const lidL = (u: number) => base(u) + ri * (P.low + E.low) * tall * SL(u) * (0.85 + 0.15 * open)
      const lidU = (u: number) => {
        const k = tOf(u)
        const shut = base(u) + ri * Math.max(0.1, P.low + E.low) * 0.35 * SL(u)
        let up = base(u) - ri * Math.max(0.15, P.up + E.up) * tall * SU(u) + gy * 0.3 * SU(u)
        // anger and sadness cut the upper lid with a straight diagonal (low at the inner corner for anger, at the
        // outer one for sadness); the lid only ever comes down to the line, never up
        const cutIn = cy - ri * (0.02 + 0.95 * (u + 0.6) / 1.3)
        const cutOut = cy - ri * (0.98 - 0.9 * (u + 0.7) / 1.3)
        up += Math.max(0, cutIn - up) * E.inner + Math.max(0, cutOut - up) * E.outer
        // the upper lid never crosses the lower one: a squint ends in a slit, not inside out
        return Math.min(lidL(u) - ri * 0.04, shut + (up - shut) * open)
      }
      const crease = (u: number) => lidU(u) - (ri * P.crease + open * ri * 0.12) * Math.pow(SU(u), 0.9)
      const slopeOf = (f: (u: number) => number, u: number) => Math.atan((f(u + 0.01) - f(u - 0.01)) / (0.02 * A))

      // ---- raster ----------------------------------------------------------------------------------------------
      const { cw, ch, px } = grid.spec
      const cellW = cw * px, cellH = ch * px
      const cols = grid.cols, rows = grid.rows
      const R1 = A * 1.08
      const rot = (reduce ? 0 : t * 0.04) + s.gx * 0.15
      const maxWH = Math.max(W, H)
      const codeLevel = 1
      const showScreen = dive < 0.02 // the reflection belongs to the 'focus' beat; falling, the pupil is just dark
      grid.clear()

      // the lids depend on the column only: work them out once per column, not once per cell
      if (colU.length !== cols) { colU = new Float32Array(cols); colL = new Float32Array(cols); colAU = new Float32Array(cols); colAL = new Float32Array(cols); colLin = new Float32Array(cols); colCr = new Float32Array(cols); colACr = new Float32Array(cols) }
      for (let c = 0; c < cols; c++) {
        const u = ((c + 0.5) * cellW - cx) / A
        if (Math.abs(u) >= 1) continue
        colU[c] = lidU(u)
        colL[c] = lidL(u)
        colAU[c] = slopeOf(lidU, u)
        colAL[c] = slopeOf(lidL, u)
        colLin[c] = cellH * (0.35 + 1.05 * Math.pow(SU(u), 0.6))
        colCr[c] = crease(u)
        colACr[c] = slopeOf(crease, u)
      }

      for (let r = 0; r < rows; r++) {
        const py = (r + 0.5) * cellH
        for (let c = 0; c < cols; c++) {
          const pxl = (c + 0.5) * cellW
          const u = (pxl - cx) / A
          const au = Math.abs(u)

          if (au < 1) {
            const yu = colU[c], yl = colL[c]
            // The silhouette carries the drawing, so both lids are continuous lines. Distances are measured across
            // the line, not straight down, so steep stretches near the corners do not break into steps.
            // upper lid: a liner, thick in the middle and tapering to a point at each corner
            const angU = colAU[c]
            const dU = (py - yu) * Math.cos(angU)
            const liner = colLin[c]
            if (dU > -liner - cellH * 0.5 && dU < cellH * 0.45 && au < 0.995) {
              // the margin, where the lid meets the eyeball, is a crisp bright line; above it the lid's thickness is
              // a softer dithered band
              const margin = dU > -cellH * 0.55
              grid.put(c, r, margin ? G_BLOCK : dU > -liner * 0.7 ? G_SH2 : G_SH1, FG, margin ? 2 : 1)
              continue
            }
            // lower lid: a thin continuous line
            const angL = colAL[c]
            if (Math.abs((py - yl) * Math.cos(angL)) < cellH * 0.5 && au < 0.98) {
              grid.put(c, r, G_SH2, FG, 2)
              continue
            }
            if (py < yu && au < 0.78 && Math.abs((py - colCr[c]) * Math.cos(colACr[c])) < cellH * 0.4 && P.creaseVis > 0.3) {
              grid.put(c, r, dirGlyph(colACr[c]), FG, 0)
              continue
            }

            if (py > yu && py < yl) {
              const shadow = 0.4 + 0.6 * clamp((py - yu) / (cellH * 3)) // the upper lid shades the eyeball
              const ix = pxl - icx, iy = py - icy
              const rr = Math.hypot(ix, iy)

              // catch lights: a window with four panes, and a small second one
              const hx = ix + ri * 0.4, hy = iy + ri * 0.36
              const hw = Math.max(ri * 0.19, cellW * 1.4), hh = Math.max(ri * 0.14, cellH * 1.1)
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
                      const line = code[li % code.length]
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
                // falling: the tunnel is already visible through the pupil, so the dive never shows a black screen
                if (dive >= 0.02 && tunnelCell(c, r, ix, iy, smooth(0.02, 0.3, dive), p, t, hb, Math.min(W, H) * 0.5)) continue
                continue
              }

              if (rr < ri) {
                const q = (rr - rp) / (ri - rp) // 0 at the pupil, 1 at the rim
                const th = Math.atan2(iy, ix)
                const bin = (((th + Math.PI) / (2 * Math.PI)) * 720 + q * 20 + t * 0.4) | 0 // fibres twist a little
                const fib = FIB[((bin % 720) + 720) % 720]
                const wave = reduce ? 0 : Math.exp(-(((q - beatPh * 1.7) / 0.09) ** 2)) + 0.5 * Math.exp(-(((q - (beatPh - 0.22) * 1.7) / 0.09) ** 2))
                let tone = irisSlot(s.iris, q < 0.3 ? 0 : q < 0.62 ? 1 : 2)
                let g = dirGlyph(th)
                let v = 0.22 + fib * 0.62
                if (q < 0.07) {
                  tone = irisSlot(s.iris, 0) // pupillary ruff
                  g = G_COLON
                  v = 0.35
                } else if (q > 0.9) {
                  tone = irisSlot(s.iris, 3) // limbal ring, drawn around the iris
                  g = dirGlyph(th + Math.PI / 2)
                  v = 0.55
                } else {
                  const qc = 0.32 + 0.045 * Math.sin(th * 14)
                  if (Math.abs(q - qc) < 0.04) {
                    tone = irisSlot(s.iris, 0) // collarette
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
                grid.put(c, r, G_COLON, A1, 1) // caruncle
                continue
              }
              // the white of the eye: a light dithered fill, so the almond reads against the page; darker under the
              // upper lid (its shadow) and towards the corners, where the eyeball turns away
              const edge = clamp(Math.min(py - yu, yl - py) / (cellH * 1.6))
              const v = edge * (1 - Math.pow(au, 3) * 0.6) * shadow
              if (v > 0.12) grid.put(c, r, v > 0.55 ? G_SH2 : G_SH1, FG, v > 0.7 ? 1 : 0)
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
      [0.955, 0.975, 1.01, 1.02],
    ]
    const overlays = (p: number) => {
      let station = -1
      chapters.current.forEach((el, i) => {
        if (!el) return
        const [a, b, c2, d] = ranges[i]
        const o = smooth(a, b, p) * (1 - smooth(c2, d, p))
        if (i >= 2 && i <= 4 && o > 0.6) station = i - 2 // a portal is on screen: the whole stage becomes its door
        el.style.opacity = String(o)
        el.style.visibility = o < 0.01 ? "hidden" : "visible"
        el.style.transform = `translateY(${Math.round((1 - o) * 6) * 4}px)`
      })
      // the custom cursor reads data-cursor: while a portal is up, the whole drawing says where it leads; on the
      // opening, a click makes the eye blink and someone else look back
      const want = station >= 0 ? (lang === "en" ? "see case" : "ver caso") : p < 0.1 ? (lang === "en" ? "blink" : "piscar") : ""
      if (station !== s.station || want !== s.cursor) {
        s.station = station
        s.cursor = want
        if (stage.current) {
          stage.current.style.cursor = want ? "pointer" : ""
          if (want) stage.current.setAttribute("data-cursor", want)
          else stage.current.removeAttribute("data-cursor")
        }
      }
    }

    // One cell seen from inside the eye: iris fibres stretched to infinity and rings of dots rushing past. Each cell is
    // projected back to a depth (focal / distance from the vanishing point); a fibre lights the cells whose depth falls
    // inside its moving dash. Shared by the dive (inside the pupil) and the tunnel, so one flows into the other.
    const tunnelCell = (c: number, r: number, dx: number, dy: number, k: number, p: number, t: number, hb: number, focal: number) => {
      const d = Math.hypot(dx, dy)
      if (d < grid!.spec.cw * grid!.spec.px) return false
      const len = 0.05 + Math.min(0.6, s.vel * 3) // streak length grows with speed
      const travel = p * 70 + t * 0.35
      const twist = (reduce ? 0 : t * 0.03) + p * 2
      const depth = focal / d
      const near = clamp(1.6 / depth) // 1 at the edges (close to you), dim at the centre (far)
      const ang = Math.atan2(dy, dx)
      const bin = Math.floor((((ang + twist) / (2 * Math.PI)) % 1 + 1) % 1 * 120)
      const h1 = hash(bin, 1)
      if (h1 < 0.5) {
        const v = depth * 0.5 + travel * (0.6 + h1) + h1 * 7
        if (v - Math.floor(v) < len * (0.6 + near)) {
          const tone = h1 < 0.17 ? A1 : h1 < 0.3 ? AMB : h1 < 0.45 ? A2 : FG
          grid!.put(c, r, dirGlyph(ang), tone, level(near * k * (0.7 + hb * 0.3) + 0.1 * k))
          return true
        }
      }
      // tunnel wall: rings of dots rushing at you, brighter on the beat
      const wv = depth * 0.3 + travel * 0.4
      if (wv - Math.floor(wv) < 0.035 && (r + c) % 2 === 0) {
        grid!.put(c, r, G_DOT, FG, level(near * k * (0.45 + hb * 0.4)))
        return true
      }
      return false
    }

    const hideDoors = (except = -1) => doors.current.forEach((d, i) => {
      if (i !== except && d.box && d.box.style.visibility !== "hidden") { d.box.style.opacity = "0"; d.box.style.visibility = "hidden" }
    })
    // the DOM doorway follows the ASCII frame (transform only): screen first, then the system slides in behind the scan
    const placeDoor = (i: number, sp: number, x: number, y: number, hw: number, hh: number) => {
      const d = doors.current[i]
      const dw = W < 768 ? DOOR_WM : DOOR_W, dh = W < 768 ? DOOR_HM : DOOR_H
      if (!d.box) return
      const o = smooth(0.06, 0.18, sp) * (1 - smooth(0.97, 1.04, sp)) // stays until you have passed through it
      d.box.style.visibility = o < 0.01 ? "hidden" : "visible"
      d.box.style.opacity = String(o)
      d.box.style.transform = `translate(${(x - hw).toFixed(1)}px,${(y - hh).toFixed(1)}px) scale(${((2 * hw) / dw).toFixed(4)},${((2 * hh) / dh).toFixed(4)})`
      const k = smooth(0.38, 0.6, sp)
      if (d.out) d.out.style.transform = `translateX(${((1 - k) * 100).toFixed(2)}%)`
      if (d.inn) d.inn.style.transform = `translateX(${(-(1 - k) * 100).toFixed(2)}%)`
      if (d.li) d.li.style.opacity = String(1 - k)
      if (d.ls) d.ls.style.opacity = String(k)
    }

    const drawTunnel = (p: number, t: number) => {
      if (!grid) return
      const { cw, ch, px } = grid.spec
      const cellW = cw * px, cellH = ch * px
      const cols = grid.cols, rows = grid.rows
      const k = smooth(TUNNEL[0], TUNNEL[1], p) * (1 - smooth(OUT[0], OUT[1], p))
      const hb = reduce ? 0 : beat(t)
      const beatPh = reduce ? 0 : (t % BEAT) / BEAT
      const wide = W >= 1024
      const shiftK = wide ? smooth(STATIONS[0][0] - 0.03, STATIONS[0][0] + 0.02, p) * (1 - smooth(OUT[0], OUT[1], p)) : 0 // make room for the caption, gradually
      const cxT = W * (0.5 + 0.08 * shiftK) + (reduce ? 0 : Math.sin(t * 0.5) * W * 0.02), cyT = H * ((W < 768 ? 0.42 : 0.47) - (W < 768 ? 0.08 : 0.04) * (wide ? shiftK : smooth(STATIONS[0][0] - 0.03, STATIONS[0][0] + 0.02, p))) + (reduce ? 0 : Math.cos(t * 0.37) * H * 0.015)
      const focal = Math.min(W, H) * 0.5
      grid.clear()
      for (let r = 0; r < rows; r++) {
        const dy = (r + 0.5) * cellH - cyT
        for (let c = 0; c < cols; c++) {
          const dx = (c + 0.5) * cellW - cxT
          if (tunnelCell(c, r, dx, dy, k, p, t, hb, focal)) continue
          const d = Math.hypot(dx, dy)
          // heartbeat shock ring, born at the centre
          if (!reduce && Math.abs(d - beatPh * Math.max(W, H) * 0.75) < cellW * 0.6) grid.put(c, r, G_PLUS, A2, level(0.5 * k + 0.2))
        }
      }
      // portals: a frame that grows from the vanishing point; you pass through it while its proof is on screen
      let shown = -1
      STATIONS.forEach(([a, b], i) => {
        const sp = (p - a) / (b - a)
        if (sp <= 0 || sp >= 1.05) return
        const R = focal * 0.05 * Math.pow(60, grow(Math.min(1, sp), W < 768 ? 0.58 : 0.5) + Math.max(0, sp - 1))
        // a phone's doorway stands upright, as wide as the landscape one and taller
        const hh = W < 768 ? R * 1.72 : R, hw = W < 768 ? hh * PORTRAIT : R * 1.6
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
        // a dark doorway: it hides the tunnel behind it and leaves the case's name to the caption
        for (let r = Math.max(0, r0 + 1); r < Math.min(rows, r1); r++)
          for (let c = Math.max(0, c0 + 1); c < Math.min(cols, c1); c++) grid!.put(c, r, (r + c) % 6 === 0 && r % 3 === 0 ? G_DOT : RAMP_G[0], FG, 0)
        const tag = `[ ${String(i + 1).padStart(2, "0")} / 03 ]`
        if (r0 - 1 >= 0) grid!.text(Math.floor(cxT / cellW - tag.length / 2), r0 - 1, tag, A2, lv)
        // the doorway's inside, between the frame's cells
        placeDoor(i, sp, (c0 + c1 + 1) / 2 * cellW, (r0 + r1 + 1) / 2 * cellH, ((c1 - c0 - 1) / 2) * cellW, ((r1 - r0 - 1) / 2) * cellH)
        shown = i
      })
      hideDoors(shown)
      grid.flush()
      overlays(p)
    }

    const aim = (x: number, y: number) => {
      const now = performance.now() / 1000
      const near = Math.hypot(x - eye.x, y - eye.y) < eye.A * 1.1
      if (s.px >= 0 && !reduce) {
        const v = Math.hypot(x - s.px, y - s.py) / Math.max(0.008, now - s.pt)
        if (v > 4200 && near && s.p < 0.2 && s.mood !== "scared") {
          s.mood = "scared"
          s.moodUntil = now + 1.3
        }
      }
      s.px = x
      s.py = y
      s.pt = now
      s.rest = near ? s.rest || now : 0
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
      const light = rgb(pal.bg).reduce((a, v) => a + v, 0) / 3 > 128
      // on a dark page the glyphs only light part of each cell, so the irises are lifted to keep their colour
      const lift = (c: string) => `rgb(${rgb(c).map((v) => Math.min(255, Math.round(v * 1.45 + 12))).join(",")})`
      const irises = IRISES.flatMap((set) => set.map((c) => (light ? mix(c, "#000000", 0.35) : lift(c))))
      grid = new AsciiCanvas(cv, spec, [pal.fg, pal.a1, pal.a2, mix(pal.a1, pal.fg, 0.45), mix(pal.a2, pal.bg, 0.55), ...irises], pal.bg)
      setup()
      raf = requestAnimationFrame(draw)
    })
    // on a phone the address bar shows and hides as you scroll, firing resize with only the height changed: rebuilding
    // the grid then made the scene flicker mid-scroll. Only a width change (rotation) rebuilds it there.
    const onResize = () => { if (!coarse || document.documentElement.clientWidth !== W) setup() }
    addEventListener("resize", onResize)
    addEventListener("pointermove", onMove)
    addEventListener("touchstart", onTouch, { passive: true })
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      removeEventListener("resize", onResize)
      removeEventListener("pointermove", onMove)
      removeEventListener("touchstart", onTouch)
      offMotion()
    }
  }, [pal])

  const go = (id: string) => () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
  // the portal frame on screen is about a third of the stage, centred; the transition grows from there
  const enter = (i: number) => {
    const W = innerWidth, H = innerHeight
    portal(`${base}/casos/${SLUGS[i]}`, new DOMRect(W * 0.3, H * 0.25, W * 0.4, H * 0.4), proofs[i].k, `${tx.CASE} ${String(i + 1).padStart(2, "0")} / 03`)
  }
  // only a click on the drawing itself (not on a caption, a button or the index link) goes through the door
  const onStage = (e: React.MouseEvent) => {
    const s = st.current
    if (!(e.target instanceof HTMLCanvasElement)) return
    if (s.station >= 0) return enter(s.station)
    if (s.p < 0.1) {
      // startled first, then it blinks and someone else looks back
      const now = performance.now() / 1000
      s.mood = "surprised"
      s.moodUntil = now + 0.9
      s.nextBlink = now + 0.75
      s.blinks = 1 // the blink this click schedules is a swap
    }
  }
  // every chapter caption sits in the same place: bottom-left, on the page grid, over a static scrim
  const caption = "pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-32 opacity-0 md:px-12 md:pb-20"
  return (
    <main id="conteudo" tabIndex={-1} style={{ background: pal.bg, color: pal.fg }}>
      {/* the site's body is light; on this page any overscroll or gap must stay dark */}
      <style>{`html,body{background:${pal.bg} !important}`}</style>
      <section ref={ref} id="hero" className="relative h-[1000vh] md:h-[600vh]">
        <div ref={stage} onClick={onStage} className="sticky top-0 h-[100svh] overflow-hidden">
          <canvas ref={canvas} className="absolute left-0 top-0" style={{ imageRendering: "pixelated" }} aria-hidden />
          {/* vignette, scanlines and the caption scrim: static layers, no per-frame cost */}
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 47%, transparent 42%, rgba(0,0,0,.6) 100%)" }} />
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "repeating-linear-gradient(to bottom, transparent 0 3px, rgba(0,0,0,.22) 3px 4px)" }} />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[42vh]" style={{ background: `linear-gradient(to top, ${pal.bg} 0%, ${pal.bg}e6 38%, transparent 100%)` }} />

          {/* the doorways: one per case, placed every frame by the tunnel */}
          {PROOFS.map((pr, i) => (
            <div key={pr.k} ref={(el) => { doors.current[i].box = el }} onClick={(e) => { e.stopPropagation(); enter(i) }}
              className="absolute left-0 top-0 h-[400px] w-[300px] cursor-pointer overflow-hidden md:w-[640px]" style={{ transformOrigin: "0 0", opacity: 0, visibility: "hidden", background: pal.bg }}
              role="link" aria-label={`${lang === "en" ? "Enter the case" : "Entrar no caso"} ${pr.k}`} data-cursor={lang === "en" ? "see case" : "ver caso"}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pr.img} alt="" className="absolute inset-0 h-full w-full object-cover object-top" loading="lazy" />
              <div ref={(el) => { doors.current[i].out = el }} className="absolute inset-0 overflow-hidden" style={{ transform: "translateX(100%)" }}>
                <div ref={(el) => { doors.current[i].inn = el }} className="absolute inset-0" style={{ background: pal.bg, transform: "translateX(-100%)" }}>
                  <ArchDiagram pal={pal} arch={ARCHS[i]} label={`${tx.ARCH} ${pr.k}`} className="absolute inset-x-2 bottom-1 top-9 hidden h-[calc(100%-2.5rem)] w-[calc(100%-1rem)] md:block" />
                  <ArchStack pal={pal} arch={ARCHS[i]} className="absolute inset-x-3 bottom-3 top-10 md:hidden" />
                </div>
                <i aria-hidden className="absolute inset-y-0 left-0 w-[3px]" style={{ background: pal.a1, boxShadow: `0 0 18px ${pal.a1}` }} />
              </div>
              <span className="absolute left-3 top-3 font-mono text-[11px] uppercase tracking-[0.22em]">
                <span ref={(el) => { doors.current[i].li = el }} className="absolute whitespace-nowrap px-2 py-1" style={{ background: pal.bg, color: pal.fg }}>{tx.UI}</span>
                <span ref={(el) => { doors.current[i].ls = el }} className="absolute whitespace-nowrap px-2 py-1" style={{ background: pal.bg, color: pal.a2, opacity: 0 }}>{tx.SYS}</span>
              </span>
            </div>
          ))}

          {/* 01 · opening: who, in the corner; the eye owns the middle */}
          <div ref={(el) => { chapters.current[0] = el }} className="pointer-events-none absolute inset-0">
            <div className="pointer-events-auto flex items-start justify-between gap-4 px-5 pt-20 md:px-12 md:pt-24">
              <div>
                <p className="font-mono text-[12px] font-bold uppercase tracking-[0.03em] sm:text-[14px] sm:tracking-[0.08em] md:text-[17px]" style={{ color: pal.fg }}><ShuffleText text={tx.EYEBROW} delay={900} radius={60} inherit /></p>
                <h1 className="mt-2 text-[clamp(2.4rem,4.6vw,4.6rem)] leading-[0.85]" style={display}>
                  <ShuffleText text={"SÉRGIO\nALEXANDRE"} accent={pal.a1} />
                </h1>
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-0 flex items-end gap-4 px-5 pb-32 md:gap-6 md:px-12 md:pb-20">
              <span className="shrink-0 text-[clamp(3.2rem,6vw,5.4rem)] leading-[0.8]" style={{ ...display, color: pal.a1 }}>{tx.YEARS}</span>
              <p className={`${body} max-w-xs pb-0.5`}>{tx.SCOPE}</p>
            </div>
          </div>

          {/* 03 · the thesis */}
          <div ref={(el) => { chapters.current[1] = el }} className={caption}>
            <h2 className="max-w-3xl text-[clamp(2.6rem,6vw,6rem)] leading-[0.86]" style={display}>{tx.THESIS}</h2>
            <p className={`${body} mt-3 max-w-md`} style={{ color: pal.mute }}>{tx.THESIS_BODY}</p>
          </div>

          {/* 05 · one case per portal */}
          {proofs.map((pr, i) => (
            <div key={pr.k} ref={(el) => { chapters.current[2 + i] = el }} className={caption}>
              <p className={label} style={{ color: pal.a2 }}>{tx.CASE} {String(i + 1).padStart(2, "0")} / 03 · {pr.tag}</p>
              <h3 className="mt-2 max-w-3xl text-[clamp(2.6rem,6vw,6rem)] leading-[0.86]" style={display}>{pr.k}</h3>
              <p className={`${body} mt-3 max-w-md`}>{pr.v}</p>
              <p className="mt-4 flex items-baseline gap-3">
                <span className="text-[clamp(2.2rem,3.6vw,3.4rem)] leading-none" style={{ ...display, color: pal.a1 }}>{pr.stat.n}</span>
                <span className={`${body} max-w-[16rem] leading-snug`} style={{ color: pal.mute }}>{pr.stat.l}</span>
              </p>
              <button onClick={(e) => { e.stopPropagation(); enter(i) }} data-cursor={lang === "en" ? "see case" : "ver caso"} className={`${label} s-btn pointer-events-auto mt-5 px-4 py-2 font-bold`} style={{ color: pal.bg }}>{tx.ENTER}</button>
            </div>
          ))}

          {/* 06 · the page itself as proof, then down into the cases */}
          <div ref={(el) => { chapters.current[5] = el }} className={caption}>
            <p className={label} style={{ color: pal.a2 }}>{tx.SELF_LABEL}</p>
            <h2 className="mt-2 max-w-3xl text-[clamp(2.6rem,6vw,6rem)] leading-[0.86]" style={display}>{tx.SELF_TITLE}</h2>
            <p className={`${body} mt-3 max-w-md`} style={{ color: pal.mute }}>{tx.SELF_BODY}</p>
            <button onClick={go("index")} data-cursor={lang === "en" ? "go ↓" : "ir ↓"} className={`${label} s-ghost pointer-events-auto mt-5 border px-4 py-2`} style={{ borderColor: pal.fg, color: pal.fg }}>{tx.SEE}</button>
          </div>

          {/* index + a way out for people who only want to evaluate */}
          <div className={`${label} absolute bottom-6 left-5 flex items-center gap-4 whitespace-nowrap max-md:hidden md:left-12 md:gap-5`} style={{ color: pal.mute }}>
            <span ref={hud} className="hidden sm:inline" style={{ color: pal.a1 }}>01 / 06 · {tx.HUD[0]}</span>
            <button onClick={go("index")} data-cursor={lang === "en" ? "go ↓" : "ir ↓"} className="s-ghost border px-3 py-1.5" style={{ borderColor: `${pal.fg}66`, color: pal.fg }}><span className="md:hidden">{tx.INDEX}</span><span className="hidden md:inline">{tx.SKIP}</span></button>
          </div>
        </div>
      </section>
      <HomeIndex pal={pal} id="index" />
      <FacesWall pal={pal} en={lang === "en"} id="quem" />
      <EyeOutro pal={pal} id="contact" />
      <HoleTrigger pal={pal} hideOver={HIDE_EGG_OVER} />
    </main>
  )
}
