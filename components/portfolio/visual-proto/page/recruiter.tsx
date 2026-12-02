// PROTOTYPE — throwaway. The recruiter layer (Isabela's lens): one focus, Full Stack Pleno. In 6 seconds the visitor must
// see the target role, the title keywords, three results, where/how, and a way to make contact. Static, always visible.
// Keywords mirror the published LinkedIn title (Java and Angular included on purpose, decided by the owner).

"use client"

import { useEffect, useState } from "react"
import type { Palette } from "../palettes"
import { ShuffleText } from "./shuffle"

export const KEYWORDS = ["Java", "Angular", "React", "TypeScript", "Docker"]
export const RESULTS = [
  "SaaS multi-tenant com cobrança Pix idempotente, em piloto com duas barbearias",
  "Pleno na Aeon Tech desde 03/2026: front end do produto e landing no ar",
  "Pedidos que não vendem acima do estoque: 200 compradores para 50 unidades, 0 vendas excedentes",
]
const mono = "font-mono text-[11px] uppercase tracking-[0.22em]"
const goContact = () => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })

export function RecruiterStrip({ pal }: { pal: Palette }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const on = () => setShow(scrollY > innerHeight * 0.7)
    on()
    addEventListener("scroll", on, { passive: true })
    return () => removeEventListener("scroll", on)
  }, [])
  return (
    <header
      className="fixed inset-x-0 top-0 z-[60] flex h-12 items-center justify-between gap-4 px-4 backdrop-blur transition-all duration-500 md:px-8"
      style={{ background: `${pal.bg}e6`, borderBottom: `1px solid ${pal.fg}26`, color: pal.fg, opacity: show ? 1 : 0, transform: show ? "none" : "translateY(-100%)", pointerEvents: show ? "auto" : "none" }}
    >
      <span className="shrink-0 text-xl leading-none" style={{ fontFamily: "var(--font-bebas)" }}>SÉRGIO ALEXANDRE</span>
      <button onClick={goContact} className={`${mono} shrink-0 px-4 py-2 font-bold`} style={{ background: pal.a1, color: pal.bg }}>
        Falar comigo
      </button>
    </header>
  )
}

const EYEBROW = "Engenheiro de Software · Full Stack Pleno"
const SCOPE = "Da interface à arquitetura, em Java e TypeScript. Mais de 4 anos."
const DISCIPLINES = [
  { k: "Front end e UI/UX", v: "React, Next.js, Angular, GSAP" },
  { k: "Back end", v: "Java, Spring, TypeScript, NestJS" },
  { k: "Arquitetura", v: "multi-tenant, outbox, idempotência" },
  { k: "Infra e entrega", v: "Docker, Kubernetes, CI/CD, Terraform" },
  { k: "IA aplicada", v: "agentes, tool calling, spec-driven" },
]
const PROOFS = [
  { k: "COMPLETO, DO ZERO", v: "Corta-aí: SaaS com Pix, web e WhatsApp, em piloto com 2 barbearias." },
  { k: "HARDWARE E NUVEM", v: "Atrium: acesso facial em Kubernetes, time em 3 países." },
  { k: "RIGOR DE ENGENHARIA", v: "Stockrush: 200 compradores, 50 unidades, 0 vendas a mais." },
]
const CREDS = "Aeon Tech · Kaizen · ex-TCS · inglês EF SET 72/100"

const Rule = ({ pal }: { pal: Palette }) => <div className="h-px w-full" style={{ background: `${pal.fg}55` }} />

// HERO A (hole): a title card. One column on the left over a solid wash, the hole owns the right.
export function Pitch({ pal }: { pal: Palette }) {
  return (
    <div className="pointer-events-auto w-full max-w-[34rem] md:max-w-[40vw]">
      <p className={`${mono} font-bold`} style={{ color: pal.a1 }}><ShuffleText text={EYEBROW} delay={900} radius={60} inherit /></p>
      <h1 className="mt-4 text-[clamp(3.4rem,7.6vw,7.8rem)] leading-[0.8]" style={{ fontFamily: "var(--font-bebas)", color: pal.fg }}>
        <ShuffleText text={"SÉRGIO\nALEXANDRE"} accent={pal.a1} />
      </h1>
      <p className="mt-5 max-w-md text-lg italic leading-snug" style={{ fontFamily: "var(--font-literata)", color: pal.fg }}>{SCOPE}</p>
      <p className={`${mono} mt-4`} style={{ color: pal.mute }}>{KEYWORDS.join("  ·  ")}</p>
      <ol className="mt-5">
        {PROOFS.map((p, i) => (
          <li key={p.k}>
            <Rule pal={pal} />
            <div className="grid grid-cols-[2.2rem_1fr] items-baseline gap-2 py-3">
              <span className={mono} style={{ color: pal.a1 }}>0{i + 1}</span>
              <p className="text-[14px] leading-snug"><b className="font-semibold" style={{ color: pal.fg }}>{p.k.charAt(0) + p.k.slice(1).toLowerCase()}.</b> <span style={{ color: pal.mute }}>{p.v}</span></p>
            </div>
          </li>
        ))}
        <li><Rule pal={pal} /></li>
      </ol>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button onClick={goContact} className={`${mono} px-5 py-3 font-bold`} style={{ background: pal.a1, color: pal.bg }}>Falar comigo ↓</button>
        <a href="https://www.linkedin.com/in/serg-alexandre/" target="_blank" rel="noreferrer" className={`${mono} underline underline-offset-4`} style={{ color: pal.fg }}>LinkedIn ↗</a>
      </div>
      <p className={`${mono} mt-4 leading-relaxed`} style={{ color: pal.mute }}>{CREDS}<br />Aberto a vagas de pleno · remoto no Brasil ou Londrina · CLT</p>
    </div>
  )
}

// HERO B (terrain): a poster. The name is the image. Role top left, the five disciplines as a spec column on the right,
// the scope sentence under the name on a solid chip, and one solid dock with the three proofs.
export function HeroSplit({ pal }: { pal: Palette }) {
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col px-6 pt-9 md:px-16">
      <div className="pointer-events-auto flex items-start justify-between gap-6">
        <p className={`${mono} font-bold`} style={{ color: pal.a1 }}><ShuffleText text={EYEBROW} delay={900} radius={60} inherit /></p>
        <div className="flex items-center gap-5">
          <span className={`${mono} hidden md:block`} style={{ color: pal.mute }}>Aberto a vagas de pleno · remoto ou Londrina · CLT</span>
          <button onClick={goContact} className={`${mono} px-4 py-2 font-bold`} style={{ background: pal.a1, color: pal.bg }}>Falar comigo ↓</button>
        </div>
      </div>

      <div className="pointer-events-auto mt-[4vh] flex items-start justify-between gap-10">
        <div>
          <h1 className="text-[clamp(4rem,11vw,11.5rem)] leading-[0.78]" style={{ fontFamily: "var(--font-bebas)", color: pal.fg }}>
            <ShuffleText text={"SÉRGIO\nALEXANDRE"} accent={pal.a1} />
          </h1>
          <p className="mt-5 inline-block max-w-xl py-1 pr-3 text-xl italic leading-snug" style={{ fontFamily: "var(--font-literata)", color: pal.fg, background: pal.bg }}>{SCOPE}</p>
        </div>
        <ol className="mt-3 hidden w-72 shrink-0 md:block">
          {DISCIPLINES.map((d, i) => (
            <li key={d.k} className="py-[7px]" style={{ borderTop: `1px solid ${pal.fg}55`, borderBottom: i === DISCIPLINES.length - 1 ? `1px solid ${pal.fg}55` : undefined }}>
              <div className="flex items-baseline justify-between">
                <span className={mono} style={{ color: pal.a1 }}>0{i + 1}</span>
                <span className={mono} style={{ color: pal.fg }}>{d.k}</span>
              </div>
              <p className="mt-1 text-right text-[12px]" style={{ color: pal.mute }}>{d.v}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="pointer-events-auto -mx-6 mt-auto md:-mx-16" style={{ background: pal.bg, borderTop: `1.5px solid ${pal.fg}` }}>
        <div className="grid md:grid-cols-3">
          {PROOFS.map((p, i) => (
            <div key={p.k} className="px-6 py-4 md:px-10 md:py-4" style={{ borderLeft: i ? `1px solid ${pal.fg}33` : undefined }}>
              <span className={mono} style={{ color: pal.a1 }}>0{i + 1}</span>
              <p className="mt-1 text-[clamp(1.4rem,2vw,2rem)] leading-none" style={{ fontFamily: "var(--font-bebas)", color: pal.fg }}>{p.k}</p>
              <p className="mt-1 text-[12.5px] leading-snug" style={{ color: pal.mute }}>{p.v}</p>
            </div>
          ))}
        </div>
        <p className={`${mono} px-6 pb-3 md:px-10`} style={{ color: pal.mute }}>{CREDS}</p>
      </div>
    </div>
  )
}
