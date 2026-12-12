// PROTOTYPE — throwaway. ONE continuous scene: a dithered black hole (lensed disk, photon ring, halo, nebula) that you fall
// into. As you scroll the shadow grows until it fills the screen and becomes the wall of a wormhole; the case frames
// then emerge from its centre and fly past. No section boundary: the next content comes from inside the hole.

"use client"

import { useEffect, useRef, useState } from "react"
import { rgb, type Palette } from "../palettes"
import { clamp, smooth, useStickyProgress } from "./scroll"
import type { CaseItem } from "./tunnel-section"
import { isStill, watchStill } from "@/lib/motion"

// rows of the dithered canvas; a phone gets fewer (the pixels stay about the same size on its smaller screen) so the
// per-pixel scene keeps its frame rate. The easter-egg dive draws on the same grid so its last frame is this one's first.
export const sceneRows = () => (innerWidth < 768 ? 132 : 170)
// where the hole sits on the first frame, as a share of the height above the centre (0 on a wide screen)
export const holeLift = () => (innerWidth > innerHeight * 1.1 ? 0 : -0.2)
const GAP = 520
const PERSPECTIVE = 900
const START = 4 // frames of empty tunnel before the first one, so it emerges from far away
const HOLE_VH = 420
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)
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
// Math.hypot is several times slower than the square root it stands for, and these run per pixel per frame
const len2 = (x: number, y: number) => Math.sqrt(x * x + y * y)
const mix3 = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

export function WormholeScene({ pal, cases, id, children, outro, unit = "case" }: { pal: Palette; cases: CaseItem[]; id?: string; children: React.ReactNode; outro: string; unit?: string }) {
  const FRAMES = cases.length * 4 + 3
  const TUNNEL_VH = (FRAMES + START) * 50
  const TOTAL_VH = HOLE_VH + TUNNEL_VH
  const A = HOLE_VH / (TOTAL_VH - 100) // share of progress spent in the hole
  const caseAt = (i: number) => (i % 4 === 0 && i >= 4 && i / 4 <= cases.length ? cases[i / 4 - 1] : undefined)

  const canvas = useRef<HTMLCanvasElement>(null)
  const overlay = useRef<HTMLDivElement>(null)
  const rig = useRef<HTMLDivElement>(null)
  const frames = useRef<(HTMLDivElement | null)[]>([])
  const hud = useRef<HTMLDivElement>(null)
  const st = useRef({ p: 0, inView: true, mx: 0, my: 0, cmx: 0, cmy: 0 })
  const [near, setNear] = useState(false)
  const wasIn = useRef(false)
  const lastKey = useRef("")

  const ref = useStickyProgress<HTMLElement>((p, inView) => {
    const s = st.current
    s.p = p
    s.inView = inView
    if (inView !== wasIn.current) {
      wasIn.current = inView
      setNear(true)
      ref.current?.querySelectorAll("video").forEach((v) => { if (inView) v.play().catch(() => {}); else v.pause() })
    }
    if (!inView) return
    // the hook calls back every frame; the rig, the frames and the HUD only need writing when something moved
    const key = `${p.toFixed(5)}|${s.cmx.toFixed(3)}|${s.cmy.toFixed(3)}`
    if (key === lastKey.current) return
    lastKey.current = key
    const pH = clamp(p / A)
    const pT = clamp((p - A) / (1 - A))
    const fp = smooth(0.8, 1, pH)
    const cam = pT * (FRAMES - 1 + START) * GAP
    if (rig.current) rig.current.style.transform = `rotateX(${s.cmy * -5}deg) rotateY(${s.cmx * 7}deg) translateZ(${cam - START * GAP}px) rotateZ(${pT * 12}deg)`
    let nearest = 0
    frames.current.forEach((el, i) => {
      if (!el) return
      const z = -i * GAP + cam - START * GAP
      const last = i === FRAMES - 1
      el.style.opacity = String(fp * clamp((z + GAP * 7) / (GAP * 2.5)) * (last ? 1 : clamp((PERSPECTIVE * 0.75 - z) / 260)))
      if (caseAt(i) && Math.abs(z) < GAP * 0.6) nearest = i / 4
    })
    if (hud.current) {
      hud.current.textContent = pH < 0.45 ? "SUPERFÍCIE" : pH < 0.98 ? "CRUZANDO O HORIZONTE DE EVENTOS" : nearest ? `${unit.toUpperCase()} ${String(nearest).padStart(2, "0")} / ${String(cases.length).padStart(2, "0")}` : "DENTRO DO TÚNEL"
    }
    if (overlay.current) {
      overlay.current.style.opacity = String(1 - smooth(0.04, 0.3, pH))
      overlay.current.style.transform = `translateY(${-pH * 14}vh)`
    }
  })

  useEffect(() => {
    const cv = canvas.current!
    const ctx = cv.getContext("2d")!
    const H = sceneRows()
    const W = Math.max(80, Math.round((H * innerWidth) / innerHeight))
    cv.width = W
    cv.height = H
    const img = ctx.createImageData(W, H)
    const cFg = rgb(pal.fg), cBg = rgb(pal.bg), cA1 = rgb(pal.a1), cA2 = rgb(pal.a2)
    const cDim = mix3(cBg, cA1, 0.2), cStar = mix3(cBg, cFg, 0.6)
    const wide = innerWidth > innerHeight * 1.1
    const neb = new Float32Array(W * H).fill(NaN)
    let nebCx = NaN, nebCy = NaN
    const cx0 = wide ? 0.2 : 0
    // on a tall screen the hole sits above the title instead of on it; falling, it comes back to the centre
    const cy0 = holeLift()
    const s = st.current
    let still = isStill()
    const offMotion = watchStill((v) => { still = v })
    let raf = 0, lastP = -1, lastDraw = 0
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
    // accretion-disk brightness at normalised radius dr (1 = hole radius), polar angle a
    const disk = (dr: number, a: number, t: number) => {
      if (dr < 1.5 || dr > 4.6) return 0
      const f = (dr - 1.5) / 3.1
      const swirl = 0.5 + 0.5 * Math.sin(a * 2 - dr * 4.2 + t * 1.9)
      const turb = vnoise(a * 3.2 + t * 0.25, dr * 5)
      const lanes = 0.85 + 0.15 * Math.sin(dr * 26 - t * 3)
      const dop = Math.pow(0.55 + 0.45 * Math.cos(a - 0.5), 1.4) * 1.25
      return Math.pow(1 - f, 1.15) * (0.5 + 0.3 * swirl + 0.3 * turb) * lanes * dop * 1.45
    }

    const draw = (tms: number) => {
      raf = requestAnimationFrame(draw)
      if (!s.inView) return
      // still: the swirl keeps going at 30 fps; scrolling or falling: every frame
      const moving = Math.abs(s.p - lastP) > 0.00005 || Math.abs(s.mx - s.cmx) > 0.002 || Math.abs(s.my - s.cmy) > 0.002
      if (!moving && (still || tms - lastDraw < 32)) return
      lastP = s.p
      lastDraw = tms
      const t = tms / 1000
      s.cmx += (s.mx - s.cmx) * 0.06
      s.cmy += (s.my - s.cmy) * 0.06
      const pH = clamp(s.p / A)
      const f = smooth(0.42, 1, pH) // fall progress
      const wm = smooth(0.15, 0.62, f) // how much of the other side shows inside the shadow
      const rh = (wide ? 0.105 : 0.088) * (1 + pH * 0.3) + Math.pow(f, 2.3) * 3.3
      const cx = cx0 * (1 - smooth(0.1, 0.75, f))
      const cy = cy0 * (1 - smooth(0.1, 0.75, f))
      const roll = s.cmx * 0.35 + pH * 0.5 + f * 1.6
      const cr = Math.cos(roll), sr = Math.sin(roll)
      const tiltF = 0.16 + (0.5 - s.cmy * 0.5) * 0.22 * (1 - pH * 0.6)
      const wallR = Math.min(rh, 0.8)
      if (nebCx !== cx || nebCy !== cy) { neb.fill(NaN); nebCx = cx; nebCy = cy }
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4
          const X = (x - W / 2) / H - cx
          const Y = (y - H / 2) / H - cy
          const rr = len2(X, Y)
          const th = BAYER[(y & 3) * 4 + (x & 3)]
          const xr = X * cr + Y * sr
          const yrr = -X * sr + Y * cr
          const yr = yrr / tiltF
          const dd = len2(xr, yr)
          // primary disk (tilted ellipse, passes in front of the hole); the angle only where the disk can be
          const ddr = dd / rh
          let b = ddr >= 1.5 && ddr <= 4.6 ? disk(ddr, Math.atan2(yr, xr), t) : 0
          let col = b > 0.72 ? cFg : b > 0.42 ? cA2 : cA1
          const front = yr > 0 && b > 0
          // lensed secondary image of the far side of the disk: a halo that wraps over and under the shadow
          const q = rr / rh
          if (q > 1.0 && q < 2.3) {
            const dr = 1.6 + (q - 1) * 2.3
            const ang = Math.atan2(Y, X) + roll
            const wgt = (0.35 + 0.65 * Math.pow(Math.abs(yrr) / (rr + 1e-5), 1.1)) * (1 - (q - 1) / 1.3)
            const lb = disk(dr, ang, t) * wgt * 1.05
            if (lb > b) { b = lb; col = lb > 0.72 ? cFg : lb > 0.42 ? cA2 : cA1 }
          }
          // crisp photon ring at the shadow edge + soft glow
          const dq = (q - 1.07) / 0.035
          const pr = dq > -4 && dq < 4 ? Math.exp(-dq * dq) : 0
          if (pr * 1.1 > b) { b = pr * 1.1; col = pr > 0.45 ? cFg : cA2 }
          if (q > 1 && q < 4.2) {
            const gl = 0.3 * Math.exp(-(q - 1) / 0.9)
            if (gl > b) { b = gl; col = cA1 }
          }
          if (q < 1.04 && !front) {
            // inside the shadow: black at the surface, the wormhole wall once we are falling
            let tb = 0
            let tc = cA1
            if (wm > 0) {
              const qq = rr / wallR
              const depth = 1 / (qq + 0.12)
              const rings = 0.5 + 0.5 * Math.sin(depth * 5 - t * 2.6 + Math.atan2(Y, X) * 2)
              const glow = Math.exp(-qq * qq * 90)
              tb = wm * (rings * Math.pow(Math.min(1, qq), 1.1) * 0.42 + glow * 1.2)
              tc = glow > 0.4 ? cFg : rings > 0.6 ? cA2 : cA1
            }
            set(i, tb > th ? tc : cBg)
            continue
          }
          if (b > th) {
            set(i, col)
            continue
          }
          // background: lensed stars that streak outward while falling, plus a faint nebula
          const k = (H * 0.014) / (rr * rr + 0.03) + f * 6
          const sx = Math.round(x - X * k), sy = Math.round(y - Y * k)
          const hv = hash(sx, sy)
          if (hv > 0.9962 && Math.sin(t * 2 + hv * 400) > -0.6) { set(i, hv > 0.9985 ? cFg : cStar); continue }
          // the nebula only moves with the hole's centre: kept per pixel and worked out again only when that moves
          const ni = y * W + x
          let nv = neb[ni]
          if (nv !== nv) nv = neb[ni] = vnoise(X * 3.4 + 7, Y * 3.4) * vnoise(X * 1.7 - 3, Y * 1.9 + 2) * 0.55
          set(i, nv > th + 0.18 ? cDim : cBg)
        }
      }
      ctx.putImageData(img, 0, 0)
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      offMotion()
      removeEventListener("pointermove", onMove)
    }
  }, [pal, A])

  return (
    <section
      ref={ref}
      id={id}
      className="relative"
      style={{ height: `${TOTAL_VH}vh`, background: pal.bg }}
      onPointerMove={(e) => {
        st.current.mx = (e.clientX / innerWidth) * 2 - 1
        st.current.my = (e.clientY / innerHeight) * 2 - 1
      }}
    >
      <div id="cases" className="pointer-events-none absolute inset-x-0" style={{ top: `${HOLE_VH}vh`, height: `${TUNNEL_VH}vh` }} />
      <div className="sticky top-0 h-screen overflow-hidden">
        <canvas ref={canvas} className="absolute inset-0 h-full w-full" style={{ imageRendering: "pixelated" }} aria-hidden />
        <div className="pointer-events-none absolute inset-0 hidden md:block" style={{ background: `linear-gradient(90deg, ${pal.bg} 0%, ${pal.bg}d9 30%, transparent 55%)` }} />
        <div className="absolute inset-0" style={{ perspective: `${PERSPECTIVE}px`, pointerEvents: "none" }}>
          <div ref={rig} className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
            {Array.from({ length: FRAMES }, (_, i) => {
              const c = caseAt(i)
              const mix = i / (FRAMES - 1)
              const color = mix < 0.5 ? pal.a1 : pal.a2
              const last = i === FRAMES - 1
              return (
                <div
                  key={i}
                  ref={(el) => { frames.current[i] = el }}
                  className="absolute left-1/2 top-1/2 font-mono text-[11px] uppercase tracking-[0.25em]"
                  style={{
                    width: "76vw", height: "74vh", marginLeft: "-38vw", marginTop: "-37vh",
                    border: `2px solid ${color}`, color,
                    background: c || last ? `${pal.bg}ee` : "transparent",
                    boxShadow: c ? `0 0 90px ${color}40 inset` : "none",
                    transform: `translateZ(${-i * GAP}px) rotateZ(${c || last ? -mix * 12 : i * 3}deg)`,
                    opacity: 0, pointerEvents: c ? "auto" : "none",
                  }}
                >
                  <span className="absolute left-5 top-4 opacity-70">{String(i).padStart(2, "0")}</span>
                  {c && (
                    <a href={c.url} {...(c.url.startsWith("#") ? {} : { target: "_blank", rel: "noreferrer" })} className="flex h-full w-full flex-col gap-5 p-8 pt-12 normal-case tracking-normal md:flex-row md:items-center md:gap-10 md:p-12">
                      {c.video ? (
                        <video src={near ? c.video : undefined} poster={c.img} autoPlay muted loop playsInline preload="none" className="min-h-0 w-full rounded-sm object-cover object-top md:w-[52%]" style={{ border: `1px solid ${color}`, maxHeight: "62%" }} />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={c.img} alt="" className="min-h-0 w-full rounded-sm object-cover object-top md:w-[52%]" style={{ border: `1px solid ${color}`, maxHeight: "62%" }} />
                      )}
                      <span className="flex flex-col gap-3">
                        <span className="font-mono text-xs uppercase tracking-[0.3em]">{unit} {c.n} · {c.status}</span>
                        <span className="text-[clamp(2.6rem,7vw,6.5rem)] leading-[0.85]" style={{ fontFamily: "var(--font-bebas)", color: pal.fg }}>{c.t}</span>
                        <span className="max-w-md text-lg italic" style={{ fontFamily: "var(--font-literata)", color: pal.mute }}>{c.d}</span>
                        <span className="flex items-baseline gap-3"><span className="text-5xl leading-none" style={{ fontFamily: "var(--font-bebas)", color }}>{c.stat.n}</span><span className="max-w-[16rem] text-sm leading-tight" style={{ color: pal.fg }}>{c.stat.l}</span></span>
                        <span className="font-mono text-xs uppercase tracking-[0.25em]" style={{ color: pal.a2 }}>{c.url.startsWith("#") ? "ver mais abaixo ↓" : c.url.includes("github") ? "ver no GitHub ↗" : "abrir ao vivo ↗"}</span>
                      </span>
                    </a>
                  )}
                  {last && (
                    <div className="flex h-full items-center justify-center text-center">
                      <span className="text-[clamp(2.4rem,6vw,5.5rem)] leading-[0.9] normal-case tracking-normal" style={{ fontFamily: "var(--font-bebas)", color: pal.fg }}>{outro}</span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
        <div ref={overlay} className="absolute inset-0 flex items-end p-6 pb-24 md:items-center md:p-16">{children}</div>
        <div className="pointer-events-none absolute bottom-6 left-6 font-mono text-[11px] uppercase tracking-[0.3em]" style={{ color: pal.mute }}>
          <span ref={hud} style={{ color: pal.a1 }}>SUPERFÍCIE</span>
        </div>
      </div>
    </section>
  )
}
