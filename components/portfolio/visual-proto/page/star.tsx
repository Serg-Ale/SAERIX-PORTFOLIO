// PROTOTYPE — throwaway. Reactive dithered black hole: tilted accretion disk, lensed photon ring, warped stars.
// The cursor rolls/tilts the disk and bends the stars. With engulf, scrolling swallows the screen (hole -> bg).

"use client"

import { useEffect, useRef } from "react"
import { rgb, type Palette } from "../palettes"
import { smooth, useStickyProgress } from "./scroll"

const H = 150
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}

type Props = { pal: Palette; height?: string; engulf?: boolean; offsetX?: number; children?: React.ReactNode; id?: string }

export function StarSection({ pal, height = "300vh", engulf = false, offsetX = 0.2, children, id }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const overlay = useRef<HTMLDivElement>(null)
  const state = useRef({ p: 0, inView: true, mx: 0, my: 0, cmx: 0, cmy: 0 })

  const ref = useStickyProgress<HTMLElement>((p, inView) => {
    state.current.p = p
    state.current.inView = inView
  })

  useEffect(() => {
    const cv = canvas.current!
    const ctx = cv.getContext("2d")!
    const W = Math.max(80, Math.round((H * innerWidth) / innerHeight))
    cv.width = W
    cv.height = H
    const img = ctx.createImageData(W, H)
    const cFg = rgb(pal.fg), cBg = rgb(pal.bg), cA1 = rgb(pal.a1), cA2 = rgb(pal.a2)
    const wide = innerWidth > innerHeight * 1.1
    const cx = wide ? offsetX : 0
    const s = state.current
    let raf = 0
    const set = (i: number, c: number[]) => {
      img.data[i] = c[0]
      img.data[i + 1] = c[1]
      img.data[i + 2] = c[2]
      img.data[i + 3] = 255
    }
    const onMove = (e: PointerEvent) => {
      s.mx = (e.clientX / innerWidth) * 2 - 1
      s.my = (e.clientY / innerHeight) * 2 - 1
    }
    addEventListener("pointermove", onMove)

    const draw = (tms: number) => {
      raf = requestAnimationFrame(draw)
      if (!s.inView) return
      const t = tms / 1000
      s.cmx += (s.mx - s.cmx) * 0.06
      s.cmy += (s.my - s.cmy) * 0.06
      const p = s.p
      const rh = (wide ? 0.1 : 0.085) * (1 + p * 0.5) + (engulf ? Math.pow(smooth(0.35, 1, p), 2.2) * 2.4 : 0)
      const roll = s.cmx * 0.35 + p * 0.5
      const cr = Math.cos(roll), sr = Math.sin(roll)
      const tiltF = 0.16 + (0.5 - s.cmy * 0.5) * 0.22 * (1 - p * 0.6)
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4
          const X = (x - W / 2) / H - cx
          const Y = (y - H / 2) / H
          const rr = Math.hypot(X, Y)
          const th = BAYER[(y & 3) * 4 + (x & 3)]
          const xr = X * cr + Y * sr
          const yr = (-X * sr + Y * cr) / tiltF
          const dd = Math.hypot(xr, yr)
          let b = 0
          let col = cA1
          if (dd > rh * 1.5 && dd < rh * 4.4) {
            const f = (dd - rh * 1.5) / (rh * 2.9)
            const ang = Math.atan2(yr, xr)
            const swirl = 0.5 + 0.5 * Math.sin(ang * 2 - (dd / rh) * 4.2 + t * 1.9)
            const dop = 0.7 + 0.3 * Math.cos(ang - 0.5)
            b = Math.pow(1 - f, 1.1) * (0.62 + 0.38 * swirl) * dop * 1.35
            col = b > 0.72 ? cFg : b > 0.42 ? cA2 : cA1
          }
          const front = yr > 0 && b > 0
          if (rr < rh * 1.04 && !front) {
            set(i, cBg)
            continue
          }
          const ring = Math.abs(rr - rh * 1.55)
          if (ring < rh * 0.2) {
            const rb = (1 - ring / (rh * 0.2)) * (Y < 0 ? 1 : 0.6)
            if (rb > b) {
              b = rb
              col = rb > 0.6 ? cFg : cA2
            }
          }
          if (b > th) {
            set(i, col)
            continue
          }
          const k = H * 0.014 / (rr * rr + 0.03)
          const sx = Math.round(x - X * k), sy = Math.round(y - Y * k)
          set(i, hash(sx, sy) > 0.9965 ? [150, 150, 144] : cBg)
        }
      }
      ctx.putImageData(img, 0, 0)
      if (overlay.current) {
        overlay.current.style.opacity = String(1 - smooth(0.05, 0.35, p))
        overlay.current.style.transform = `translateY(${-p * 18}vh)`
      }
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener("pointermove", onMove)
    }
  }, [pal, engulf, offsetX])

  return (
    <section ref={ref} id={id} className="relative" style={{ height, background: pal.bg }}>
      <div className="sticky top-0 h-screen overflow-hidden">
        <canvas ref={canvas} className="absolute inset-0 h-full w-full" style={{ imageRendering: "pixelated" }} aria-hidden />
        <div className="pointer-events-none absolute inset-0 hidden md:block" style={{ background: `linear-gradient(90deg, ${pal.bg} 0%, ${pal.bg}d9 30%, transparent 55%)` }} />
        <div ref={overlay} className="absolute inset-0 flex items-end p-6 pb-24 md:items-center md:p-16">
          {children}
        </div>
      </div>
    </section>
  )
}
