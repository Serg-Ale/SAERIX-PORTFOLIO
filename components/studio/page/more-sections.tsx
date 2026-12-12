// PROTOTYPE — throwaway. Scannable, not readable: every section is one hook (a short headline), a few visual beats and
// details only on demand. Everything animates when it enters the viewport (reveal, count-up, shuffle, the race simulation).
// Facts only from the owner's résumés, README and verified notes. No coverage numbers, no commit counts, no "lead".

"use client"

import { useEffect, useRef, useState } from "react"
import { STACK_GROUPS } from "./stack"
import type { Palette } from "../palettes"
import { Reveal, useOnView } from "./reveal"
import { ShuffleText } from "./shuffle"
import { useStill } from "@/lib/use-still"

const mono = "font-mono text-[11px] uppercase tracking-[0.3em]"
const bebas = { fontFamily: "var(--font-bebas)" } as const
const serif = { fontFamily: "var(--font-literata)" } as const

function Head({ pal, kicker, text }: { pal: Palette; kicker: string; text: string }) {
  return (
    <>
      <div className="absolute inset-x-0 top-0 h-px" style={{ background: pal.fg }} />
      <Reveal><p className={mono} style={{ color: pal.a1 }}>{kicker}</p></Reveal>
      <h2 className="mt-4 text-[clamp(3rem,8vw,7.5rem)] leading-[0.84]" style={bebas}><ShuffleText text={text} onView accent={pal.a1} radius={100} /></h2>
    </>
  )
}

// ---------- the race that must not oversell: fires by itself when it scrolls into view ----------
const BUYERS = 200, STOCK = 50
export function RaceSim({ pal, en = false }: { pal: Palette; en?: boolean }) {
  const [ref, seen] = useOnView<HTMLDivElement>(0.5)
  const [n, setN] = useState(0)
  const [run, setRun] = useState(false)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)
  const fire = () => {
    if (timer.current) clearInterval(timer.current)
    setN(0)
    setRun(true)
    timer.current = setInterval(() => {
      setN((v) => {
        if (v >= BUYERS) { clearInterval(timer.current!); setRun(false); return v }
        return Math.min(BUYERS, v + 3)
      })
    }, 28)
  }
  useEffect(() => { if (seen) fire() }, [seen]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { if (timer.current) clearInterval(timer.current) }, [])
  const ok = Math.min(n, STOCK), no = Math.max(0, n - STOCK)
  const cell = (i: number) => (i < ok ? pal.a1 : i < n ? pal.fg : `${pal.fg}22`)
  return (
    <div ref={ref} className="flex h-full flex-col justify-between p-5 md:p-6" style={{ border: `1.5px solid ${pal.fg}`, boxShadow: `8px 8px 0 ${pal.a1}`, background: pal.bg }}>
      <div className="flex items-center justify-between gap-3">
        <p className={mono} style={{ color: pal.a1 }}>{en ? "stockrush · 200 buyers · 50 units · local test" : "stockrush · 200 compradores · 50 unidades · teste local"}</p>
        <button onClick={fire} disabled={run} data-cursor={en ? "run" : "rodar"} className={`${mono} s-link disabled:opacity-40`} style={{ color: pal.fg }}>{en ? "↻ again" : "↻ de novo"}</button>
      </div>
      <div className="mt-4 grid grid-cols-[repeat(40,minmax(0,1fr))] gap-[3px]" aria-hidden>
        {Array.from({ length: BUYERS }, (_, i) => <i key={i} className="block aspect-square" style={{ background: cell(i) }} />)}
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3 text-center">
        {[[ok, en ? "accepted" : "aceitos", pal.a1], [no, en ? "refused (409)" : "recusados (409)", pal.fg], [Math.max(0, ok - STOCK), en ? "oversold" : "a mais", pal.a2]].map(([v, l, c]) => (
          <div key={l as string}>
            <div className="text-6xl leading-none" style={{ ...bebas, color: c as string }}>{v as number}</div>
            <p className={`${mono} mt-1`} style={{ color: pal.mute }}>{l as string}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function Tile({ pal, k, v, big, delay }: { pal: Palette; k: string; v: string; big?: boolean; delay: number }) {
  return (
    <Reveal delay={delay} className="h-full">
      <div className={`group flex h-full flex-col p-6 transition-transform duration-300 hover:-translate-y-1 ${big ? "justify-end" : ""}`} style={{ border: `1px solid ${pal.fg}66`, background: `${pal.fg}06` }}>
        <h3 className={`${big ? "text-5xl" : "text-4xl"} leading-[0.9]`} style={bebas}>{k}</h3>
        <p className={`${mono} mt-4 leading-relaxed`} style={{ color: pal.mute }}>{v}</p>
      </div>
    </Reveal>
  )
}

export function Decisions({ pal, id }: { pal: Palette; id?: string }) {
  return (
    <section id={id} className="relative px-6 py-28 md:px-16" style={{ background: pal.bg, color: pal.fg }}>
      <Head pal={pal} kicker="decisões de engenharia" text={"PRODUTO É O QUE\nNÃO QUEBRA."} />
      <div className="mt-14 grid gap-4 lg:grid-cols-3">
        <Reveal className="mb-3 lg:col-span-2"><RaceSim pal={pal} /></Reveal>
        <Tile pal={pal} k="O TENANT VEM DO CANAL." v="Isolamento por barbearia · Corta-aí" delay={120} big />
        <Tile pal={pal} k="PIX QUE NÃO COBRA DUAS VEZES." v="Webhooks idempotentes · Corta-aí" delay={0} />
        <Tile pal={pal} k="DO CADASTRO À PORTA ABRINDO." v="Leitores faciais + Kubernetes · Atrium" delay={120} />
        <Tile pal={pal} k="IA NO LUGAR CERTO." v="Agente no MVP, fluxo fixo em produção" delay={240} />
      </div>
    </section>
  )
}

// ---------- what runs underneath: iconised chips + a small library of real things I built ----------
// react-icons and lucide ship different React typings here; this is a throwaway prototype
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Ico = any
function AutoVideo({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const still = useStill()
  const [near, setNear] = useState(false)
  // the file is only requested when the tile is within ~1 screen; it plays only while visible
  useEffect(() => {
    const v = ref.current
    if (!v) return
    const reduced = still
    if (reduced) v.pause()
    const far = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); far.disconnect() } }, { rootMargin: "900px 0px" })
    const seen = new IntersectionObserver(([e]) => { if (reduced) return; if (e.isIntersecting) v.play().catch(() => {}); else v.pause() }, { threshold: 0.3 })
    far.observe(v); seen.observe(v)
    return () => { far.disconnect(); seen.disconnect() }
  }, [still])
  return <video ref={ref} src={near ? src : undefined} poster={poster} muted loop playsInline preload="none" className="block w-full transition-transform duration-500 group-hover:scale-[1.03]" />
}

// a "window" around each capture, like a desktop: three dots, a mono label, the capture
function Win({ pal, label, sub, span, delay, children }: { pal: Palette; label: string; sub: string; span: string; delay: number; children: React.ReactNode }) {
  return (
    <Reveal delay={delay} className={span}>
      <figure className="group h-full overflow-hidden" style={{ border: `1.5px solid ${pal.fg}`, boxShadow: `6px 6px 0 ${pal.a1}`, background: pal.bg }}>
        <div className="flex items-center gap-3 px-3 py-2" style={{ borderBottom: `1px solid ${pal.fg}55` }}>
          <span className="flex gap-1.5">{[pal.a1, pal.a2, `${pal.fg}55`].map((c, i) => <i key={i} className="block h-2 w-2 rounded-full" style={{ background: c }} />)}</span>
          <span className={mono} style={{ color: pal.fg }}>{label}</span>
          <span className={`${mono} ml-auto hidden sm:block`} style={{ color: pal.mute }}>{sub}</span>
        </div>
        <div className="overflow-hidden">{children}</div>
      </figure>
    </Reveal>
  )
}

export function SystemSection({ pal, id }: { pal: Palette; id?: string }) {
  let n = 0
  return (
    <section id={id} className="relative px-6 py-28 md:px-16" style={{ background: pal.bg, color: pal.fg }}>
      <Head pal={pal} kicker="o chão onde o código roda" text={"EU ENTENDO O QUE\nRODA EMBAIXO."} />
      <div className="mt-12 grid gap-10 md:grid-cols-3">
        {STACK_GROUPS.map((u) => (
          <div key={u.t}>
            <Reveal><p className={mono} style={{ color: pal.a1 }}>$ {u.t}</p></Reveal>
            <div className="mt-4 flex flex-wrap gap-2">
              {u.items.map(([name, Icon]) => (
                <Reveal key={name} delay={(50 * n++) % 500}>
                  <span className="flex items-center gap-2 px-3 py-2 text-sm font-semibold" style={{ border: `1.5px solid ${pal.fg}`, background: pal.bg, boxShadow: `3px 3px 0 ${pal.a1}` }}>
                    <Icon size={16} style={{ color: pal.a1 }} aria-hidden />{name}
                  </span>
                </Reveal>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

// ---------- the rest of the owner's builds (what the egg tunnel does not already show) ----------
export function BuildsGallery({ pal, id }: { pal: Palette; id?: string }) {
  return (
    <section id={id} className="relative px-6 py-24 md:px-16" style={{ background: pal.bg, color: pal.fg }}>
      <div className="absolute inset-x-0 top-0 h-px" style={{ background: pal.fg }} />
      <Reveal><p className={`${mono} mt-0`} style={{ color: pal.a1 }}>o que eu construí em cima dele</p></Reveal>
      <div className="mt-6 grid grid-cols-2 gap-5 md:grid-cols-6">
        <Win pal={pal} label="Thema" sub="mesmo wallpaper, fundo claro ou escuro" span="col-span-2 md:col-span-3" delay={100}><AutoVideo src="/work/noir-variantes.mp4" poster="/work/noir-variantes-poster.jpg" /></Win>
        <Win pal={pal} label="Noir" sub="213 atalhos por tarefa" span="col-span-2 md:col-span-3" delay={0}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/work/noir-atalhos.jpg" alt="Noir: mapa de 213 atalhos agrupados por tarefa" loading="lazy" className="block w-full transition-transform duration-500 group-hover:scale-[1.03]" />
        </Win>
        <Win pal={pal} label="Anel de reunião" sub="QML · grava e transcreve" span="col-span-2 md:col-span-3" delay={100}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/work/anel-chat.jpg" alt="Anel flutuante de reunião com chat ao vivo sobre o wallpaper" loading="lazy" className="block w-full transition-transform duration-500 group-hover:scale-[1.03]" />
        </Win>
        <Win pal={pal} label="Huginn" sub="reuniões · dados fictícios" span="col-span-2" delay={100}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/work/huginn-det.jpg" alt="Huginn: resumo de uma reunião com decisões e ações" loading="lazy" className="block w-full transition-transform duration-500 group-hover:scale-[1.03]" />
        </Win>
      </div>
    </section>
  )
}

// ---------- own projects: a row each, three words ----------
const OWN: [string, string, string][] = [
  ["gym-stuff", "PWA offline first", "https://gym-stuff-five.vercel.app"],
  ["matrix-rain", "Python · TDD em aberto", "https://github.com/Serg-Ale/matrix-rain"],
  ["djscope", "Qt · análise de áudio", "https://github.com/Serg-Ale/djscope"],
]

export function OwnProjects({ pal, id }: { pal: Palette; id?: string }) {
  return (
    <section id={id} className="relative px-6 py-24 md:px-16" style={{ background: pal.bg, color: pal.fg }}>
      <div className="absolute inset-x-0 top-0 h-px" style={{ background: pal.fg }} />
      <Reveal><p className={mono} style={{ color: pal.a1 }}>por conta própria</p></Reveal>
      <ul className="mt-8">
        {OWN.map(([n, d, href], i) => (
          <Reveal as="li" key={n} delay={i * 100}>
            <a href={href} target="_blank" rel="noreferrer" className="group flex items-baseline justify-between gap-6 py-5" style={{ borderTop: `1px solid ${pal.fg}44` }}>
              <span className="text-5xl leading-none transition-transform duration-300 group-hover:translate-x-3" style={bebas}>{n}</span>
              <span className={`${mono} hidden md:block`} style={{ color: pal.mute }}>{d}</span>
              <span className="text-2xl transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" style={{ color: pal.a1 }}>↗</span>
            </a>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}

// ---------- path: a line that draws itself ----------
const PATH = [
  ["Escola", "Java e Minecraft"],
  ["2022", "1º papel de dev, time de 12"],
  ["2023", "Plantão de sistemas críticos"],
  ["2024", "Aeon: front end e landing"],
  ["2026", "Pleno · sócio na Kaizen"],
]

export function Journey({ pal, id }: { pal: Palette; id?: string }) {
  const [ref, seen] = useOnView<HTMLOListElement>(0.35)
  return (
    <section id={id} className="relative px-6 py-24 md:px-16" style={{ background: pal.bg, color: pal.fg }}>
      <div className="absolute inset-x-0 top-0 h-px" style={{ background: pal.fg }} />
      <Reveal><p className={mono} style={{ color: pal.a1 }}>de onde vem</p></Reveal>
      <Reveal delay={100}><p className="mt-4 max-w-2xl text-2xl italic leading-snug" style={serif}>Fundamentos antes da IA: estrutura de dados no papel, Java no bloco de notas.</p></Reveal>
      <div className="relative mt-14">
        <div aria-hidden className="absolute left-0 right-0 top-0 hidden h-[3px] origin-left transition-transform duration-[1800ms] ease-out md:block" style={{ background: pal.a1, transform: seen ? "scaleX(1)" : "scaleX(0)" }} />
      <ol ref={ref} className="grid gap-8 md:grid-cols-5">
        {PATH.map(([y, t], i) => (
          <li key={y} className="pt-5 transition-all duration-700" style={{ opacity: seen ? 1 : 0, transform: seen ? "none" : "translateY(20px)", transitionDelay: `${i * 300}ms` }}>
            <span className="text-5xl leading-none" style={{ ...bebas, color: i === PATH.length - 1 ? pal.a1 : pal.fg }}>{y}</span>
            <p className={`${mono} mt-3 leading-relaxed`} style={{ color: pal.mute }}>{t}</p>
          </li>
        ))}
      </ol>
      </div>
    </section>
  )
}
