// PROTOTYPE — /estudio. The page about the studio itself: who runs it, how the work is done, the fronts, the tools.
// Its "wow" is proof, not decoration: it opens on the Stockrush race running live (200 buyers, 50 units, 0 oversold),
// the one claim on the site you can rerun yourself. Copy marked DRAFT waits for the owner's approval.

"use client"

import type { Palette } from "../palettes"
import { casesFor } from "./sections"
import { RaceSim } from "./more-sections"
import { STACK_EN, STACK_GROUPS } from "./stack"
import { HoleTrigger } from "./egg"
import { Reveal } from "./reveal"
import { FRONTS, FRONTS_EN, GoLink, OTHER_FRONTS, SLUGS, StudioFooter, display, label, langOf, localeOf, sans, useArrived, useBase } from "./studio"
import { StudioNav } from "./studio-nav"

// DRAFT: how the work is done, written from facts already on the site (ADRs, e2e on costly rules, MVP → fixed flows)
const METHOD: { k: string; t: string; d: string }[] = [
  { k: "01", t: "Entender as regras", d: "Antes da tela, o que não pode quebrar: dupla reserva, multi-tenancy, prazo de cancelamento, estoque." },
  { k: "02", t: "Pesar as alternativas", d: "Agente de IA no MVP, fluxos fixos quando o custo pediu. Cada decisão de arquitetura registrada em ADR." },
  { k: "03", t: "Garantir em produção", d: "Testes e2e onde o erro custa caro, webhooks idempotentes, entrega contínua até o Kubernetes." },
]
const METHOD_EN: typeof METHOD = [
  { k: "01", t: "Understand the rules", d: "Before the screen, what must not break: double booking, multi-tenancy, cancellation deadline, stock." },
  { k: "02", t: "Weigh the alternatives", d: "An AI agent in the MVP, fixed flows when cost called for it. Every architecture decision recorded in an ADR." },
  { k: "03", t: "Guarantee it in production", d: "e2e tests where a mistake is expensive, idempotent webhooks, continuous delivery to Kubernetes." },
]

export function StudioPage({ pal }: { pal: Palette }) {
  useArrived()
  const base = useBase()
  const en = langOf(base) === "en"
  const CASES = casesFor(en ? "en" : "pt")
  const S = (x: string) => (en ? STACK_EN[x] ?? x : x)
  return (
    <main id="conteudo" tabIndex={-1} style={{ background: pal.bg, color: pal.fg }}>
      <style>{`html,body{background:${pal.bg} !important}`}</style>
      <StudioNav pal={pal} current="estudio" />

      {/* proof first */}
      <section className="grid min-h-[100svh] items-center gap-10 px-5 pb-16 pt-28 md:px-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className={label} style={{ color: pal.a2 }}>{en ? "Studio · proof of rigour" : "Estúdio · prova de rigor"}</p>
          {/* DRAFT */}
          <h1 className="mt-3 whitespace-pre-line text-[clamp(3.4rem,7vw,7rem)] leading-[0.84]" style={display}>{en ? "200 BUYERS.\n50 UNITS.\n0 OVERSOLD." : "200 COMPRADORES.\n50 UNIDADES.\n0 A MAIS."}</h1>
          <p className="mt-5 max-w-md text-[17px] leading-relaxed" style={{ ...sans, color: pal.mute }}>{en ? "Orders that never sell beyond the stock, even when everyone arrives at once. The simulation runs the same scenario as Stockrush's local test. Run it again." : "Pedidos que não vendem acima do estoque, mesmo com todos chegando ao mesmo tempo. A simulação roda o mesmo cenário do teste local do Stockrush. Rode de novo."}</p>
        </div>
        <div className="lg:col-span-7"><RaceSim pal={pal} en={en} /></div>
      </section>

      {/* how */}
      <section id="metodo" className="px-5 py-24 md:px-12" style={{ borderTop: `1px solid ${pal.fg}1f` }}>
        <Reveal>
          <p className={label} style={{ color: pal.a2 }}>{en ? "How the work happens" : "Como o trabalho acontece"}</p>
          <h2 className="mt-3 max-w-4xl text-[clamp(2.8rem,6vw,5.5rem)] leading-[0.86]" style={display}>{en ? "EVERY INTERFACE HIDES A SYSTEM." : "TODA INTERFACE ESCONDE UM SISTEMA."}</h2>
        </Reveal>
        <ol className="mt-14 grid gap-10 md:grid-cols-3">
          {(en ? METHOD_EN : METHOD).map((m, i) => (
            <Reveal key={m.k} delay={i * 100}>
              <li style={{ borderTop: `1px solid ${pal.fg}`, paddingTop: "1rem" }}>
                <span className={label} style={{ color: pal.a1 }}>{m.k}</span>
                <p className="mt-3 text-[clamp(1.8rem,3vw,2.6rem)] leading-none" style={display}>{m.t.toUpperCase()}</p>
                <p className="mt-3 text-[16px] leading-relaxed" style={{ ...sans, color: pal.mute }}>{m.d}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* fronts, each with where it shows */}
      <section id="frentes" className="px-5 py-24 md:px-12" style={{ borderTop: `1px solid ${pal.fg}1f` }}>
        <Reveal><p className={label} style={{ color: pal.a2 }}>{en ? "Engineering fronts" : "Frentes de engenharia"}</p></Reveal>
        <div className="mt-8 grid gap-px md:grid-cols-2" style={{ background: `${pal.fg}1f` }}>
          {(en ? FRONTS_EN : FRONTS).map((f) => (
            <div key={f.t} className="p-6 md:p-8" style={{ background: pal.bg }}>
              <p className="text-[clamp(2rem,3.4vw,3rem)] leading-none" style={display}>{f.t.toUpperCase()}</p>
              <p className="mt-3 max-w-md text-[16px] leading-relaxed" style={{ ...sans, color: pal.mute }}>{f.d}</p>
              <p className={`${label} mt-5 flex flex-wrap gap-x-4 gap-y-2`}>
                {f.cases.map((ci) => <GoLink key={ci} pal={pal} href={`${base}/casos/${SLUGS[ci]}`} title={CASES[ci].t} kicker={`${en ? "Case" : "Caso"} ${CASES[ci].n} / 03`} cursor={en ? "see case" : "ver caso"} className="s-link" style={{ color: pal.fg }}>{CASES[ci].t} →</GoLink>)}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-8 max-w-2xl text-[15px] leading-relaxed" style={{ ...sans, color: pal.mute }}>
          {en ? "Outside engineering, the studio also writes and plays:" : "Fora da engenharia, o estúdio também escreve e toca:"}{" "}
          {OTHER_FRONTS(localeOf(base)).map((o, i, arr) => (
            <span key={o.k}><GoLink pal={pal} href={o.href} title={o.k.toUpperCase()} kicker={o.n} className="s-link" style={{ color: pal.fg }}>{o.k}</GoLink>{i < arr.length - 2 ? ", " : i === arr.length - 2 ? (en ? " and " : " e ") : "."}</span>
          ))}
        </p>
      </section>

      {/* tools: grouped, plain */}
      <section id="ferramentas" className="px-5 py-24 md:px-12" style={{ borderTop: `1px solid ${pal.fg}1f` }}>
        <Reveal><p className={label} style={{ color: pal.a2 }}>{en ? "Tools" : "Ferramentas"}</p></Reveal>
        <dl className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
          {STACK_GROUPS.map((g) => (
            <div key={g.t} style={{ borderTop: `1px solid ${pal.fg}26`, paddingTop: "0.75rem" }}>
              <dt className={label} style={{ color: pal.a2 }}>{S(g.t)}</dt>
              <dd className="mt-2 text-[15px] leading-relaxed" style={sans}>{g.items.map(([n]) => S(n)).join(" · ")}</dd>
            </div>
          ))}
        </dl>
      </section>

      <StudioFooter pal={pal} />
      <HoleTrigger pal={pal} hideOver={["metodo", "frentes", "ferramentas", "contato"]} />
    </main>
  )
}
