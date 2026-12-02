// PROTOTYPE — throwaway. Closing act: terrain of glyphs resolves into the name, melts, resolves into
// "ABERTO A PLENO", then the contact links appear.

"use client"

import { useEffect, useRef } from "react"
import { rgb, type Palette } from "../palettes"
import { smooth, useStickyProgress } from "./scroll"

const RAMP = " .·:-=+*#%@"
const CELL = 9
const LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/serg-alexandre/" },
  { label: "GitHub", href: "https://github.com/Serg-Ale" },
  { label: "E-mail", href: "mailto:sergioalexandre0716@gmail.com" },
]

export function AsciiClose({ pal, id }: { pal: Palette; id?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const links = useRef<HTMLDivElement>(null)
  const s = useRef({ p: 0, inView: true, mx: -999, my: -999 })
  const ref = useStickyProgress<HTMLElement>((p, inView) => {
    s.current.p = p
    s.current.inView = inView
    if (links.current) {
      const o = smooth(0.8, 0.95, p)
      links.current.style.opacity = String(o)
      links.current.style.pointerEvents = o > 0.6 ? "auto" : "none"
    }
  })

  useEffect(() => {
    const cv = canvas.current!
    const ctx = cv.getContext("2d")!
    const [fr, fg, fb] = rgb(pal.fg), [ar, ag, ab] = rgb(pal.a1), [br, bg, bb] = rgb(pal.a2)
    let cols = 0, rows = 0, maskA = new Float32Array(0), maskB = new Float32Array(0), raf = 0
    const st = s.current

    const sample = (lines: string[], widthFrac: number, yFrac: number) => {
      const off = document.createElement("canvas")
      off.width = cols
      off.height = rows
      const o = off.getContext("2d")!
      o.fillStyle = "#000"
      o.fillRect(0, 0, cols, rows)
      o.fillStyle = "#fff"
      o.textBaseline = "middle"
      let size = rows * 0.4
      o.font = `700 ${size}px "Bebas Neue", Impact, sans-serif`
      const gapOf = () => size * 0.12
      const widthOf = (w: string) => [...w].reduce((a, ch) => a + o.measureText(ch).width + gapOf(), -gapOf())
      size *= Math.min(1.6 / lines.length, (cols * widthFrac) / Math.max(...lines.map(widthOf)))
      o.font = `700 ${size}px "Bebas Neue", Impact, sans-serif`
      lines.forEach((w, li) => {
        let cx = (cols - widthOf(w)) / 2
        const cy = rows * yFrac + (li - (lines.length - 1) / 2) * size * 0.95
        for (const ch of w) {
          o.fillText(ch, cx, cy)
          cx += o.measureText(ch).width + gapOf()
        }
      })
      const d = o.getImageData(0, 0, cols, rows).data
      const m = new Float32Array(cols * rows)
      for (let i = 0; i < m.length; i++) m[i] = d[i * 4] / 255
      return m
    }
    const build = () => {
      const dpr = Math.min(2, devicePixelRatio || 1)
      cv.width = innerWidth * dpr
      cv.height = innerHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Math.ceil(innerWidth / CELL)
      rows = Math.ceil(innerHeight / (CELL * 1.5))
      maskA = sample(["SÉRGIO"], 0.8, 0.42)
      maskB = sample(["ABERTO", "A PLENO"], 0.62, 0.4)
    }
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw)
      if (!st.inView) return
      const p = st.p
      const wa = smooth(0.08, 0.22, p) * (1 - smooth(0.38, 0.52, p))
      const wb = smooth(0.58, 0.74, p)
      const terrain = 1 - Math.max(wa, wb)
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, innerWidth, innerHeight)
      ctx.font = `${CELL}px ui-monospace, "JetBrains Mono", monospace`
      ctx.textBaseline = "top"
      const mx = st.mx / CELL, my = st.my / (CELL * 1.5)
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const n = (Math.sin(x * 0.13 + t * 0.0008 + p * 9) + Math.sin(y * 0.21 - t * 0.0006) + Math.sin((x + y) * 0.07 + t * 0.001)) / 6 + 0.5
          const i = y * cols + x
          let v = (maskA[i] * wa + maskB[i] * wb) * 0.95 + n * (0.1 + terrain * 0.85)
          const dist = Math.hypot(x - mx, (y - my) * 1.5)
          const hot = dist < 9 ? 1 - dist / 9 : 0
          v = Math.min(0.999, Math.max(0, v + hot * 0.7))
          const ch = hot > 0.55 && Math.random() < 0.35 ? "01#<>/"[(Math.random() * 6) | 0] : RAMP[(v * RAMP.length) | 0]
          if (ch === " ") continue
          ctx.fillStyle = hot > 0.3 ? `rgb(${br},${bg},${bb})` : v > 0.8 ? `rgb(${fr},${fg},${fb})` : `rgba(${ar},${ag},${ab},${0.35 + v * 0.65})`
          ctx.fillText(ch, x * CELL, y * CELL * 1.5)
        }
      }
    }
    const onMove = (e: PointerEvent) => {
      st.mx = e.clientX
      st.my = e.clientY
    }
    build()
    raf = requestAnimationFrame(draw)
    addEventListener("pointermove", onMove)
    addEventListener("resize", build)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener("pointermove", onMove)
      removeEventListener("resize", build)
    }
  }, [pal])

  return (
    <section ref={ref} id={id} className="relative" style={{ height: "420vh", background: pal.bg }}>
      <div className="sticky top-0 h-screen overflow-hidden">
        <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden />
        <div ref={links} className="absolute inset-x-0 bottom-16 flex flex-wrap items-center justify-center gap-4 px-6 opacity-0">
          {LINKS.map((l) => (
            <a key={l.label} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="px-6 py-3 font-mono text-sm uppercase tracking-[0.25em] transition-transform hover:-translate-y-1" style={{ background: pal.a1, color: pal.bg }}>
              {l.label} ↗
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
