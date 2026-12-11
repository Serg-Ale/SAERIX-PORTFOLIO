// ASCII animations. Each scene paints plain shapes on a hidden canvas with one pixel per character, and the
// studio's ASCII renderer turns brightness into glyphs. Pure red, green and blue pick the three tones.

"use client"

import { type RefObject, useEffect, useRef } from "react"
import { AsciiCanvas, FrameBudget, NOISE, RAMP, glyph } from "@/components/studio/page/ascii-engine"
import { BPM, type Deck, type Levels } from "./deck"

export type Tap = { key: number; at: number }
type Point = { x: number; y: number }
// m is the visitor's pointer over the scene, when there is one
type Frame = { g: CanvasRenderingContext2D; w: number; h: number; t: number; L: Levels; el: HTMLElement; taps: Tap[]; m: Point | null }

const ink = (v = 1) => `rgb(${Math.round(255 * v)},0,0)`
const accent = (v = 1) => `rgb(0,${Math.round(255 * v)},0)`
const second = (v = 1) => `rgb(0,0,${Math.round(255 * v)})`
const TONES = [ink, accent, second]
const TAU = Math.PI * 2

function disc(g: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) {
  g.fillStyle = fill
  g.beginPath()
  g.arc(x, y, Math.max(0, r), 0, TAU)
  g.fill()
}

const mod = (a: number, n: number) => ((a % n) + n) % n
/** A fixed "random" number for n, so things stay put between frames. */
const hash = (n: number) => mod(Math.sin(n * 127.1 + 311.7) * 43758.5453, 1)
const FACES = ["X_X", "^_^", ">_<", "0_0", "$_$"]

/** The wall behind every chapter: code raining, tags sprayed on the beat, a floor running away. */
function backdrop({ g, w, h, t }: Frame) {
  for (let i = 0, x = 6; x < w; i++, x += 34) {
    const head = ((t * (0.08 + hash(i) * 0.22) + hash(i + 40)) % 1.5) * h
    for (let k = 0; k < 9; k++) {
      g.fillStyle = TONES[i % 3](0.34 - k * 0.025)
      g.fillRect(x, head - k * 24, 7, 13)
    }
  }
  g.lineWidth = 7
  g.strokeStyle = second(0.28)
  g.beginPath()
  for (let i = -9; i <= 9; i++) {
    g.moveTo(w / 2 + i * w * 0.025, h * 0.74)
    g.lineTo(w / 2 + i * w * 0.17, h)
  }
  for (let k = 0; k < 5; k++) {
    const near = mod(k + t * 0.7, 5) / 5
    g.moveTo(0, h * (0.74 + 0.26 * near * near))
    g.lineTo(w, h * (0.74 + 0.26 * near * near))
  }
  g.stroke()
  const bar = Math.floor(t / (120 / BPM))
  g.lineWidth = 11
  for (let i = 0; i < 6; i++) {
    const x = hash(bar * 13 + i) * w, y = hash(bar * 7 + i * 3 + 1) * h
    const r = Math.min(w, h) * (0.025 + hash(i + bar) * 0.035)
    g.strokeStyle = TONES[mod(i + bar, 3)](0.6)
    g.beginPath()
    if (i % 3 === 0) {
      g.moveTo(x - r, y - r); g.lineTo(x + r, y + r)
      g.moveTo(x + r, y - r); g.lineTo(x - r, y + r)
    } else if (i % 3 === 1) g.arc(x, y, r, 0, TAU * 0.92)
    else {
      g.moveTo(x - r * 2, y + r); g.lineTo(x - r * 0.6, y - r); g.lineTo(x + r * 0.4, y + r * 0.4); g.lineTo(x + r * 2, y - r)
      g.moveTo(x + r, y - r); g.lineTo(x + r * 2, y - r); g.lineTo(x + r * 2, y)
    }
    g.stroke()
  }
}

/** A written note: head, stem, and optionally a flag. */
function note(g: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string, flag = false) {
  g.fillStyle = fill
  g.beginPath()
  g.ellipse(x, y, r * 1.25, r * 0.9, -0.35, 0, TAU)
  g.fill()
  g.fillRect(x + r * 0.8, y - r * 4.4, Math.max(6, r * 0.38), r * 4.4)
  if (!flag) return
  g.strokeStyle = fill
  g.lineWidth = Math.max(6, r * 0.45)
  g.beginPath()
  g.moveTo(x + r, y - r * 4.2)
  g.quadraticCurveTo(x + r * 3, y - r * 3.2, x + r * 2.4, y - r * 1.7)
  g.stroke()
}

/** Two rows of heads and raised arms, jumping on the beat along the bottom. */
function crowd(g: CanvasRenderingContext2D, w: number, h: number, beat: number, u: number) {
  const across = w < 700 ? 7 : 15
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < across; i++) {
      const x = (w * (i + 0.5 + row * 0.5)) / across
      const jump = Math.max(0, Math.sin(beat * TAU + i * 0.9 + row * 2)) * h * 0.03
      const y = h * (0.83 + row * 0.1) - jump + hash(i + row * 40) * h * 0.04
      const r = u * (0.028 + row * 0.01)
      const tone = TONES[(i + row) % 3]
      g.strokeStyle = tone(0.9)
      g.lineWidth = r * 0.5
      g.beginPath()
      if (hash(i * 3 + row) > 0.45) { g.moveTo(x - r, y + r); g.lineTo(x - r * 2, y - r * 2.2) }
      if (hash(i * 5 + row) > 0.45) { g.moveTo(x + r, y + r); g.lineTo(x + r * 2, y - r * 2.2) }
      g.stroke()
      disc(g, x, y, r, "#000")
      g.strokeStyle = tone()
      g.lineWidth = 9
      g.beginPath()
      g.arc(x, y, r, 0, TAU)
      g.stroke()
      g.fillStyle = "#000"
      g.fillRect(x - r * 1.5, y + r, r * 3, h - y)
    }
}

/** Blocks of light stacked along the bottom, driven by the sound. */
function equaliser(g: CanvasRenderingContext2D, w: number, h: number, beat: number, L: Levels, reach: (fromCentre: number) => number) {
  const bars = Math.ceil(w / 34)
  for (let i = 0; i < bars; i++) {
    const v = (L.bins[2 + ((i * 7) % 90)] / 255) * 0.65 + hash(i * 3 + Math.floor(beat * 4)) * 0.35
    const tall = h * reach(Math.abs((i + 0.5) / bars - 0.5) * 2) * v
    for (let y = 0; y < tall; y += 22) {
      g.fillStyle = y > tall - 44 ? accent() : second(0.3 + (y / tall) * 0.5)
      g.fillRect(i * 34 + 5, h - y - 16, 20, 14)
    }
  }
}

const SCENES = {
  // before the floor there was music: a staff that is also a sound wave, notes lifting off it, rings spreading
  wave({ g, w, h, t, L, m }: Frame) {
    g.lineWidth = Math.max(6, h * 0.018)
    for (let i = 0; i < 5; i++) {
      const phase = (t * 0.2 + i / 5) % 1
      g.strokeStyle = ink(0.45 * (1 - phase))
      g.beginPath()
      g.ellipse(w / 2, h / 2, phase * w * 0.6, phase * h * 0.75, 0, 0, TAU)
      g.stroke()
    }
    for (let k = 0; k < 5; k++) {
      g.strokeStyle = TONES[k % 3](k === 2 ? 1 : 0.75)
      g.lineWidth = Math.max(7, h * (k === 2 ? 0.045 : 0.022))
      g.beginPath()
      for (let x = 0; x <= w; x += 8) {
        const swell = Math.sin((x / w) * Math.PI)
        let y = h * (0.34 + k * 0.08) + Math.sin((x / w) * TAU * (1.4 + k * 0.22) - t * (1.5 + k * 0.22)) * h * 0.24 * swell * (0.55 + L.bass * 0.8)
        if (m) y += (m.y - y) * 0.8 * Math.exp(-(((x - m.x) / (w * 0.07)) ** 2))
        x ? g.lineTo(x, y) : g.moveTo(x, y)
      }
      g.stroke()
    }
    for (let i = 0; i < 16; i++) {
      const life = (t * (0.1 + (i % 4) * 0.022) + i * 0.137) % 1
      const x = ((i * 0.618) % 1) * w * 0.94 + w * 0.03 + Math.sin(t * 1.3 + i) * w * 0.015
      const glow = Math.min(1, life * 4, (1 - life) * 3)
      note(g, x, h * (1.05 - life), h * (0.025 + (i % 3) * 0.008) * (1 + L.kick * 0.35), TONES[i % 3](glow), i % 2 === 0)
    }
  },

  // a piano roll; a key the visitor plays shoots back up
  piano({ g, w, h, t, taps, m }: Frame) {
    const lanes = 16
    const lane = w / lanes
    if (m) {
      g.fillStyle = accent(0.45)
      g.fillRect(Math.floor(m.x / lane) * lane, 0, lane, h)
    }
    for (let i = 0; i < lanes; i++) {
      const speed = 0.18 + ((i * 7) % 5) * 0.045
      for (let k = 0; k < 2; k++) {
        const y = ((t * speed + k * 0.5 + ((i * 37) % 100) / 100) % 1) * h * 1.3 - h * 0.25
        g.fillStyle = TONES[(i + k) % 3](0.35 + clamp(y / h) * 0.55)
        g.fillRect(i * lane + lane * 0.18, y, lane * 0.64, h * (0.1 + ((i + k) % 3) * 0.05))
      }
    }
    const now = performance.now() / 1000
    for (const tap of taps) {
      const age = now - tap.at
      if (age > 0.9) continue
      const x = ((tap.key + 0.5) / 8) * w
      g.fillStyle = accent(1 - age)
      g.fillRect(x - w / 20, h - h * Math.min(1, age * 2.6), w / 10, h)
      g.strokeStyle = ink(1 - age)
      g.lineWidth = 16
      g.beginPath()
      g.arc(x, h, age * h * 1.5, Math.PI, 0)
      g.stroke()
    }
  },

  // a music program mid-session: four tracks of clips going by, the waveform, and three knobs being turned
  producer({ g, w, h, t, L }: Frame) {
    const beat = t / (60 / BPM)
    const bar = Math.max(110, w * 0.15)
    const scroll = (beat / 4) * bar
    const now = w * 0.38
    const lane = h * 0.14
    const pitch = lane + h * 0.025
    for (let track = 0; track < 4; track++) {
      const y = track * pitch
      const length = bar * [2, 1, 2, 4][track]
      const offset = track * bar * 0.5
      for (let k = Math.floor((scroll - now - offset) / length) - 1; ; k++) {
        const x = k * length + offset - scroll + now
        if (x > w) break
        if (mod(k * 3 + track, 5) === 4) continue // a rest
        const tone = TONES[track % 3]
        const live = x <= now && x + length > now
        g.fillStyle = tone(live ? 0.4 : 0.2)
        g.fillRect(x + 6, y, length - 12, lane)
        g.fillStyle = tone(live ? 1 : 0.75)
        g.fillRect(x + 6, y, length - 12, Math.max(7, lane * 0.13))
        const beats = (length / bar) * 4
        if (track === 0) for (let b = 0; b < beats; b++) g.fillRect(x + (b * bar) / 4 + 14, y + lane * 0.34, bar / 14, lane * 0.6)
        if (track === 1) for (let b = 2; b < beats; b += 4) disc(g, x + (b * bar) / 4 + 16, y + lane * 0.62, lane * 0.25, tone(1))
        if (track === 2) {
          g.strokeStyle = tone(live ? 1 : 0.75)
          g.lineWidth = 8
          g.beginPath()
          for (let d = 12; d < length - 12; d += 8) {
            const py = y + lane * 0.62 + Math.sin(d * 0.09) * lane * 0.28 * Math.abs(Math.sin((d / bar) * Math.PI))
            d === 12 ? g.moveTo(x + d, py) : g.lineTo(x + d, py)
          }
          g.stroke()
        }
        if (track === 3) for (let n = 0; n < beats; n++) g.fillRect(x + (n * bar) / 4 + 12, y + lane * (0.25 + (mod(n * 5 + k * 3, 7) / 7) * 0.62), bar / 5, lane * 0.14)
      }
    }
    g.fillStyle = ink()
    g.fillRect(now - 5, 0, 10, pitch * 4)
    // the waveform
    const floor = h * 0.82
    const wide = w * 0.6
    for (let x = 0; x < wide; x += 14) {
      const v = (L.bins[2 + Math.floor((x / wide) * 90)] / 255) ** 1.4
      const half = Math.max(5, v * h * 0.17 * (0.55 + 0.45 * Math.abs(Math.sin(x * 0.07 - t * 9))))
      g.fillStyle = v > 0.6 ? accent() : second(0.85)
      g.fillRect(x, floor - half, 9, half * 2)
    }
    // three knobs
    const r = Math.min(h * 0.12, w * 0.05)
    for (let i = 0; i < 3; i++) {
      const x = w * (0.69 + i * 0.12)
      const value = clamp(0.5 + 0.38 * Math.sin(t * (0.8 + i * 0.45) + i * 2) + L.kick * 0.12)
      const from = Math.PI * 0.75, sweep = Math.PI * 1.5
      g.lineWidth = Math.max(8, r * 0.22)
      g.strokeStyle = ink(0.35)
      g.beginPath()
      g.arc(x, floor, r, from, from + sweep)
      g.stroke()
      g.strokeStyle = accent()
      g.beginPath()
      g.arc(x, floor, r, from, from + sweep * value)
      g.stroke()
      disc(g, x, floor, r * 0.6, ink(0.8))
      g.strokeStyle = "#000"
      g.beginPath()
      g.moveTo(x, floor)
      g.lineTo(x + Math.cos(from + sweep * value) * r * 0.6, floor + Math.sin(from + sweep * value) * r * 0.6)
      g.stroke()
    }
  },

  // the bedroom where it happens; a click turns it into the night that has not happened yet
  bedroom({ g, w, h, t, L, el }: Frame) {
    const narrow = w < 700
    const cx = w / 2
    const beat = t / (60 / BPM)
    const u = Math.min(h, w * 1.1)
    const stroke = (tone: string, width = 10) => { g.strokeStyle = tone; g.lineWidth = width }
    const box = (x: number, y: number, bw: number, bh: number, tone: string) => { g.fillStyle = "#000"; g.fillRect(x, y, bw, bh); stroke(tone); g.strokeRect(x, y, bw, bh) }
    const speaker = (x: number, y: number, bw: number, bh: number) => {
      box(x, y, bw, bh, ink(0.8))
      for (const [dy, r] of [[0.3, 0.22], [0.7, 0.34]]) {
        disc(g, x + bw / 2, y + bh * dy, bw * r * (1 + L.kick * 0.3), second(0.8))
        disc(g, x + bw / 2, y + bh * dy, bw * r * 0.4, accent())
      }
      for (let k = 0; k < 3; k++) {
        const life = (beat + k / 3) % 1
        stroke(accent((1 - life) * 0.8), 8)
        g.beginPath()
        g.arc(x + bw / 2, y + bh * 0.7, bw * (0.7 + life), 0, TAU)
        g.stroke()
      }
    }
    const person = (x: number, y: number, r: number, arm: boolean) => {
      const nod = L.kick * r * 0.25
      g.fillStyle = "#000"
      stroke(ink(), 12)
      g.beginPath() // shoulders
      g.moveTo(x - r * 2.5, y + r * 4)
      g.quadraticCurveTo(x - r * 2.2, y + r * 1.1, x, y + r * 1.1)
      g.quadraticCurveTo(x + r * 2.2, y + r * 1.1, x + r * 2.5, y + r * 4)
      g.fill()
      g.stroke()
      if (arm) {
        stroke(ink(), r * 0.55)
        g.beginPath()
        g.moveTo(x + r * 1.7, y + r * 1.7)
        g.lineTo(x + r * 2.9, y - r * (1.2 + L.kick))
        g.stroke()
      }
      disc(g, x, y + nod, r, "#000")
      stroke(ink(), 12)
      g.beginPath()
      g.arc(x, y + nod, r, 0, TAU)
      g.stroke()
      stroke(accent(), r * 0.28) // headphones
      g.beginPath()
      g.arc(x, y + nod, r * 1.22, Math.PI * 1.05, Math.PI * 1.95)
      g.stroke()
      for (const side of [-1, 1]) {
        g.fillStyle = accent()
        g.fillRect(x + side * r * 1.18 - r * 0.28, y + nod - r * 0.45, r * 0.56, r * 0.95)
      }
    }
    const jog = (x: number, y: number, r: number, turn: number) => {
      stroke(ink(0.9), 9)
      g.beginPath()
      g.ellipse(x, y, r, r * 0.45, 0, 0, TAU)
      g.stroke()
      stroke(accent(), 14)
      g.beginPath()
      g.ellipse(x, y, r * 0.7, r * 0.3, 0, turn, turn + 1.6)
      g.stroke()
      disc(g, x, y, r * 0.14, second())
    }

    if (el.closest(".sx-panel")?.hasAttribute("data-party")) {
      // lights sweeping from the ceiling
      for (let i = 0; i < 7; i++) {
        const x = (w * (i + 0.5)) / 7
        const to = x + Math.sin(t * (1.1 + (i % 3) * 0.4) + i * 1.7) * w * 0.3
        g.fillStyle = TONES[i % 3](0.22 + 0.2 * Math.max(0, Math.sin(beat * Math.PI + i * 2)))
        g.beginPath()
        g.moveTo(x - 8, 0)
        g.lineTo(x + 8, 0)
        g.lineTo(to + w * 0.06, h)
        g.lineTo(to - w * 0.06, h)
        g.fill()
      }
      const side = u * (narrow ? 0.13 : 0.2)
      speaker(w * 0.02, h * 0.42, side, u * 0.34)
      speaker(w * 0.98 - side, h * 0.42, side, u * 0.34)
      person(cx, h * 0.5 - L.kick * h * 0.012, u * 0.055, true)
      const bw = Math.min(w * 0.84, u * 1.15)
      box(cx - bw / 2, h * 0.62, bw, h * 0.16, accent())
      for (const d of [-1, 1]) jog(cx + d * bw * 0.3, h * 0.62, bw * 0.13, beat * d * 2)
      g.fillStyle = ink()
      g.textAlign = "center"
      g.textBaseline = "middle"
      g.font = `900 ${Math.min(h * 0.125, bw * 0.23)}px Arial, sans-serif`
      g.fillText("SAERIX", cx, h * 0.715)
      crowd(g, w, h, beat, u)
      return
    }

    // the window and the city outside
    const ww = w * (narrow ? 0.46 : 0.27), wh = h * 0.27
    const wx = w * (narrow ? 0.5 : 0.66), wy = h * (narrow ? 0.33 : 0.12)
    box(wx, wy, ww, wh, ink(0.9))
    disc(g, wx + ww * 0.78, wy + wh * 0.25, wh * 0.11, ink())
    for (let i = 0; i < 6; i++) {
      const bw = ww / 6.4, bh = wh * (0.25 + hash(i + 3) * 0.45)
      const x = wx + ww * 0.03 + i * (ww / 6.25)
      g.fillStyle = second(0.35)
      g.fillRect(x, wy + wh - bh, bw, bh)
      for (let k = 0; k < 8; k++)
        if (hash(i * 11 + k + Math.floor(t * 0.7 + i) * 0.37) > 0.55) {
          g.fillStyle = accent()
          g.fillRect(x + bw * (k % 2 ? 0.58 : 0.14), wy + wh - bh + 10 + Math.floor(k / 2) * bh * 0.22, bw * 0.24, bh * 0.1)
        }
    }
    g.fillStyle = ink(0.9)
    g.fillRect(wx + ww / 2 - 5, wy, 10, wh)
    // posters on the wall
    if (!narrow) {
      const pw = w * 0.1, ph = h * 0.22
      box(w * 0.43, h * 0.13, pw, ph, accent())
      stroke(ink(), 12)
      g.beginPath()
      for (let d = 12; d < pw - 12; d += 8) {
        const y = h * 0.13 + ph / 2 + Math.sin(d * 0.07 - t * 6) * ph * 0.28 * Math.sin((d / pw) * Math.PI)
        d === 12 ? g.moveTo(w * 0.43 + d, y) : g.lineTo(w * 0.43 + d, y)
      }
      g.stroke()
      box(w * 0.55, h * 0.2, pw * 0.75, ph * 0.85, second())
      disc(g, w * 0.55 + pw * 0.375, h * 0.2 + ph * 0.42, pw * 0.22 * (1 + L.kick * 0.15), second())
    }
    // LED strip behind the desk
    for (let i = 0; i * 34 < w; i++) disc(g, i * 34 + 12, h * 0.465 + Math.sin(i * 0.5) * 8, 8, TONES[mod(i - Math.floor(beat * 2), 3)](mod(i - Math.floor(beat * 2), 4) ? 0.45 : 1))
    // desk, screen and speakers
    const desk = h * 0.73
    const mw = Math.min(w * 0.46, u * 0.55), mh = h * 0.17
    box(cx - mw / 2, h * 0.52, mw, mh, ink())
    g.fillStyle = ink(0.8)
    g.fillRect(cx - mw * 0.07, h * 0.52 + mh, mw * 0.14, desk - h * 0.52 - mh)
    for (let x = 16; x < mw - 16; x += 15) {
      const v = (L.bins[2 + Math.floor((x / mw) * 80)] / 255) ** 1.4
      const half = Math.max(5, v * mh * 0.42)
      g.fillStyle = v > 0.6 ? accent() : second()
      g.fillRect(cx - mw / 2 + x, h * 0.52 + mh / 2 - half, 9, half * 2)
    }
    const sw = u * 0.11, gap = Math.min(w * 0.5 - sw - 6, mw / 2 + u * 0.1)
    speaker(cx - gap - sw, desk - u * 0.22, sw, u * 0.22)
    speaker(cx + gap, desk - u * 0.22, sw, u * 0.22)
    g.fillStyle = ink(0.75)
    g.fillRect(w * 0.03, desk, w * 0.94, h * 0.022)
    // the controller
    const cw = Math.min(w * 0.88, u * 1.05), top = desk + h * 0.035
    box(cx - cw / 2, top, cw, h * 0.1, ink(0.9))
    for (const d of [-1, 1]) {
      jog(cx + d * cw * 0.34, top + h * 0.05, cw * 0.12, beat * d * 2.4)
      for (let k = 0; k < 4; k++) {
        const lit = mod(Math.floor(beat * 2) + k * d, 4) === 0
        g.fillStyle = lit ? accent() : second(0.5)
        g.fillRect(cx + d * cw * 0.13 + (k - 2) * cw * 0.03, top + h * 0.06, cw * 0.022, h * 0.025)
      }
    }
    person(cx, h * 0.82, u * 0.065, false)
  },

  // "hold": everything charges up as you scroll. "release": the whole room goes off.
  tunnel({ g, w, h, t, L, el }: Frame) {
    const section = el.closest<HTMLElement>("[data-drop]")
    const q = Number(section?.style.getPropertyValue("--q") || 0)
    const cx = w / 2, cy = h / 2
    const max = Math.hypot(cx, cy)
    const beat = t / (60 / BPM)
    const u = Math.min(w, h)
    if (!section?.hasAttribute("data-fired")) {
      const charge = clamp(q / 0.55)
      const shake = charge * charge * 26
      g.lineWidth = 12 + charge * 16
      for (let i = 0; i < 9; i++) {
        const phase = mod(i / 9 - t * 0.09 - q * 1.7, 1)
        g.strokeStyle = TONES[i % 3](0.2 + phase * 0.5)
        g.beginPath()
        g.arc(cx + Math.sin(t * 31 + i) * shake, cy + Math.cos(t * 27 + i) * shake, max * (0.12 + phase * 0.9), 0, TAU)
        g.stroke()
      }
      equaliser(g, w, h, beat, L, (d) => 0.08 + charge * (0.18 + d * 0.5))
      // speaker cones on both walls, swelling as the pressure rises
      for (const side of [-1, 1])
        for (let k = 0; k < 3; k++) {
          const x = cx + side * (w * 0.5 - u * 0.09)
          const y = h * (0.2 + k * 0.3)
          const r = u * 0.085 * (1 + charge * 0.5 + L.kick * 0.25) + Math.sin(t * 40 + k) * shake * 0.2
          disc(g, x, y, r, second(0.45))
          disc(g, x, y, r * 0.72, "#000")
          disc(g, x, y, r * (0.28 + charge * 0.3), accent())
        }
      return
    }
    const clear = u * 0.3 // the middle stays free for the word
    // lasers from the ceiling
    for (let i = 0; i < 8; i++) {
      g.strokeStyle = TONES[i % 3](0.55)
      g.lineWidth = 10 + L.kick * 12
      g.beginPath()
      g.moveTo(i % 2 ? w : 0, 0)
      g.lineTo(cx + Math.sin(t * (1.3 + i * 0.21) + i * 2) * cx, h)
      g.stroke()
    }
    const rays = 56
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * TAU + t * 0.5
      const v = L.bins[2 + ((i * 13) % 80)] / 255
      g.strokeStyle = TONES[i % 3](0.5 + v * 0.5)
      g.lineWidth = 14 + v * 22
      g.beginPath()
      g.moveTo(cx + Math.cos(a) * clear, cy + Math.sin(a) * clear)
      g.lineTo(cx + Math.cos(a) * (clear + v * v * max), cy + Math.sin(a) * (clear + v * v * max))
      g.stroke()
    }
    // faces thrown out of the blast
    g.textAlign = "center"
    g.textBaseline = "middle"
    for (let i = 0; i < 7; i++) {
      const life = mod(beat / 4 + i / 7, 1)
      const a = hash(i + 2) * TAU
      g.font = `900 ${u * (0.04 + life * 0.1)}px monospace`
      g.fillStyle = ink(1 - life * 0.5)
      g.fillText(FACES[i % FACES.length], cx + Math.cos(a) * (clear + life * max * 0.8), cy + Math.sin(a) * (clear + life * max * 0.8))
    }
    crowd(g, w, h, beat, u)
  },

  // behind the club records: lasers and a wall of level meters
  club({ g, w, h, t, L }: Frame) {
    const beat = t / (60 / BPM)
    for (let i = 0; i < 7; i++) {
      g.strokeStyle = TONES[i % 3](0.5 + L.kick * 0.4)
      g.lineWidth = 14
      g.beginPath()
      g.moveTo((w * i) / 6, 0)
      g.lineTo(w * (0.5 + 0.6 * Math.sin(t * 0.55 + i * 1.3)), h)
      g.stroke()
    }
    // speakers down both edges, all hitting on the kick
    const r = Math.min(w * 0.11, 85)
    for (let y = r * 2; y < h; y += r * 3.1)
      for (const x of [r * 0.4, w - r * 0.4]) {
        const hit = 1 + L.kick * 0.3
        disc(g, x, y, r * hit, second(0.6))
        disc(g, x, y, r * 0.7 * hit, "#000")
        disc(g, x, y, r * 0.32 * hit, accent())
      }
    // the track as a scope line across the room
    for (const [at, tone] of [[0.2, accent], [0.58, second]] as const) {
      g.strokeStyle = tone(0.85)
      g.lineWidth = 12
      g.beginPath()
      for (let x = 0; x <= w; x += 12) {
        const v = L.bins[2 + Math.floor((x / w) * 90)] / 255
        const y = h * at + Math.sin(x * 0.05 - t * 8) * v * 70
        x ? g.lineTo(x, y) : g.moveTo(x, y)
      }
      g.stroke()
    }
    equaliser(g, w, h, beat, L, (d) => 0.12 + d * 0.24)
  },

  // behind the piano records: strings the height of the room, struck one at a time. Slow on purpose.
  strings({ g, w, h, t, m }: Frame) {
    const count = Math.ceil(w / 52)
    for (let i = 0; i < count; i++) {
      const x = ((i + 0.5) * w) / count
      const near = m ? Math.exp(-(((x - m.x) / 40) ** 2)) : 0
      const age = mod(t - hash(i) * 11, 5 + hash(i + 5) * 6) // seconds since this string was struck
      const ring = Math.max(Math.exp(-age * 1.1), near)
      g.strokeStyle = (ring > 0.35 ? accent : ink)(0.32 + ring * 0.62)
      g.lineWidth = 7 + ring * 3
      g.beginPath()
      for (let y = 0; y <= h; y += 24) {
        const bend = Math.sin((y / h) * Math.PI * (1 + (i % 3))) * Math.sin(t * 9 + i) * ring * 22
        y ? g.lineTo(x + bend, y) : g.moveTo(x + bend, y)
      }
      g.stroke()
      if (age < 3 && i % 2 === 0) note(g, x + Math.sin(age * 2 + i) * 18, h * (0.75 - age * 0.16 - hash(i + 9) * 0.2), 15, second(1 - age / 3), i % 4 === 0)
    }
  },
}

function clamp(v: number) {
  return Math.max(0, Math.min(1, v))
}

// the colours come from the stylesheet: the ground the scene sits on, its text colour, then --art-a and --art-b
function paletteOf(el: HTMLElement): { bg: string; tones: string[] } {
  let node: HTMLElement | null = el
  let bg = "#0b0a0f"
  while (node) {
    const c = getComputedStyle(node).backgroundColor.match(/[\d.]+/g)?.map(Number)
    if (c && (c.length < 4 || c[3] > 0.5)) {
      bg = "#" + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")
      break
    }
    node = node.parentElement
  }
  const style = getComputedStyle(el)
  const text = "#" + (style.color.match(/\d+/g) ?? ["255", "255", "255"]).slice(0, 3).map((v) => Number(v).toString(16).padStart(2, "0")).join("")
  const tones = [text, style.getPropertyValue("--art-a").trim(), style.getPropertyValue("--art-b").trim()]
  return { bg, tones: tones.map((c) => (c.toLowerCase() === bg ? text : c)) }
}

// `still` is one quiet frame at a fixed size, for the press kit: paper can't animate, and every screen prints the same
const SILENCE: Levels = { bass: 0.35, mid: 0.3, high: 0.2, kick: 0, bins: new Uint8Array(256) }

export function Ascii({ scene, deck, taps, still = false, className = "" }: { scene: keyof typeof SCENES; deck: Deck | null; taps?: RefObject<Tap[]>; still?: boolean; className?: string }) {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!deck && !still) return
    const el = host.current!
    // when the scene is the whole wall behind a section, it follows the pointer and breaks when clicked
    const wall = el.parentElement?.matches("[data-wall]") ? el.parentElement : null
    const calm = scene === "strings" // the piano never glitches
    const reduced = still || matchMedia("(prefers-reduced-motion: reduce)").matches
    const small = document.createElement("canvas")
    const g = small.getContext("2d", { willReadFrequently: true })!
    const budget = new FrameBudget(30)
    let screen: AsciiCanvas | null = null
    let made = ""
    let raf = 0
    let pointer: Point | null = null
    let click = { x: 0, y: 0, at: -9, n: 0 }

    const where = (e: PointerEvent | MouseEvent) => {
      const box = el.getBoundingClientRect()
      return { x: e.clientX - box.left, y: e.clientY - box.top }
    }
    const move = (e: PointerEvent) => { pointer = where(e) }
    const leave = () => { pointer = null }
    const hack = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (target.closest("a, input, button:not(.sx-hack), .sx-keys, .sx-seq")) return
      // a keyboard click has no position, so it lands in the middle
      const p = e.detail ? where(e) : { x: el.clientWidth / 2, y: el.clientHeight / 2 }
      click = { ...p, at: performance.now() / 1000, n: click.n + 1 }
      if (calm || scene === "piano") deck?.note(220 * 2 ** (clamp(1 - p.y / el.clientHeight) * 2))
      else deck?.hit(click.n % 4)
    }
    wall?.addEventListener("pointermove", move)
    wall?.addEventListener("pointerdown", move)
    wall?.addEventListener("pointerleave", leave)
    wall?.addEventListener("pointercancel", leave)
    wall?.addEventListener("click", hack)

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (!budget.due(now)) return
      const box = el.getBoundingClientRect()
      if (!box.width || !box.height) return
      if (!still && (box.right <= 0 || box.left >= innerWidth || box.bottom <= 0 || box.top >= innerHeight)) return
      const w = still ? 900 : el.clientWidth
      const h = still ? Math.round((900 * el.clientHeight) / el.clientWidth) : el.clientHeight
      const { bg, tones } = paletteOf(el)
      const key = `${w}x${h} ${bg} ${tones}`
      if (still && key === made) return
      if (key !== made) {
        made = key
        const canvas = document.createElement("canvas")
        el.replaceChildren(canvas)
        // small characters, so the drawings keep their detail
        screen = new AsciiCanvas(canvas, still || innerWidth < 768 ? { cw: 6, ch: 9, px: 1 } : { cw: 7, ch: 11, px: 1 }, tones, bg)
        screen.resize(w, h)
        small.width = screen.cols
        small.height = screen.rows
      }
      const s = screen!
      const t = reduced ? 2 : now / 1000
      // a frame's clock can be a hair behind the click that happened during it
      const since = Math.max(0, now / 1000 - click.at)
      g.setTransform(s.cols / w, 0, 0, s.rows / h, 0, 0)
      g.globalCompositeOperation = "source-over"
      g.fillStyle = "#000"
      g.fillRect(0, 0, w, h)
      const shared = { g, w, t, L: deck?.levels ?? SILENCE, el, taps: taps?.current ?? [] }
      if (wall && !calm) {
        // outside the drop the wall behind a drawing stays faint and slow, so each screen has one thing moving
        const loud = scene === "tunnel"
        g.globalAlpha = loud ? 1 : 0.6
        backdrop({ ...shared, t: loud ? t : t * 0.25, h, m: pointer })
        g.globalAlpha = 1
      }
      // the stylesheet says which part of the wall the drawing stands on
      const style = getComputedStyle(el)
      const top = Number(style.getPropertyValue("--stage-top") || 0) * h
      const tall = Number(style.getPropertyValue("--stage-h") || 1) * h
      g.save()
      g.translate(0, top)
      SCENES[scene]({ ...shared, h: tall, m: pointer && { x: pointer.x, y: pointer.y - top } })
      g.restore()
      if (since < 0.9 && !calm) {
        const life = since / 0.9
        g.strokeStyle = accent(1 - life)
        g.lineWidth = 22
        g.beginPath()
        g.arc(click.x, click.y, life * Math.max(w, h) * 0.6, 0, TAU)
        g.stroke()
        g.textAlign = "center"
        g.textBaseline = "middle"
        g.font = `900 ${Math.min(w * 0.2, h * 0.17)}px monospace`
        g.fillStyle = ink(1 - life * 0.6)
        g.fillText(FACES[click.n % FACES.length], click.x, click.y)
      }

      const px = g.getImageData(0, 0, s.cols, s.rows).data
      // the signal breaks up only when you click
      const broken = !wall || calm || reduced ? 0 : clamp(1 - since / 0.7)
      const tick = Math.floor(t * 16)
      const aim = wall && !calm && pointer ? { x: (pointer.x / w) * s.cols, y: (pointer.y / h) * s.rows } : null
      s.clear()
      for (let y = 0; y < s.rows; y++) {
        const band = Math.floor(y / 3)
        const slip = broken && hash(band * 31 + tick) < broken * 0.55 ? Math.round((hash(band * 17 + tick * 7) - 0.5) * s.cols * 0.3 * broken) : 0
        for (let x = 0; x < s.cols; x++) {
          const i = (y * s.cols + mod(x - slip, s.cols)) * 4
          const r = px[i], gr = px[i + 1], b = px[i + 2]
          const v = Math.max(r, gr, b) / 255
          // around the pointer the picture turns back into raw code
          const reach = aim ? Math.hypot(x - aim.x, (y - aim.y) * 1.55) : 99
          if (reach < 9) {
            const noise = hash(x * 97 + y * 13 + tick)
            if (reach > 8) s.put(x, y, glyph("+"), 2, 3)
            else if (v >= 0.1 || noise < 0.14) s.put(x, y, glyph(NOISE[Math.floor(noise * 997) % NOISE.length]), v >= 0.1 ? 2 : 3, v >= 0.1 ? 3 : 1)
            continue
          }
          if (v < 0.1) continue
          const tone = r >= gr && r >= b ? 1 : gr >= b ? 2 : 3
          s.put(x, y, glyph(RAMP[Math.min(RAMP.length - 1, 1 + Math.floor(v * (RAMP.length - 1)))]), slip ? (tone % 3) + 1 : tone, Math.min(3, 1 + Math.floor(v * 3)))
        }
      }
      s.flush()
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      wall?.removeEventListener("pointermove", move)
      wall?.removeEventListener("pointerdown", move)
      wall?.removeEventListener("pointerleave", leave)
      wall?.removeEventListener("pointercancel", leave)
      wall?.removeEventListener("click", hack)
      el.replaceChildren()
    }
  }, [scene, deck, taps, still])

  return <div ref={host} className={`sx-ascii ${className}`} aria-hidden="true" />
}
