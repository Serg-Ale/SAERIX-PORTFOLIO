// PROTOTYPE 4 — the rest of the "Olho" page. The hero showed the surface of each product (a portal, a name, one line);
// down here the eye looks through it. Each case is an X-ray: a scan line, tied to the scroll (and to the pointer on
// desktop), sweeps over the product's screen and shows the system behind it, drawn from the facts in CASES.
// Then: one proof of rigour (the Stockrush race), the stack as plain text, and a calm contact.
// Colour rule: teal (a2) = the system side: section labels, metadata, diagrams. Orange (a1) = the surface and what
// you act on: CTAs, the chapter index, the "Superfície" side of the scan line, the headline numbers.
// Type: Bebas for display, mono for everything else. Motion: transform/opacity only; reduced motion = static split.
// Facts only from CASES / the owner's résumé. Copy marked DRAFT waits for the owner's approval.

"use client"

import { useEffect, useRef } from "react"
import type { Palette } from "../palettes"
import { CASES } from "./sections"
import { RaceSim } from "./more-sections"
import { STACK_GROUPS } from "./stack"
import { LINKS } from "./terrain-sections"
import { Reveal } from "./reveal"
import { clamp } from "./scroll"
import { isStill } from "@/lib/motion"

const label = "font-mono text-[11px] uppercase tracking-[0.22em]"
const body = "font-mono text-[13px] leading-relaxed md:text-[14px]"
const display = { fontFamily: "var(--font-bebas)" } as const

// what the screen does not show, one per case (box drawing; only components named in CASES)
export const SYSTEMS: string[] = [
  `┌────────────────────┐      ┌──────────────┐
│ PAINEL WEB         │      │ WHATSAPP     │
│ Next.js            │      └──────┬───────┘
└─────────┬──────────┘      ┌──────┴───────┐
          │                 │ n8n          │
          │                 │ Evolution API│
          │                 └──────┬───────┘
          └────────┬───────────────┘
              ┌────┴────┐
              │   BFF   │
              └────┬────┘
   ┌───────────────┴────────────────┐
   │ API NestJS · OTP · RBAC        │
   │ multi-tenant por barbearia     │
   └───────┬────────────────┬───────┘
     ┌─────┴──────┐   ┌─────┴─────────────┐
     │ PostgreSQL │   │ Asaas · Pix       │
     │ TypeORM    │   │ webhooks          │
     └────────────┘   │ idempotentes      │
                      └───────────────────┘`,
  `┌─────────────────────┐   ┌─────────────────────┐
│ MORADOR · WHATSAPP  │   │ BACKOFFICE          │
│ autoatendimento     │   │ Next.js             │
└──────────┬──────────┘   └──────────┬──────────┘
           └─────────────┬───────────┘
          ┌──────────────┴──────────────┐
          │ API NestJS · Prisma         │
          │ acesso temporário · eventos │
          └──────┬───────────────┬──────┘
   ┌─────────────┴──────┐  ┌─────┴──────────┐
   │ LEITORES FACIAIS   │  │ ADRs           │
   │ Hikvision          │  │ decisões       │
   │ Control iD         │  │ registradas    │
   └─────────┬──────────┘  └────────────────┘
             ▼
        [ A PORTA ABRE ]

   GitLab CI ──────────────▶ Kubernetes`,
  `┌──────────────────┐   ┌──────────────────────────┐
│ LANDING          │   │ PRODUTO                  │
│ GSAP · texto     │   │ Next.js · React · TS     │
│ cinético         │   │ Tailwind · GSAP          │
└──────────────────┘   └─────┬──────────────┬─────┘
                       ┌─────┴─────┐  ┌─────┴──────────┐
                       │ PERFIL    │  │ FEEDBACK       │
                       │           │  │ SoundCloud     │
                       │           │  │ comentários    │
                       │           │  │ no tempo       │
                       └───────────┘  └────────────────┘
   ┌────────────────────────────────────────────┐
   │ LOGIN OTP POR TELEFONE                     │
   │ n8n · Evolution API self-hosted            │
   └────────────────────────────────────────────┘`,
]

// the one decision worth explaining per case, and what is protected or delivered (all from CASES)
export const DEPTH_EN: { decision: string; guard: string }[] = [
  {
    decision: "Scheduling started as an AI agent in the MVP (n8n, LangChain, tool calling) and evolved into fixed flows with handoff to a human, at a lower cost than Meta's official API.",
    guard: "e2e tests on the rules that cost the most: double booking, multi-tenancy and cancellation deadline.",
  },
  {
    decision: "Temporary access evolves guided by ADRs: each architecture decision is written down before it becomes code.",
    guard: "Continuous delivery through GitLab CI to Kubernetes, with the team across Madrid, Mexico City and Brazil.",
  },
  {
    decision: "WhatsApp automation with a self-hosted Evolution API and n8n: sign-up and booking within 24h from a phone, at a lower cost than Meta's official API.",
    guard: "Feedback and profile modules covered by automated tests.",
  },
]
export const DEPTH: { decision: string; guard: string }[] = [
  {
    decision: "O agendamento começou como agente de IA no MVP (n8n, LangChain, tool calling) e evoluiu para fluxos fixos com transbordo para atendimento humano, a custo menor que a API oficial da Meta.",
    guard: "Testes e2e nas regras que custam caro: dupla reserva, multi-tenancy e prazo de cancelamento.",
  },
  {
    decision: "O acesso temporário evolui guiado por ADRs: cada decisão de arquitetura fica registrada antes de virar código.",
    guard: "Entrega contínua por GitLab CI até o Kubernetes, com o time entre Madri, Cidade do México e Brasil.",
  },
  {
    decision: "Automação de WhatsApp com Evolution API self-hosted e n8n: cadastro e agendamento em 24h pelo celular, a custo menor que a API oficial da Meta.",
    guard: "Módulos de feedback e perfil cobertos por testes automatizados.",
  },
]

// ---------- the X-ray: surface (screenshot) and system (diagram), split by a scan line ----------
function XRay({ pal, img, alt, system }: { pal: Palette; img: string; alt: string; system: string }) {
  const box = useRef<HTMLDivElement>(null)
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const line = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = box.current!
    const reduce = isStill()
    let hover = -1, raf = 0, shown = -1
    const set = (r: number) => {
      if (Math.abs(r - shown) < 0.001) return
      shown = r
      // reveal by transforms only: the clip window slides in from the left, its content slides back to stay put
      outer.current!.style.transform = `translateX(${(r - 1) * 100}%)`
      inner.current!.style.transform = `translateX(${(1 - r) * 100}%)`
      line.current!.style.transform = `translateX(${r * 100}%)`
    }
    const tick = () => {
      raf = requestAnimationFrame(tick)
      const rc = el.getBoundingClientRect()
      if (rc.bottom < 0 || rc.top > innerHeight) return
      const fromScroll = reduce ? 0.5 : clamp((innerHeight * 0.8 - rc.top) / (innerHeight * 0.9))
      set(hover >= 0 ? hover : fromScroll)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      const rc = el.getBoundingClientRect()
      hover = clamp((e.clientX - rc.left) / rc.width)
    }
    const leave = () => (hover = -1)
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerleave", leave)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerleave", leave)
    }
  }, [])
  return (
    <div ref={box} className="relative aspect-[4/3] w-full md:aspect-[1100/619] cursor-ew-resize select-none overflow-hidden" style={{ border: `1px solid ${pal.fg}44`, background: pal.bg }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={img} alt={alt} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
      <div ref={outer} className="absolute inset-0 overflow-hidden" style={{ transform: "translateX(-100%)" }}>
        <div ref={inner} className="absolute inset-0 flex items-center justify-start pl-4 md:pl-8" style={{ transform: "translateX(100%)", background: pal.bg }}>
          <div aria-hidden className="absolute inset-0 opacity-40" style={{ backgroundImage: `radial-gradient(${pal.fg}33 1px, transparent 1px)`, backgroundSize: "14px 14px" }} />
          {/* left-aligned, so the scan line uncovers whole boxes early instead of cutting them in half;
              a div, not <pre>: the site's global "article pre" rule forces full width */}
          <div className="relative shrink-0 whitespace-pre font-mono text-[7px] leading-[1.25] sm:text-[9px] md:text-[11px] lg:text-[13.5px]" style={{ color: pal.a2 }}>{system}</div>
        </div>
      </div>
      <div ref={line} className="pointer-events-none absolute inset-0" style={{ transform: "translateX(0%)" }}>
        <div className="absolute inset-y-0 left-0 w-px -translate-x-1/2" style={{ background: pal.a1, boxShadow: `0 0 12px ${pal.a1}` }} />
        <span className={`${label} absolute bottom-3 left-3 whitespace-nowrap px-1.5 py-0.5`} style={{ background: pal.bg, color: pal.a1 }}>Superfície →</span>
        <span className={`${label} absolute bottom-3 right-[calc(100%+0.75rem)] whitespace-nowrap px-1.5 py-0.5`} style={{ background: pal.bg, color: pal.a2 }}>← Sistema</span>
      </div>
    </div>
  )
}

export function CasesXRay({ pal, id }: { pal: Palette; id?: string }) {
  return (
    <section id={id} className="relative px-5 py-24 md:px-12 md:py-32" style={{ background: pal.bg, color: pal.fg }}>
      <Reveal>
        <p className={label} style={{ color: pal.a2 }}>Por dentro</p>
        {/* DRAFT */}
        <h2 className="mt-3 max-w-4xl text-[clamp(2.8rem,7vw,6.5rem)] leading-[0.86]" style={display}>O QUE A TELA NÃO MOSTRA.</h2>
        <p className={`${body} mt-4 max-w-xl`} style={{ color: pal.mute }}>Arraste sobre cada produto, ou só role: a linha separa o que a pessoa vê do sistema que faz aquilo funcionar.</p>
      </Reveal>

      <div className="mt-20 flex flex-col gap-32 md:gap-40">
        {CASES.map((c, i) => (
          <article key={c.n} className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            <Reveal className="lg:col-span-4">
              <p className={label} style={{ color: pal.a2 }}>Caso {c.n} · {c.status}</p>
              <h3 className="mt-2 text-[clamp(3rem,6vw,5.5rem)] leading-[0.84]" style={display}>{c.t}</h3>
              <p className={`${body} mt-3`}>{c.d}</p>
              <p className={`${label} mt-5 leading-loose`} style={{ color: pal.mute }}>{c.chips.join(" · ")}</p>
              <a href={c.url} target="_blank" rel="noreferrer" className={`${label} mt-5 inline-block underline decoration-1 underline-offset-4`} style={{ color: pal.fg }}>Abrir ao vivo ↗</a>
            </Reveal>
            <Reveal delay={120} className="lg:col-span-8">
              <XRay pal={pal} img={c.img} alt={`Tela do ${c.t}`} system={SYSTEMS[i]} />
            </Reveal>
            <div className="grid gap-8 md:grid-cols-3 lg:col-span-12" style={{ borderTop: `1px solid ${pal.fg}33`, paddingTop: "1.75rem" }}>
              <Reveal>
                <p className={label} style={{ color: pal.a2 }}>A decisão</p>
                <p className={`${body} mt-3`}>{DEPTH[i].decision}</p>
              </Reveal>
              <Reveal delay={100}>
                <p className={label} style={{ color: pal.a2 }}>O que eu fiz</p>
                <ul className={`${body} mt-3 flex flex-col gap-2`} style={{ color: pal.mute }}>
                  {c.resp.slice(0, 4).map((r) => <li key={r} className="flex gap-2"><span style={{ color: pal.a2 }}>—</span><span>{r}</span></li>)}
                </ul>
              </Reveal>
              <Reveal delay={200}>
                <p className={label} style={{ color: pal.a2 }}>O que ficou garantido</p>
                <p className={`${body} mt-3`}>{DEPTH[i].guard}</p>
                <p className={`${body} mt-4`} style={{ color: pal.mute }}>{c.res[0]}</p>
              </Reveal>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

// ---------- one proof of rigour, interactive ----------
export function Rigor({ pal, id }: { pal: Palette; id?: string }) {
  return (
    <section id={id} className="relative px-5 py-24 md:px-12 md:py-32" style={{ background: pal.bg, color: pal.fg, borderTop: `1px solid ${pal.fg}33` }}>
      <div className="grid gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-4">
          <p className={label} style={{ color: pal.a2 }}>Rigor · Stockrush</p>
          {/* DRAFT */}
          <h2 className="mt-3 whitespace-pre-line text-[clamp(2.6rem,5vw,4.8rem)] leading-[0.88]" style={display}>{"200 COMPRADORES.\n50 UNIDADES.\n0 A MAIS."}</h2>
          <p className={`${body} mt-4`} style={{ color: pal.mute }}>Pedidos que não vendem acima do estoque, mesmo com todos chegando ao mesmo tempo. A simulação ao lado roda o mesmo cenário do teste local.</p>
        </Reveal>
        <Reveal delay={120} className="lg:col-span-8"><RaceSim pal={pal} /></Reveal>
      </div>
    </section>
  )
}

// ---------- the stack, listed, not argued ----------
export function StackPlain({ pal, id }: { pal: Palette; id?: string }) {
  return (
    <section id={id} className="relative px-5 py-24 md:px-12 md:py-28" style={{ background: pal.bg, color: pal.fg, borderTop: `1px solid ${pal.fg}33` }}>
      <Reveal>
        <p className={label} style={{ color: pal.a2 }}>Ferramentas</p>
        <h2 className="mt-3 text-[clamp(2.8rem,6vw,5.5rem)] leading-[0.86]" style={display}>EU ENTENDO O QUE RODA EMBAIXO.</h2>
      </Reveal>
      <dl className="mt-14 grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
        {STACK_GROUPS.map((g, i) => (
          <Reveal key={g.t} delay={(i % 3) * 80}>
            <dt className={label} style={{ color: pal.a2 }}>{g.t}</dt>
            <dd className={`${body} mt-2`}>{g.items.map(([n]) => n).join(" · ")}</dd>
          </Reveal>
        ))}
      </dl>
    </section>
  )
}

// ---------- contact: sober; availability is the owner's call ----------
const CREDS = "ex-Aeon Tech · ex-Kaizen · ex-TCS · inglês profissional"
export function ContactCalm({ pal, id }: { pal: Palette; id?: string }) {
  return (
    <section id={id} className="relative px-5 pb-20 pt-28 md:px-12 md:pt-36" style={{ background: pal.bg, color: pal.fg, borderTop: `1px solid ${pal.fg}33` }}>
      <Reveal>
        <p className={label} style={{ color: pal.a2 }}>Contato</p>
        {/* DRAFT */}
        <h2 className="mt-3 text-[clamp(3.4rem,10vw,10rem)] leading-[0.82]" style={display}>VAMOS CONVERSAR.</h2>
        <p className={`${body} mt-5 max-w-xl`} style={{ color: pal.mute }}>Engenheiro de Software Full Stack. {CREDS}.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          {LINKS.map((l, i) => (
            <a key={l.label} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer"
              className={`${label} px-5 py-3 transition-transform hover:-translate-y-0.5`}
              style={i === 0 ? { background: pal.a1, color: pal.bg } : { border: `1px solid ${pal.fg}`, color: pal.fg }}>
              {l.label} ↗
            </a>
          ))}
        </div>
      </Reveal>
    </section>
  )
}
