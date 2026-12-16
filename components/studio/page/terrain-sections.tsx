// PROTOTYPE 2 — sections after the terrain flight. They keep the same language (ridgelines, one clean signal):
// counters, cases as 3D-tilt cards over a ridge, a horizontal "method" where the ridge changes character,
// a stack marquee that skews with scroll speed, and a contact oscilloscope that spikes under the cursor.
// Lens: results over tasks (Isabela). Case bullets and method steps come from the published LinkedIn
// experience text (Aula 8 notes); no number here that is not verified.

"use client"

import { useEffect, useRef, useState } from "react"
import type { Palette } from "../palettes"
import { clamp, smooth, useStickyProgress } from "./scroll"
import { CASES } from "./sections"
import { Reveal } from "./reveal"
import { ShuffleText } from "./shuffle"

const mono = "font-mono text-[11px] uppercase tracking-[0.3em]"
const bebas = { fontFamily: "var(--font-bebas)" } as const
const serif = { fontFamily: "var(--font-literata)" } as const

// ---------- small ridge strip: the visual vocabulary reused as decoration ----------
type Mode = "ruido" | "estrutura" | "build" | "sinal"
export function Ridge({ pal, mode, className, seed = 0 }: { pal: Palette; mode: Mode; className?: string; seed?: number }) {
  const cv = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = cv.current!
    const ctx = c.getContext("2d")!
    let raf = 0, vis = true
    const io = new IntersectionObserver(([e]) => (vis = e.isIntersecting))
    io.observe(c)
    const fit = () => {
      const r = c.getBoundingClientRect()
      const dpr = Math.min(2, devicePixelRatio || 1)
      c.width = r.width * dpr
      c.height = r.height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    fit()
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    const R = 22, C = 90
    const draw = (ms: number) => {
      raf = requestAnimationFrame(draw)
      if (!vis) return
      const t = reduce ? 0 : ms / 1000
      const W = c.clientWidth, H = c.clientHeight
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, W, H)
      for (let r = R - 1; r >= 0; r--) {
        const z = r / (R - 1)
        const k = 0.35 + (1 - z) * 0.9
        const base = H * (0.34 + (1 - z) * 0.56)
        const pts: [number, number, number][] = []
        for (let i = 0; i <= C; i++) {
          const u = i / C
          const x = (u - 0.5) * 2
          let y = 0
          if (mode === "ruido") y = (Math.sin(x * 7 + z * 5 + t + seed) * 0.5 + Math.sin(x * 15 - z * 9 - t * 0.7) * 0.35 + Math.sin(x * 3 + z * 2 + seed) * 0.4) * 0.5
          if (mode === "estrutura") y = Math.abs(Math.sin(x * 6 + seed)) * Math.abs(Math.sin(z * 9 + t * 0.3)) * 0.8 - 0.2
          if (mode === "build") y = Math.exp(-((x + 0.45) ** 2) * 14) * 0.9 + Math.exp(-((x - 0.05) ** 2) * 22) * 1.15 + Math.exp(-((x - 0.55) ** 2) * 12) * 0.8
          if (mode === "sinal") y = Math.sin(x * 9 - t * 1.4) * 0.14
          pts.push([W / 2 + x * W * 0.5 * k * 1.15, base - y * H * 0.4 * k, y])
        }
        ctx.beginPath()
        ctx.moveTo(pts[0][0], H + 2)
        pts.forEach((p) => ctx.lineTo(p[0], p[1]))
        ctx.lineTo(pts[C][0], H + 2)
        ctx.closePath()
        ctx.fillStyle = pal.bg
        ctx.fill()
        ctx.globalAlpha = 0.25 + (1 - z) * 0.75
        ctx.strokeStyle = pal.fg
        ctx.lineWidth = 1
        ctx.beginPath()
        pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])))
        ctx.stroke()
        if (mode !== "sinal") {
          ctx.strokeStyle = pal.a1
          ctx.beginPath()
          let on = false
          for (const p of pts) {
            if (p[2] > 0.62) {
              on ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])
              on = true
            } else on = false
          }
          ctx.stroke()
        }
        ctx.globalAlpha = 1
      }
    }
    raf = requestAnimationFrame(draw)
    addEventListener("resize", fit)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      removeEventListener("resize", fit)
    }
  }, [pal, mode, seed])
  return <canvas ref={cv} className={className} aria-hidden />
}

// ---------- counters ----------
export function Count({ to, suffix = "", prefix = "" }: { to: number; suffix?: string; prefix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [v, setV] = useState(0)
  useEffect(() => {
    const el = ref.current!
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const step = (now: number) => {
        const k = clamp((now - t0) / 1400)
        setV(Math.round(to * (1 - Math.pow(1 - k, 3))))
        if (k < 1) requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    })
    io.observe(el)
    return () => io.disconnect()
  }, [to])
  return <span ref={ref}>{prefix}{v}{suffix}</span>
}

export function Counters({ pal, id }: { pal: Palette; id?: string }) {
  return (
    <section id={id} className="relative px-6 pb-24 pt-28 md:px-16" style={{ background: pal.bg, color: pal.fg }}>
      <div className="absolute inset-x-0 top-0 h-px" style={{ background: pal.fg }} />
      <div className="grid gap-y-12 md:grid-cols-4">
        {[
          [<Count key="a" to={4} suffix="+" />, "anos de código em produção"],
          [<Count key="b" to={3} />, "produtos reais nos cases"],
          [<Count key="c" to={3} />, "países no mesmo time, em inglês"],
          [<Count key="d" to={72} suffix="/100" />, "inglês, teste EF SET (C2)"],
        ].map(([n, label], i) => (
          <Reveal key={i} delay={i * 120} className="md:border-l md:pl-6" style={{ borderColor: `${pal.fg}33` }}>
            <div className="text-[clamp(4rem,9vw,8rem)] leading-none" style={{ ...bebas, color: i % 2 ? pal.fg : pal.a1 }}>{n}</div>
            <p className={`${mono} mt-3 max-w-[14rem] leading-relaxed`} style={{ color: pal.mute }}>{label as string}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

// ---------- cases: tilt cards ----------
function TiltCard({ pal, c, i }: { pal: Palette; c: (typeof CASES)[number]; i: number }) {
  const card = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  return (
    <div ref={card} className="group grid items-center gap-10 md:grid-cols-2" style={{ direction: i % 2 ? "rtl" : "ltr" }}
      onPointerMove={(e) => {
        const r = card.current!.getBoundingClientRect()
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
        card.current!.style.setProperty("--ry", `${x * 8}deg`)
        card.current!.style.setProperty("--rx", `${-y * 6}deg`)
      }}
      onPointerLeave={() => { card.current!.style.setProperty("--ry", "0deg"); card.current!.style.setProperty("--rx", "0deg") }}
    >
      <Reveal y={50} style={{ direction: "ltr" }}>
        <a href={c.url} target="_blank" rel="noreferrer" style={{ perspective: "1100px", display: "block" }}>
          <div className="relative overflow-hidden transition-transform duration-200" style={{ transform: "rotateX(var(--rx,0)) rotateY(var(--ry,0))", border: `1.5px solid ${pal.fg}`, boxShadow: `10px 10px 0 ${pal.a1}`, background: pal.bg }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.img} alt={`Captura de tela do ${c.t}`} className="block w-full" />
            <Ridge pal={pal} mode={(["build", "estrutura", "ruido"] as Mode[])[i % 3]} seed={i * 3} className="h-14 w-full" />
          </div>
        </a>
      </Reveal>
      <Reveal delay={150} style={{ direction: "ltr" }}>
        <p className={mono} style={{ color: pal.a1 }}>case {c.n} · {c.status}</p>
        <h3 className="mt-3 text-[clamp(3.4rem,7.5vw,6.5rem)] leading-[0.82]" style={bebas}>
          <ShuffleText text={c.t} onView accent={pal.a1} radius={70} />
        </h3>
        <p className="mt-3 max-w-md text-lg italic leading-snug" style={{ ...serif, color: pal.mute }}>{c.d}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {c.chips.map((k) => <span key={k} className={`${mono} px-3 py-1.5`} style={{ border: `1px solid ${pal.fg}66` }}>{k}</span>)}
        </div>
        <div className="mt-6 flex items-baseline gap-4">
          <span className="text-[clamp(3.4rem,6vw,5.4rem)] leading-none" style={{ ...bebas, color: pal.a1 }}>{c.stat.n}</span>
          <span className="max-w-[14rem] text-sm leading-tight">{c.stat.l}</span>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-5">
          <button onClick={() => setOpen((v) => !v)} aria-expanded={open} className={`${mono} px-4 py-2 font-bold`} style={{ background: pal.fg, color: pal.bg }}>{open ? "Fechar −" : "Ver detalhes +"}</button>
          <a href={c.url} target="_blank" rel="noreferrer" className={`${mono} underline underline-offset-4`}>abrir ao vivo ↗</a>
        </div>
        <div className="grid transition-[grid-template-rows] duration-500" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
          <div className="overflow-hidden">
            <div className="mt-6 grid gap-6 text-sm sm:grid-cols-2" style={{ borderTop: `1px solid ${pal.fg}44`, paddingTop: "1.25rem" }}>
              <div>
                <p className={mono} style={{ color: pal.a2 }}>o que fiz</p>
                <ul className="mt-2 flex flex-col gap-2">{c.resp.map((r) => <li key={r} className="flex gap-2"><span style={{ color: pal.a1 }}>—</span><span>{r}</span></li>)}</ul>
              </div>
              <div>
                <p className={mono} style={{ color: pal.a1 }}>o que mudou</p>
                <ul className="mt-2 flex flex-col gap-2">{c.res.map((r) => <li key={r} className="flex gap-2"><span style={{ color: pal.a1 }}>—</span><span>{r}</span></li>)}</ul>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  )
}

export function CasesProof({ pal, id }: { pal: Palette; id?: string }) {
  return (
    <section id={id} className="px-6 py-24 md:px-16" style={{ background: pal.bg, color: pal.fg }}>
      <p className={mono} style={{ color: pal.a1 }}>três produtos, de perto</p>
      <div className="mt-16 flex flex-col gap-32">
        {CASES.map((c, i) => <TiltCard key={c.n} pal={pal} c={c} i={i} />)}
      </div>
    </section>
  )
}

// ---------- method: pinned horizontal scroll, the ridge changes character per step ----------
const STEPS: { n: string; t: string; d: string; mode: Mode }[] = [
  { n: "01", t: "ENTREVISTAR", d: "A IA me interroga sobre o plano até não sobrar decisão em aberto.", mode: "ruido" },
  { n: "02", t: "ESPECIFICAR", d: "A conversa vira spec, a spec vira tickets com bloqueios.", mode: "estrutura" },
  { n: "03", t: "TESTAR", d: "TDD primeiro no que custa caro quebrar.", mode: "build" },
  { n: "04", t: "REVISAR", d: "Dois revisores de contexto limpo: padrões do repo e spec.", mode: "sinal" },
]
export function Method({ pal, id }: { pal: Palette; id?: string }) {
  const track = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const ref = useStickyProgress<HTMLElement>((p) => {
    if (track.current) track.current.style.transform = `translateX(${-p * (STEPS.length - 1) * 100}vw)`
    if (bar.current) bar.current.style.transform = `scaleX(${p})`
  })
  return (
    <section ref={ref} id={id} className="relative" style={{ height: "460vh", background: pal.bg, color: pal.fg }}>
      <div className="sticky top-0 h-screen overflow-hidden">
        <p className={`${mono} absolute left-6 top-8 md:left-16`} style={{ color: pal.a1 }}>como eu trabalho · IA no ciclo de desenvolvimento, orientada por especificação</p>
        <div ref={track} className="flex h-full" style={{ width: `${STEPS.length * 100}vw` }}>
          {STEPS.map((s) => (
            <div key={s.n} className="flex h-full w-screen flex-col justify-center gap-8 px-6 pt-16 md:px-16">
              <div className="grid items-center gap-10 md:grid-cols-[1.1fr_1fr]">
                <div>
                  <span className={mono} style={{ color: pal.a1 }}>etapa {s.n}</span>
                  <h3 className="mt-3 text-[clamp(4rem,11vw,10rem)] leading-[0.82]" style={bebas}>{s.t}</h3>
                  <p className="mt-6 max-w-md text-xl italic" style={{ ...serif, color: pal.mute }}>{s.d}</p>
                </div>
                <Ridge pal={pal} mode={s.mode} seed={Number(s.n)} className="h-[38vh] w-full md:h-[52vh]" />
              </div>
            </div>
          ))}
        </div>
        <a href="https://github.com/Serg-Ale/matrix-rain/issues/14" target="_blank" rel="noreferrer" className={`${mono} absolute bottom-14 right-6 md:right-16`} style={{ color: pal.fg }}>prova em aberto: spec #14, 15 PRs ↗</a>
        <div className="absolute inset-x-6 bottom-10 h-px md:inset-x-16" style={{ background: `${pal.fg}33` }}>
          <div ref={bar} className="h-[3px] origin-left" style={{ background: pal.a1, marginTop: -1, transform: "scaleX(0)" }} />
        </div>
      </div>
    </section>
  )
}

// ---------- stack marquee ----------
export function StackMarquee({ pal }: { pal: Palette }) {
  const wrap = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let last = scrollY, skew = 0, raf = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      const v = scrollY - last
      last = scrollY
      skew += (clamp(v * 0.25, -9, 9) - skew) * 0.12
      wrap.current?.style.setProperty("--skew", `${skew}deg`)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [])
  const words = ["Java", "Angular", "React", "TypeScript", "Docker", "Next.js", "NestJS", "Spring Boot", "Node.js", "PostgreSQL", "RabbitMQ", "GitHub Actions", "GitLab CI", "Kubernetes", "AWS", "Terraform", "Linux", "Shell", "Tailwind"]
  const row = (rev: boolean) => (
    <div className="flex w-max gap-10 whitespace-nowrap" style={{ animation: `proto-marquee 38s linear infinite ${rev ? "reverse" : ""}` }}>
      {[...words, ...words, ...words, ...words].map((w, i) => (
        <span key={i} className="text-[clamp(3.5rem,9vw,8rem)] leading-none" style={{ ...bebas, color: i % 3 === 0 ? pal.a1 : "transparent", WebkitTextStroke: i % 3 === 0 ? "0" : `1.5px ${pal.fg}` }}>{w}</span>
      ))}
    </div>
  )
  return (
    <section className="overflow-hidden py-20" style={{ background: pal.bg, borderTop: `1px solid ${pal.fg}33`, borderBottom: `1px solid ${pal.fg}33` }}>
      <style>{`@keyframes proto-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}@media (prefers-reduced-motion: reduce){[style*="proto-marquee"]{animation:none!important}}`}</style>
      <div ref={wrap} className="flex flex-col gap-4" style={{ transform: "skewX(var(--skew,0deg))" }}>
        {row(false)}
        {row(true)}
      </div>
    </section>
  )
}

// ---------- contact: oscilloscope that spikes under the cursor ----------
export const LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/serg-alexandre/" },
  { label: "GitHub", href: "https://github.com/Serg-Ale" },
  { label: "E-mail", href: "mailto:sergioalexandre0716@gmail.com" },
]
export function ContactScope({ pal, id }: { pal: Palette; id?: string }) {
  const cv = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = cv.current!
    const ctx = c.getContext("2d")!
    let raf = 0, vis = true, mx = -1, my = 0, spike = 0
    const io = new IntersectionObserver(([e]) => (vis = e.isIntersecting))
    io.observe(c)
    const fit = () => {
      const r = c.getBoundingClientRect()
      const dpr = Math.min(2, devicePixelRatio || 1)
      c.width = r.width * dpr
      c.height = r.height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    fit()
    const move = (e: PointerEvent) => {
      const r = c.getBoundingClientRect()
      mx = e.clientX - r.left
      my = e.clientY - r.top
      spike = Math.min(1, spike + 0.06)
    }
    addEventListener("pointermove", move)
    addEventListener("resize", fit)
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    const draw = (ms: number) => {
      raf = requestAnimationFrame(draw)
      if (!vis) return
      const t = reduce ? 0 : ms / 1000
      const W = c.clientWidth, H = c.clientHeight
      spike *= 0.965
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, W, H)
      for (let l = 0; l < 5; l++) {
        const y0 = H * (0.5 + (l - 2) * 0.09)
        ctx.globalAlpha = l === 2 ? 1 : 0.22
        ctx.strokeStyle = l === 2 ? pal.a1 : pal.fg
        ctx.lineWidth = l === 2 ? 2.5 : 1
        ctx.beginPath()
        for (let x = 0; x <= W; x += 3) {
          let y = Math.sin(x * 0.02 - t * 1.6 + l * 0.35) * 8
          if (mx >= 0) {
            const d = (x - mx) / 70
            y -= Math.exp(-d * d) * (H * 0.28) * spike * Math.sin(x * 0.12 - t * 9) * (l === 2 ? 1 : 0.5)
          }
          x ? ctx.lineTo(x, y0 + y) : ctx.moveTo(x, y0 + y)
        }
        ctx.stroke()
      }
      ctx.globalAlpha = 1
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      removeEventListener("pointermove", move)
      removeEventListener("resize", fit)
    }
  }, [pal])
  return (
    <section id={id} className="relative flex min-h-screen flex-col justify-end overflow-hidden px-6 pb-16 pt-32 md:px-16" style={{ background: pal.bg, color: pal.fg }}>
      <canvas ref={cv} className="absolute inset-0 h-full w-full" aria-hidden />
      <div className="relative">
        <p className={mono} style={{ color: pal.a1 }}>contato · mova o cursor, o sinal reage</p>
        <h2 className="mt-4 text-[clamp(3.6rem,12vw,12rem)] leading-[0.82]" style={bebas}><ShuffleText text={"ABERTO A\nPLENO E SÊNIOR."} onView accent={pal.a1} radius={110} /></h2>
        <p className="mt-5 max-w-md text-xl italic" style={{ ...serif, color: pal.mute }}>Desenvolvedor Full Stack · remoto no Brasil ou Londrina · início imediato.</p>
        <div className="mt-8 flex flex-wrap gap-4">
          {LINKS.map((l) => (
            <a key={l.label} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={`${mono} px-6 py-4 transition-transform hover:-translate-y-1`} style={{ background: pal.a1, color: pal.bg, border: `1.5px solid ${pal.a1}` }}>
              {l.label} ↗
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
