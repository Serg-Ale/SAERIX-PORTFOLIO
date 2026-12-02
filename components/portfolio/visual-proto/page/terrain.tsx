// PROTOTYPE 2 — "Sinal": fly over a 3D line-terrain (stacked ridgelines, hidden-line fill). Four chapters:
// ruído -> relevo (cases are peaks with labels anchored in 3D) -> linha reta (clean signal) -> contato.
// Pure canvas 2D with a pinhole projection, no 3D library. Copy in the chapters is draft, to be reviewed.

"use client"

import { useEffect, useRef } from "react"
import type { Palette } from "../palettes"
import { CASES } from "./sections"
import { CasesProof, ContactScope, Counters, Method } from "./terrain-sections"
import { Decisions, SystemSection, OwnProjects, Journey } from "./more-sections"
import { Lenswall } from "./lenswall"
import { HeroSplit } from "./recruiter"
import { clamp, smooth, useStickyProgress } from "./scroll"

const mono = "font-mono text-[11px] uppercase tracking-[0.3em]"
const ROWS = 64
const COLS = 150
const ROW_STEP = 1.15
const X_SPAN = 90
const PEAKS = [
  { x: -11, z: 48, c: CASES[0] },
  { x: 10, z: 72, c: CASES[1] },
  { x: -6, z: 96, c: CASES[2] },
]
const PEAK_H = 7.5
const CAM_KEYS: [number, number][] = [[0, -6], [0.2, 4], [0.3, 20], [0.84, 112], [1, 125]]
const camZAt = (p: number) => {
  for (let i = 1; i < CAM_KEYS.length; i++) {
    if (p <= CAM_KEYS[i][0]) {
      const [p0, z0] = CAM_KEYS[i - 1], [p1, z1] = CAM_KEYS[i]
      return z0 + ((p - p0) / (p1 - p0)) * (z1 - z0)
    }
  }
  return CAM_KEYS[CAM_KEYS.length - 1][1]
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

const noise = (x: number, z: number, t: number) =>
  Math.sin(x * 0.21 + z * 0.13 + t * 0.6) * 0.5 + Math.sin(x * 0.47 - z * 0.31 - t * 0.4) * 0.3 + Math.sin(x * 0.09 + z * 0.51 + t * 0.25) * 0.4 + Math.sin(x * 1.1 + z * 0.9) * 0.08

export function TerrainPage({ pal }: { pal: Palette }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const labels = useRef<(HTMLAnchorElement | null)[]>([])
  const chapters = useRef<(HTMLDivElement | null)[]>([])
  const hud = useRef<HTMLSpanElement>(null)
  const st = useRef({ p: 0, inView: true, mx: 0, my: 0, camX: 0 })

  const ref = useStickyProgress<HTMLElement>((p, inView) => {
    st.current.p = p
    st.current.inView = inView
  })

  useEffect(() => {
    const cv = canvas.current!
    const ctx = cv.getContext("2d")!
    const s = st.current
    let raf = 0, W = 0, H = 0
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    const resize = () => {
      const dpr = Math.min(1.5, devicePixelRatio || 1)
      W = innerWidth
      H = innerHeight
      cv.width = W * dpr
      cv.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const onMove = (e: PointerEvent) => {
      s.mx = (e.clientX / innerWidth) * 2 - 1
      s.my = (e.clientY / innerHeight) * 2 - 1
    }
    resize()
    addEventListener("resize", resize)
    addEventListener("pointermove", onMove)

    const draw = (tms: number) => {
      raf = requestAnimationFrame(draw)
      if (!s.inView) return
      const t = reduce ? 0 : tms / 1000
      const p = s.p
      // chapter curves: noise -> peaks -> the whole field calms from near to far -> one clean sine, seen from above
      const order = smooth(0.8, 0.97, p)
      const ortho = smooth(0.9, 1, p)
      const calm = (d: number) => clamp((order * 115 - d) / 30)
      const noiseAmp = 0.5 + smooth(0.08, 0.2, p) * 2.4 - smooth(0.3, 0.45, p) * 1.2
      const peakAmp = smooth(0.26, 0.38, p)
      const camZ = camZAt(p)
      const camY = 17 - smooth(0.05, 0.3, p) * 7.5
      const next = PEAKS.find((pk) => pk.z > camZ + 2)
      s.camX += (((next ? next.x * 0.55 : 0) * (1 - order) + s.mx * 4) - s.camX) * 0.04
      const camX = s.camX
      const f = H * 1.05
      const horizon = H * (0.36 + smooth(0.3, 0.5, p) * 0.12 + s.my * 0.03)
      const mxWorld = camX + s.mx * 26

      const h = (x: number, z: number) => {
        const d = z - camZ
        const k = 1 - calm(d)
        let y = noise(x, z, t) * noiseAmp * k
        for (const pk of PEAKS) {
          const dx = x - pk.x, dz = z - pk.z
          y += PEAK_H * peakAmp * k * Math.exp(-(dx * dx + dz * dz) / 70)
        }
        const rx = x - mxWorld, rz = z - (camZ + 26)
        const r = Math.hypot(rx, rz)
        y += 1.3 * Math.sin(r * 1.3 - t * 4) * Math.exp(-r * 0.13) * (1 - order)
        y += (1 - k) * 0.55 * Math.sin(x * 0.3 - t * 1.3)
        return y
      }
      const proj = (x: number, y: number, z: number): [number, number, number] => {
        const dz = z - camZ
        const k = f / dz
        const sx = W / 2 + (x - camX) * k, sy = horizon + (camY - y) * k
        const ox = W / 2 + (x - camX) * (W / 60), oy = H * 0.14 + ((z - camZ - 7) / (ROWS * ROW_STEP)) * H * 0.78 - y * H * 0.035
        return [lerp(sx, ox, ortho), lerp(sy, oy, ortho), dz]
      }

      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, W, H)
      ctx.lineJoin = "round"
      const zFar = camZ + 7 + ROWS * ROW_STEP
      for (let r = ROWS - 1; r >= 0; r--) {
        const z = Math.round((camZ + 7 + r * ROW_STEP) / ROW_STEP) * ROW_STEP
        const pts: [number, number, number, number][] = []
        for (let c = 0; c <= COLS; c++) {
          const x = -X_SPAN / 2 + (c / COLS) * X_SPAN + camX
          const y = h(x, z)
          const [sx, sy] = proj(x, y, z)
          pts.push([sx, sy, y, z])
        }
        ctx.beginPath()
        ctx.moveTo(pts[0][0], H + 4)
        for (const q of pts) ctx.lineTo(q[0], q[1])
        ctx.lineTo(pts[COLS][0], H + 4)
        ctx.closePath()
        if (ortho < 0.3) {
          ctx.fillStyle = pal.bg
          ctx.fill()
        }
        const fade = lerp((1 - clamp((z - camZ) / (zFar - camZ)) * 0.78) * smooth(7, 16, z - camZ), 1, ortho)
        ctx.globalAlpha = fade
        ctx.strokeStyle = pal.fg
        ctx.lineWidth = 1 + (1 - clamp((z - camZ) / 30)) * 1.2
        ctx.beginPath()
        pts.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])))
        ctx.stroke()
        // accent on the high parts
        ctx.strokeStyle = pal.a1
        ctx.lineWidth += 0.6
        let run = false
        ctx.beginPath()
        for (const q of pts) {
          if (q[2] > 4.2) {
            run ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])
            run = true
          } else run = false
        }
        ctx.stroke()
        ctx.globalAlpha = 1
      }

      // labels anchored to the peaks
      PEAKS.forEach((pk, i) => {
        const el = labels.current[i]
        if (!el) return
        const [sx, sy, dz] = proj(pk.x, PEAK_H * peakAmp + 1.2, pk.z)
        const vis = peakAmp * smooth(2, 10, dz) * (1 - smooth(34, 62, dz)) * (1 - order)
        el.style.opacity = String(vis)
        el.style.pointerEvents = vis > 0.5 ? "auto" : "none"
        el.style.transform = `translate(${sx}px, ${Math.max(90, sy)}px) translate(-50%, -100%) scale(${clamp(26 / dz, 0.5, 1.15)})`
      })
      // chapters
      const ranges: [number, number, number, number][] = [[-1, -0.5, 0.1, 0.16], [0.14, 0.2, 0.3, 0.36], [0.34, 0.4, 0.78, 0.84], [0.88, 0.94, 1.01, 1.02]]
      chapters.current.forEach((el, i) => {
        if (!el) return
        const [a, b, c, d] = ranges[i]
        const o = smooth(a, b, p) * (1 - smooth(c, d, p))
        el.style.opacity = String(o)
        el.style.transform = `translateY(${(1 - o) * 24}px)`
      })
      if (hud.current) hud.current.textContent = p < 0.14 ? "I · SINAL" : p < 0.34 ? "II · RUÍDO" : p < 0.86 ? `III · RELEVO · PICO ${Math.min(3, PEAKS.filter((pk) => pk.z < camZ + 34).length)}/3` : "IV · DISPONÍVEL"
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener("resize", resize)
      removeEventListener("pointermove", onMove)
    }
  }, [pal])

  const big = "text-[clamp(3.2rem,9vw,9rem)] leading-[0.84]"
  return (
    <main style={{ background: pal.bg, color: pal.fg }}>
      <section ref={ref} id="hero" className="relative" style={{ height: "560vh" }}>
        <div className="sticky top-0 h-screen overflow-hidden">
          <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden />
          <span ref={hud} className={`${mono} pointer-events-none absolute bottom-6 right-6 px-2 py-1 md:right-10`} style={{ color: pal.a1, background: pal.bg }}>I · SINAL</span>

          <div ref={(el) => { chapters.current[0] = el }} className="pointer-events-none absolute inset-0">
            <HeroSplit pal={pal} />
          </div>
          <div ref={(el) => { chapters.current[1] = el }} className="pointer-events-none absolute bottom-[12vh] left-6 opacity-0 md:left-16"><div className="p-6 md:p-8" style={{ background: pal.bg, border: `1.5px solid ${pal.fg}`, boxShadow: `8px 8px 0 ${pal.a1}` }}>
            <p className={mono} style={{ color: pal.a1 }}>como eu trabalho</p>
            <h2 className={`${big} mt-3`} style={{ fontFamily: "var(--font-bebas)" }}>DO PEDIDO VAGO<br />AO PRODUTO NO AR.</h2>
            <p className="mt-5 max-w-lg text-xl italic" style={{ fontFamily: "var(--font-literata)", color: pal.mute }}>Modelagem, API, front end, testes, cobrança e entrega. Ponta a ponta.</p>
          </div></div>
          <div ref={(el) => { chapters.current[2] = el }} className="pointer-events-none absolute left-6 top-[16vh] max-w-xs opacity-0 md:left-16"><div className="p-5" style={{ background: pal.bg, border: `1.5px solid ${pal.fg}`, boxShadow: `6px 6px 0 ${pal.a1}` }}>
            <p className={mono} style={{ color: pal.a1 }}>cases</p>
            <h2 className="mt-3 text-5xl leading-[0.9]" style={{ fontFamily: "var(--font-bebas)" }}>TRÊS PRODUTOS<br />REAIS.</h2>
            <p className={`${mono} mt-4`} style={{ color: pal.fg }}>clique no rótulo para abrir ao vivo</p>
          </div></div>
          <div ref={(el) => { chapters.current[3] = el }} className="pointer-events-none absolute bottom-[10vh] left-6 opacity-0 md:left-16"><div className="p-6 md:p-8" style={{ background: pal.bg, border: `1.5px solid ${pal.fg}`, boxShadow: `8px 8px 0 ${pal.a1}` }}>
            <p className={mono} style={{ color: pal.a1 }}>disponível</p>
            <h2 className={`${big} mt-3`} style={{ fontFamily: "var(--font-bebas)" }}>VAGAS DE<br />FULL STACK PLENO.</h2>
            <p className="mt-5 max-w-md text-xl italic" style={{ fontFamily: "var(--font-literata)", color: pal.mute }}>Remoto no Brasil ou Londrina, CLT. Abaixo, os números e os cases em detalhe. ↓</p>
          </div></div>

          {PEAKS.map((pk, i) => (
            <a
              key={pk.c.n}
              ref={(el) => { labels.current[i] = el }}
              href={pk.c.url}
              target="_blank"
              rel="noreferrer"
              className="absolute left-0 top-0 whitespace-nowrap px-3 py-2 opacity-0"
              style={{ background: pal.bg, border: `1.5px solid ${pal.fg}`, boxShadow: `4px 4px 0 ${pal.a1}`, color: pal.fg }}
            >
              <span className={mono} style={{ color: pal.a1 }}>{pk.c.n} · {pk.c.status}</span>
              <span className="block text-3xl leading-none" style={{ fontFamily: "var(--font-bebas)" }}>{pk.c.t} ↗</span>
            </a>
          ))}
        </div>
      </section>
      <Counters pal={pal} id="proof" />
      <CasesProof pal={pal} id="cases" />
      <Decisions pal={pal} id="decisions" />
      <Method pal={pal} id="method" />
      <SystemSection pal={pal} id="system" />
      <Lenswall pal={pal} id="lenswall" />
      <OwnProjects pal={pal} id="projects" />
      <Journey pal={pal} id="path" />
      <ContactScope pal={pal} id="contact" />
    </main>
  )
}
