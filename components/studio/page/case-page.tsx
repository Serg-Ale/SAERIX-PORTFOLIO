// PROTOTYPE — a case page. Its job is to be read by someone who evaluates engineering, so its "wow" is a revelation,
// not a show: the product's screen fills the viewport and the scroll drags a scan line across it, uncovering the
// system behind. Then the case is written like a studio's: a spec sheet (context, role, fronts, stack, status), and
// fixed blocks — the decision, what I did, what was guaranteed, results. Long text is set in a sans, for reading.
// Facts only from CASES / DEPTH / ARCHS. Motion: transform/opacity only; reduced motion = a static half split.

"use client"

import { useEffect, useRef } from "react"
import type { Palette } from "../palettes"
import { casesFor } from "./sections"
import { DEPTH, DEPTH_EN } from "./eye-sections"
import { ArchDiagram, ARCHS } from "./arch"
import { Blueprint } from "./blueprint"
import { HoleTrigger } from "./egg"
import { Reveal } from "./reveal"
import { clamp, smooth, useStickyProgress } from "./scroll"
import { CASE_META, CASE_META_EN, PortalLink, SLUGS, StudioFooter, display, label, sans, useArrived, useBase, useLang } from "./studio"
import { StudioNav } from "./studio-nav"
import { useStill } from "@/lib/use-still"

function Revelation({ pal, i }: { pal: Palette; i: number }) {
  const en = useLang() === "en"
  const c = casesFor(en ? "en" : "pt")[i]
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const line = useRef<HTMLDivElement>(null)
  const hint = useRef<HTMLDivElement>(null)
  const sideS = useRef<HTMLSpanElement>(null)
  const sideY = useRef<HTMLSpanElement>(null)
  const reduce = useRef(false)
  const still = useStill()
  useEffect(() => { reduce.current = still }, [still])
  const ref = useStickyProgress<HTMLElement>((p) => {
    const r = reduce.current ? 0.5 : smooth(0.12, 0.82, p)
    // the system slides in from the right as a window; its content slides back so it stays put (transforms only)
    if (outer.current) outer.current.style.transform = `translateX(${(1 - r) * 100}%)`
    if (inner.current) inner.current.style.transform = `translateX(${(r - 1) * 100}%)`
    if (line.current) line.current.style.transform = `translateX(${(1 - r) * 100}%)`
    if (hint.current) hint.current.style.opacity = String(1 - clamp(p / 0.08))
    if (sideS.current) sideS.current.style.opacity = String(r < 0.97 ? 1 : 0)
    if (sideY.current) sideY.current.style.opacity = String(r > 0.03 ? 1 : 0)
  }, 0.12)
  return (
    <section ref={ref} className="relative" style={{ height: "300vh" }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* surface: the product as people see it */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={c.img} alt={`Tela do ${c.t}`} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: c.focus }} />
        <div aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(to top, ${pal.bg} 4%, ${pal.bg}99 30%, transparent 62%)` }} />
        {/* system: what makes it work */}
        <div ref={outer} className="absolute inset-0 overflow-hidden" style={{ transform: "translateX(100%)" }}>
          <div ref={inner} className="absolute inset-0 flex items-center justify-center" style={{ transform: "translateX(-100%)", background: pal.bg }}>
            <div aria-hidden className="absolute inset-0 opacity-40" style={{ backgroundImage: `radial-gradient(${pal.fg}2e 1px, transparent 1px)`, backgroundSize: "18px 18px" }} />
            <ArchDiagram pal={pal} arch={ARCHS[i]} label={`Arquitetura do ${c.t}`} className="relative -mt-[14vh] w-[min(94vw,64rem)] max-h-[62vh]" />
          </div>
        </div>
        {/* scan line */}
        <div ref={line} className="pointer-events-none absolute inset-0" style={{ transform: "translateX(100%)" }} aria-hidden>
          <div className="absolute inset-y-0 left-0 w-px" style={{ background: pal.a1, boxShadow: `0 0 18px ${pal.a1}` }} />
          <span ref={sideS} className={`${label} absolute right-[calc(100%+0.75rem)] top-24 whitespace-nowrap px-1.5 py-0.5`} style={{ background: pal.bg, color: pal.a1 }}>{en ? "Surface" : "Superfície"}</span>
          <span ref={sideY} className={`${label} absolute left-3 top-24 whitespace-nowrap px-1.5 py-0.5`} style={{ background: pal.bg, color: pal.a2 }}>{en ? "System" : "Sistema"}</span>
        </div>
        {/* title over both layers */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-20 md:px-12 md:pb-14">
          <p className={label} style={{ color: pal.a2 }}>{en ? "Case" : "Caso"} {c.n} / 03 · {c.status}</p>
          <h1 className="mt-2 text-[clamp(4rem,13vw,12rem)] leading-[0.82]" style={display}>{c.t}</h1>
          <p className="mt-3 max-w-xl text-[16px] leading-snug md:text-[19px]" style={sans}>{c.d}</p>
        </div>
        <div ref={hint} className={`${label} pointer-events-none absolute right-5 top-20 md:bottom-10 md:right-12 md:top-auto`} style={{ color: pal.mute }}>{en ? "Scroll to see the system ↓" : "Role para ver o sistema ↓"}</div>
      </div>
    </section>
  )
}

function Sheet({ pal, i }: { pal: Palette; i: number }) {
  const en = useLang() === "en"
  const c = casesFor(en ? "en" : "pt")[i], m = (en ? CASE_META_EN : CASE_META)[i]
  const rows: [string, React.ReactNode][] = [
    [en ? "Context" : "Contexto", m.context],
    [en ? "Role" : "Papel", m.role],
    [en ? "Fronts" : "Frentes", m.fronts.join(" · ")],
    ["Stack", c.chips.join(" · ")],
    ["Status", c.status],
  ]
  return (
    <div className="grid gap-y-5">
    <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-1">
      {rows.map(([k, v]) => (
        <div key={k} style={{ borderTop: `1px solid ${pal.fg}26`, paddingTop: "0.75rem" }}>
          <dt className={label} style={{ color: pal.a2 }}>{k}</dt>
          <dd className="mt-1.5 text-[15px] leading-snug" style={sans}>{v}</dd>
        </div>
      ))}
      <div style={{ borderTop: `1px solid ${pal.fg}26`, paddingTop: "0.75rem" }}>
        <dt className={label} style={{ color: pal.a2 }}>{en ? "In numbers" : "Em números"}</dt>
        <dd className="mt-1 flex items-baseline gap-3"><span className="text-5xl leading-none" style={{ ...display, color: pal.a1 }}>{c.stat.n}</span><span className="text-[14px] leading-snug" style={{ ...sans, color: pal.mute }}>{c.stat.l}</span></dd>
      </div>
    </dl>
      <a href={c.url} target="_blank" rel="noreferrer" className={`${label} s-btn mt-2 inline-block self-start px-5 py-3`} style={{ color: pal.bg }}>{en ? "Open it live ↗" : "Abrir ao vivo ↗"}</a>
    </div>
  )
}

function Block({ pal, k, children, delay = 0 }: { pal: Palette; k: string; children: React.ReactNode; delay?: number }) {
  return (
    <Reveal delay={delay} className="grid gap-3 py-10 md:grid-cols-[11rem_1fr] md:gap-10" style={{ borderTop: `1px solid ${pal.fg}26` }}>
      <p className={label} style={{ color: pal.a2 }}>{k}</p>
      <div>{children}</div>
    </Reveal>
  )
}

export function CasePage({ pal, slug }: { pal: Palette; slug: string }) {
  useArrived()
  const base = useBase()
  const en = useLang() === "en"
  const CASES = casesFor(en ? "en" : "pt")
  const i = Math.max(0, SLUGS.indexOf(slug))
  const c = CASES[i], d = (en ? DEPTH_EN : DEPTH)[i]
  const n = (i + 1) % CASES.length
  const list = (items: string[]) => (
    <ul className="flex flex-col gap-3 text-[16px] leading-relaxed md:text-[17px]" style={{ ...sans, color: pal.fg }}>
      {items.map((r) => <li key={r} className="flex gap-3"><span aria-hidden style={{ color: pal.a2 }}>—</span><span>{r}</span></li>)}
    </ul>
  )
  return (
    <main id="conteudo" tabIndex={-1} style={{ background: pal.bg, color: pal.fg }}>
      <style>{`html,body{background:${pal.bg} !important}`}</style>
      <StudioNav pal={pal} current={slug} />
      <Revelation pal={pal} i={i} />
      <Blueprint pal={pal} i={i} title={c.t} />

      <section id="leitura" className="grid gap-12 px-5 py-20 md:px-12 md:py-28 lg:grid-cols-12 lg:gap-16">
        <aside className="lg:col-span-4"><div className="lg:sticky lg:top-24"><Sheet pal={pal} i={i} /></div></aside>
        <div className="lg:col-span-8">
          <Block pal={pal} k={en ? "The decision" : "A decisão"}>
            <p className="text-[22px] leading-snug md:text-[28px]" style={{ ...sans, letterSpacing: "-0.01em" }}>{d.decision}</p>
          </Block>
          <Block pal={pal} k={en ? "What I did" : "O que eu fiz"}>{list(c.resp)}</Block>
          <Block pal={pal} k={en ? "What is guaranteed" : "O que ficou garantido"}>
            <p className="text-[18px] leading-relaxed md:text-[20px]" style={sans}>{d.guard}</p>
          </Block>
          <Block pal={pal} k={en ? "Results" : "Resultados"}>{list(c.res)}</Block>
        </div>
      </section>

      {/* the next case is a door, like the portals on the home page */}
      <section id="proximo" className="px-5 pb-8 md:px-12">
        <PortalLink pal={pal} href={`${base}/casos/${SLUGS[n]}`} title={CASES[n].t} kicker={`${en ? "Case" : "Caso"} ${CASES[n].n} / 03`} cursor={en ? "next case" : "próximo caso"}
          className="s-row s-tile group relative block overflow-hidden" style={{ border: `1px solid ${pal.fg}33` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={CASES[n].img} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20 transition-[opacity,transform] duration-700 group-hover:scale-[1.03] group-hover:opacity-45" />
          <div className="relative flex min-h-[46vh] flex-col justify-end p-6 md:p-10" style={{ background: `linear-gradient(to top, ${pal.bg}, transparent)` }}>
            <p className={label} style={{ color: pal.a2 }}>{en ? "Next case" : "Próximo caso"} · {CASES[n].n} / 03</p>
            <p className="mt-2 text-[clamp(3.5rem,10vw,9rem)] leading-[0.82] transition-transform duration-500 group-hover:translate-x-2" style={display}>{CASES[n].t} →</p>
            <p className="mt-3 max-w-xl text-[16px]" style={{ ...sans, color: pal.mute }}>{CASES[n].d}</p>
          </div>
        </PortalLink>
      </section>

      <StudioFooter pal={pal} />
      <HoleTrigger pal={pal} hideOver={["leitura", "proximo", "contato"]} />
    </main>
  )
}
