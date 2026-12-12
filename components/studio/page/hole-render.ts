// The black hole as the backstage scene draws it (wormhole.tsx, at the surface), as a function any canvas can call:
// a tilted accretion disk, its far side lensed over and under the shadow, a photon ring and a soft glow, all in flat
// palette colours ordered-dithered with the same 4x4 Bayer matrix. The easter-egg button and its dive use it, so what
// you click, what you fall through and the scene you land in are the same drawing. Background pixels are left
// transparent; the shadow is filled.

import { rgb, type Palette } from "../palettes"

export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)
// integer hash of a lattice point, 0..1. Called per pixel per frame (stars) and four times per noise lookup, so it avoids Math.sin
export const hash = (x: number, y: number) => {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
export const vnoise = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y)
  const xf = x - xi, yf = y - yi
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf)
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}
// Math.hypot is several times slower than the square root it stands for, and these run per pixel per frame
const len2 = (x: number, y: number) => Math.sqrt(x * x + y * y)
// accretion-disk brightness at normalised radius dr (1 = hole radius), polar angle a — the scene's own formula
const disk = (dr: number, a: number, t: number) => {
  if (dr < 1.5 || dr > 4.6) return 0
  const f = (dr - 1.5) / 3.1
  const swirl = 0.5 + 0.5 * Math.sin(a * 2 - dr * 4.2 + t * 1.9)
  const turb = vnoise(a * 3.2 + t * 0.25, dr * 5)
  const lanes = 0.85 + 0.15 * Math.sin(dr * 26 - t * 3)
  const dop = Math.pow(0.55 + 0.45 * Math.cos(a - 0.5), 1.4) * 1.25
  return Math.pow(1 - f, 1.15) * (0.5 + 0.3 * swirl + 0.3 * turb) * lanes * dop * 1.45
}

export type HoleColours = { bg: number[]; fg: number[]; a1: number[]; a2: number[] }
export const holeColours = (p: Palette): HoleColours => ({ bg: rgb(p.bg), fg: rgb(p.fg), a1: rgb(p.a1), a2: rgb(p.a2) })

// img: W x H grid; (cx, cy, rh) in grid pixels; t in seconds (performance.now()/1000, so the swirl is in phase with
// the scene's); gain dims the disk and glow (the button's quieter early stages); tilt as the scene's tiltF; roll turns
// the whole disk about the hole, as the scene's camera does while falling (0 = the surface, where the button sits).
export function paintHole(img: ImageData, cx: number, cy: number, rh: number, t: number, C: HoleColours, gain = 1, tilt = 0.27, roll = 0) {
  const { width: W, height: H, data } = img
  data.fill(0)
  const put = (i: number, c: number[]) => { data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; data[i + 3] = 255 }
  const ringW = 0.62 // the photon ring's width in grid pixels, as in the scene
  const cr = Math.cos(roll), sr = Math.sin(roll)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const X = x + 0.5 - cx, Y = y + 0.5 - cy
      const rr = len2(X, Y)
      const q = rr / rh
      if (q > 4.8) continue
      const i = (y * W + x) * 4
      const th = BAYER[(y & 3) * 4 + (x & 3)]
      const xr = X * cr + Y * sr, yrr = -X * sr + Y * cr
      const yr = yrr / tilt
      const a = Math.atan2(yr, xr)
      let b = disk(len2(xr, yr) / rh, a, t) * gain
      let col = b > 0.72 ? C.fg : b > 0.42 ? C.a2 : C.a1
      const front = yr > 0 && b > 0
      if (q > 1.0 && q < 2.3) {
        const dr = 1.6 + (q - 1) * 2.3
        const wgt = (0.35 + 0.65 * Math.pow(Math.abs(yrr) / (rr + 1e-5), 1.1)) * (1 - (q - 1) / 1.3)
        const lb = disk(dr, Math.atan2(Y, X) + roll, t) * wgt * 1.05 * gain
        if (lb > b) { b = lb; col = lb > 0.72 ? C.fg : lb > 0.42 ? C.a2 : C.a1 }
      }
      const pr = Math.exp(-Math.pow((rr - 1.07 * rh) / ringW, 2))
      if (pr * 1.1 > b) { b = pr * 1.1; col = pr > 0.45 ? C.fg : C.a2 }
      if (q > 1) {
        const gl = 0.3 * Math.exp(-(q - 1) / 0.9) * gain
        if (gl > b) { b = gl; col = C.a1 }
      }
      if (q < 1.04 && !front) { put(i, C.bg); continue }
      if (b > th) put(i, col)
    }
  }
}
