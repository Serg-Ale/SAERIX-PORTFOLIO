// PROTOTYPE — throwaway. Tunnel of cases: real screenshots as frames you fly through; cursor leans the camera.

"use client"

import { useRef } from "react"
import type { Palette } from "../palettes"
import { clamp, useStickyProgress } from "./scroll"

export type CaseItem = { n: string; t: string; d: string; img: string; focus?: string; video?: string; url: string; status: string; resp: string[]; res: string[]; stat: { n: string; l: string }; chips: string[] }
const GAP = 520
const PERSPECTIVE = 900

export function TunnelSection({ pal, cases, id, outro }: { pal: Palette; cases: CaseItem[]; id?: string; outro: string }) {
  const FRAMES = cases.length * 4 + 3
  const caseAt = (i: number) => (i % 4 === 0 && i >= 4 && i / 4 <= cases.length ? cases[i / 4 - 1] : undefined)
  const rig = useRef<HTMLDivElement>(null)
  const frames = useRef<(HTMLDivElement | null)[]>([])
  const hud = useRef<HTMLDivElement>(null)
  const mouse = useRef({ x: 0, y: 0, cx: 0, cy: 0 })

  const ref = useStickyProgress<HTMLElement>((p, inView) => {
    if (!inView) return
    const m = mouse.current
    m.cx += (m.x - m.cx) * 0.06
    m.cy += (m.y - m.cy) * 0.06
    const total = (FRAMES - 1) * GAP
    const cam = p * total
    if (rig.current) rig.current.style.transform = `rotateX(${m.cy * -5}deg) rotateY(${m.cx * 7}deg) translateZ(${cam}px) rotateZ(${p * 12}deg)`
    let nearest = 0
    frames.current.forEach((el, i) => {
      if (!el) return
      const z = -i * GAP + cam
      const last = i === FRAMES - 1
      el.style.opacity = String(clamp((z + GAP * 7) / (GAP * 2.5)) * (last ? 1 : clamp((PERSPECTIVE * 0.75 - z) / 260)))
      if (caseAt(i) && Math.abs(z) < GAP * 0.6) nearest = i / 4
    })
    if (hud.current) hud.current.textContent = nearest ? `CASE ${String(nearest).padStart(2, "0")} / ${String(cases.length).padStart(2, "0")}` : `ENTRANDO NO TÚNEL`
  })

  return (
    <section
      ref={ref}
      id={id}
      className="relative"
      style={{ height: `${FRAMES * 55}vh`, background: pal.bg }}
      onPointerMove={(e) => {
        mouse.current.x = (e.clientX / innerWidth) * 2 - 1
        mouse.current.y = (e.clientY / innerHeight) * 2 - 1
      }}
    >
      <div className="sticky top-0 h-screen overflow-hidden" style={{ perspective: `${PERSPECTIVE}px` }}>
        <div className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(ellipse at center, ${pal.a2}1c, transparent 62%)` }} />
        <div ref={rig} className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
          {Array.from({ length: FRAMES }, (_, i) => {
            const c = caseAt(i)
            const mix = i / (FRAMES - 1)
            const color = mix < 0.5 ? pal.a1 : pal.a2
            const last = i === FRAMES - 1
            return (
              <div
                key={i}
                ref={(el) => {
                  frames.current[i] = el
                }}
                className="absolute left-1/2 top-1/2 font-mono text-[11px] uppercase tracking-[0.25em]"
                style={{
                  width: "76vw",
                  height: "74vh",
                  marginLeft: "-38vw",
                  marginTop: "-37vh",
                  border: `2px solid ${color}`,
                  color,
                  background: c || last ? `${pal.bg}ee` : "transparent",
                  boxShadow: c ? `0 0 90px ${color}40 inset` : "none",
                  transform: `translateZ(${-i * GAP}px) rotateZ(${c || last ? -mix * 12 : i * 3}deg)`,
                  opacity: 0,
                }}
              >
                <span className="absolute left-5 top-4 opacity-70">{String(i).padStart(2, "0")}</span>
                {c && (
                  <a href={c.url} target="_blank" rel="noreferrer" className="flex h-full w-full flex-col gap-5 p-8 pt-12 normal-case tracking-normal md:flex-row md:items-center md:gap-10 md:p-12">
                    <img src={c.img} alt="" className="min-h-0 w-full rounded-sm object-cover object-top md:w-[52%]" style={{ border: `1px solid ${color}`, maxHeight: "62%" }} />
                    <span className="flex flex-col gap-3">
                      <span className="font-mono text-xs uppercase tracking-[0.3em]">case {c.n} · {c.status}</span>
                      <span className="text-[clamp(2.6rem,7vw,6.5rem)] leading-[0.85]" style={{ fontFamily: "var(--font-bebas)", color: pal.fg }}>{c.t}</span>
                      <span className="max-w-md text-lg italic" style={{ fontFamily: "var(--font-literata)", color: pal.mute }}>{c.d}</span>
                      <span className="max-w-md text-sm" style={{ color: pal.fg }}>↳ {c.res[0]}</span>
                      <span className="font-mono text-xs uppercase tracking-[0.25em]" style={{ color: pal.a2 }}>abrir ao vivo ↗</span>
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
        <div className="pointer-events-none absolute bottom-6 left-6 font-mono text-[11px] uppercase tracking-[0.3em]" style={{ color: pal.mute }}>
          <span ref={hud} style={{ color: pal.a1 }}>ENTRANDO NO TÚNEL</span>
        </div>
      </div>
    </section>
  )
}
