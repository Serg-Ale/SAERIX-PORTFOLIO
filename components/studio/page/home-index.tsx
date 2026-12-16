// The part of the home under the eye. The eye is the piece; this is the profile, written in the register of the
// owner's published LinkedIn "Sobre" (Isabela Schnorr's method: professional identity first, nominal voice, concrete
// results, keywords, direction, contact). Every claim comes from the live LinkedIn text (2026-12-02), the résumé or
// the case pages; no invented number. Order: profile → criteria (how decisions are made, each with a case as proof) →
// results → skills → the studio's other fronts → direction. Copy marked DRAFT waits for the owner's approval.

"use client"

import type { Palette } from "../palettes"
import { casesFor } from "./sections"
import { Reveal } from "./reveal"
import { Threads } from "./threads"
import { CASE_META, CASE_META_EN, GoLink, OTHER_FRONTS, PortalLink, SLUGS, display, label, langOf, localeOf, sans, useBase } from "./studio"

const FACTS: [string, string][] = [
  ["Atuação", "Full stack · ex-Aeon Tech e Kaizen"],
  ["Base", "Londrina, PR · remoto"],
  ["Idiomas", "Português nativo · inglês (EF SET 72/100)"],
  ["Formação", "ADS, UTFPR (em andamento)"],
]

// how decisions are made; each principle points at the case that proves it (case index, or -1 for stockrush)
const CRITERIA: { t: string; d: string; proof: string; c: number }[] = [
  { t: "Validação do problema", d: "Defino o produto com o time e o PO antes da primeira linha de código.", proof: "Corta-aí: proposto e validado internamente, levado a piloto com duas barbearias.", c: 0 },
  { t: "Regra de negócio como contrato", d: "Regra que custa dinheiro vira teste automatizado.", proof: "Corta-aí: dupla reserva, multi-tenancy e prazo de cancelamento cobertos por testes e2e.", c: 0 },
  { t: "Custo de operar, não só de construir", d: "Escolho infraestrutura pelo custo de manter em produção.", proof: "Corta-aí: Evolution API self-hosted, mais barata que a API oficial da Meta, com transbordo humano.", c: 0 },
  { t: "Decisão registrada", d: "Documento as decisões de arquitetura para quem chega depois.", proof: "Atrium: ADRs do acesso temporário, entrega contínua por GitLab CI até o Kubernetes.", c: 1 },
  { t: "Prova sob concorrência", d: "Provo o comportamento crítico em teste, não em promessa.", proof: "stockrush: 200 compradores disputando 50 unidades, sem venda a mais.", c: -1 },
]

// one line of result per case, from the live LinkedIn "Sobre"
const RESULTS = [
  "Do zero à produção: agendamento por WhatsApp com chatbot de IA, painéis por plano e cobrança Pix à prova de duplicidade. Primeiros clientes em operação.",
  "Autoatendimento por WhatsApp, do cadastro à liberação do acesso por reconhecimento facial. Deploy em Kubernetes; time no Brasil, Espanha e México, em inglês.",
  "Front-end de uma rede social de feedback sobre faixas musicais: player, tags, votos e perfis. Landing page e testes automatizados.",
]
const STOCKRUSH = {
  t: "STOCKRUSH", href: "https://github.com/Serg-Ale/stockrush", tags: ["Back-end · Java", "código aberto"],
  r: "Pedidos e pagamentos em Java 25, Spring Boot e Angular, com outbox transacional e fila de falhas. Testes com 200 compradores disputando 50 unidades, sem venda a mais.",
}

// volunteer work, from the owner and the project's README (the repository is private, so it is not linked)
const FRENTE = {
  t: "FRENTE TRANS", href: "https://www.frentetranslondrina.com.br/", tags: ["Voluntário · dev principal", "no ar"],
  r: "Plataforma da Frente Trans de Londrina, desde nov/2026. Conduzo o desenvolvimento e a identidade visual com designers, o time e a própria frente: paleta, formas e materiais. Caminhos práticos no lugar de glossário, pensado para o celular e acessível.",
}
// where the work happens right now: the breadth of the profile in one row
const NOW: [string, string, string][] = [
  ["Trabalho", "Próxima vaga", "remoto, pleno ou sênior"],
  ["Disponibilidade", "Imediata", "para começar já"],
  ["Voluntário", "Frente Trans Londrina", "dev principal da plataforma"],
  ["Código aberto", "stockrush e laboratório", "Java, IA e ferramentas"],
]

const SKILLS: [string, string[]][] = [
  ["Front-end", ["TypeScript", "JavaScript", "React", "Next.js", "Angular", "HTML e CSS"]],
  ["Back-end", ["Node.js", "NestJS", "Java", "Spring Boot", "APIs REST", "Microsserviços", "RabbitMQ"]],
  ["Dados e infraestrutura", ["PostgreSQL", "SQL", "Redis", "Docker", "Kubernetes", "CI/CD", "Terraform", "AWS"]],
  ["Qualidade e IA", ["Testes automatizados", "Observabilidade", "n8n", "Claude Code e agentes", "Scrum", "Clean Code e SOLID"]],
]

const PROOF = [
  { n: "4+ anos", l: "em engenharia de software; de júnior a pleno na Aeon Tech em 1 ano; propus ali um produto e o desenvolvi em time" },
  { n: "200", l: "compradores simultâneos disputando 50 unidades, sem uma venda a mais (stockrush, Java e Spring Boot)" },
  { n: "80%+", l: "de cobertura de testes no Corta-aí, com as regras de negócio em e2e" },
  { n: "30–50", l: "incidentes por mês em on-call noturno de uma grande rede varejista (TCS)" },
]

// ---------- English edition: same facts, same order ----------
const EN = {
  FACTS: [
    ["Role", "Full stack · formerly Aeon Tech and Kaizen"],
    ["Based in", "Londrina, Brazil · remote"],
    ["Languages", "Portuguese, native · English (EF SET 72/100)"],
    ["Education", "Systems Analysis and Development, UTFPR (in progress)"],
  ] as [string, string][],
  CRITERIA: [
    { t: "Validate the problem", d: "I define the product with the team and the PO before the first line of code.", proof: "Corta-aí: proposed and validated internally, taken to a pilot with two barbershops.", c: 0 },
    { t: "Business rules as a contract", d: "A rule that costs money becomes an automated test.", proof: "Corta-aí: double booking, multi-tenancy and cancellation deadline covered by e2e tests.", c: 0 },
    { t: "The cost of running, not only of building", d: "I choose infrastructure by what it costs to keep in production.", proof: "Corta-aí: self-hosted Evolution API, cheaper than Meta's official API, with human handoff.", c: 0 },
    { t: "Decisions on record", d: "I document architecture decisions for whoever comes next.", proof: "Atrium: ADRs for temporary access, continuous delivery through GitLab CI to Kubernetes.", c: 1 },
    { t: "Proof under concurrency", d: "I prove critical behaviour in a test, not in a promise.", proof: "stockrush: 200 buyers competing for 50 units, not one oversold.", c: -1 },
  ],
  RESULTS: [
    "From zero to production: WhatsApp scheduling with an AI chatbot, per-plan dashboards and Pix billing that never charges twice. First customers live.",
    "Self-service over WhatsApp, from registration to access granted by facial recognition. Deployed on Kubernetes; team in Brazil, Spain and Mexico, in English.",
    "Front end of a feedback social network for music tracks: player, tags, votes and profiles. Landing page and automated tests.",
  ],
  STOCKRUSH: { ...STOCKRUSH, tags: ["Back end · Java", "open source"], r: "Orders and payments in Java 25, Spring Boot and Angular, with a transactional outbox and a dead-letter queue. Tested with 200 buyers competing for 50 units, not one oversold." },
  FRENTE: { ...FRENTE, tags: ["Volunteer · lead developer", "live"], r: "Platform for Frente Trans Londrina, a trans community front, since Nov 2026. I lead development and the visual identity with designers, the team and the front itself: palette, shapes and materials. Practical paths instead of a glossary, built for phones and accessible." },
  NOW: [
    ["Work", "Next role", "remote, mid-level or senior"],
    ["Availability", "Immediate", "ready to start"],
    ["Volunteer", "Frente Trans Londrina", "lead developer of the platform"],
    ["Open source", "stockrush and laboratory", "Java, AI and tools"],
  ] as [string, string, string][],
  SKILLS: [
    ["Front end", ["TypeScript", "JavaScript", "React", "Next.js", "Angular", "HTML and CSS"]],
    ["Back end", ["Node.js", "NestJS", "Java", "Spring Boot", "REST APIs", "Microservices", "RabbitMQ"]],
    ["Data and infrastructure", ["PostgreSQL", "SQL", "Redis", "Docker", "Kubernetes", "CI/CD", "Terraform", "AWS"]],
    ["Quality and AI", ["Automated tests", "Observability", "n8n", "Claude Code and agents", "Scrum", "Clean Code and SOLID"]],
  ] as [string, string[]][],
  PROOF: [
    { n: "4+ years", l: "in software engineering; junior to mid-level at Aeon Tech in 1 year; proposed a product there and built it as a team" },
    { n: "200", l: "concurrent buyers competing for 50 units, not one oversold (stockrush, Java and Spring Boot)" },
    { n: "80%+", l: "test coverage on Corta-aí, with the business rules in e2e" },
    { n: "30–50", l: "incidents a month on night on-call for a large retail chain (TCS)" },
  ],
}
const PT = { FACTS, CRITERIA, RESULTS, STOCKRUSH, FRENTE, NOW, SKILLS, PROOF }

const row = (pal: Palette) => ({ borderTop: `1px solid ${pal.fg}26` })

export function HomeIndex({ pal, id }: { pal: Palette; id?: string }) {
  const base = useBase()
  const en = langOf(base) === "en"
  const fronts = OTHER_FRONTS(localeOf(base))
  const { FACTS, CRITERIA, RESULTS, STOCKRUSH, FRENTE, NOW, SKILLS, PROOF } = en ? EN : PT
  const CASES = casesFor(en ? "en" : "pt"), META = en ? CASE_META_EN : CASE_META
  return (
    <section id={id} className="relative px-5 py-24 md:px-12 md:py-32" style={{ background: pal.bg, color: pal.fg, borderTop: `1px solid ${pal.fg}1f` }}>
      {/* ---------- profile: identity first ---------- */}
      <div className="grid gap-12 lg:grid-cols-[1fr_22rem] lg:gap-20">
        <Reveal>
          <p className={label} style={{ color: pal.a2 }}>{en ? "Profile" : "Perfil"}</p>
          {/* DRAFT */}
          <h2 className="mt-3 max-w-5xl text-[clamp(2.8rem,6.4vw,6.2rem)] leading-[0.86]" style={display}>
            {en ? "From problem to production, " : "Do problema à produção, "}<span style={{ color: pal.a1 }}>{en ? "and I answer for what I ship." : "e respondo pelo que entrego."}</span>
          </h2>
          <p className="mt-8 max-w-3xl text-[clamp(1.1rem,1.6vw,1.4rem)] leading-relaxed" style={sans}>
            {en
              ? "Full stack software engineer, 4+ years. At Aeon Tech, I proposed Corta-aí and built it as a team: a system for barbershops that reached a pilot: scheduling, WhatsApp, Pix billing and analytics. At Kaizen, as a partner until Nov 2026, I answered for Atrium's facial access, from registration to the door opening. As a volunteer, I am the lead developer of the Frente Trans Londrina platform."
              : "Engenheiro de software full stack, 4+ anos. Na Aeon Tech, propus o Corta-aí e o desenvolvi em time: um sistema para barbearias que chegou a piloto: agenda, WhatsApp, cobrança Pix e analytics. Na Kaizen, como sócio até nov/2026, respondi pelo acesso facial do Atrium, do cadastro à porta abrir. Como voluntário, sou o dev principal da plataforma da Frente Trans de Londrina."}
          </p>
          <ul aria-label={en ? "Where I work now" : "Onde atuo hoje"} className="mt-10 grid max-w-4xl grid-cols-2 gap-px md:grid-cols-4" style={{ background: `${pal.fg}1f`, border: `1px solid ${pal.fg}1f` }}>
            {NOW.map(([k, w, d]) => (
              <li key={k} className="flex flex-col gap-1.5 p-4" style={{ background: pal.bg }}>
                <span className={label} style={{ color: pal.a1 }}>{k}</span>
                <span className="text-[1.45rem] leading-none" style={display}>{w}</span>
                <span className="text-[13.5px] leading-snug" style={{ ...sans, color: pal.mute }}>{d}</span>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={120}>
          <dl className="lg:mt-9" style={{ borderBottom: `1px solid ${pal.fg}26` }}>
            {FACTS.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[7rem_1fr] gap-4 py-3.5" style={row(pal)}>
                <dt className={label} style={{ color: pal.mute }}>{k}</dt>
                <dd className="text-[15px] leading-snug" style={sans}>{v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>

      {/* ---------- proof: why hire, in numbers (all verified: résumé / LinkedIn) ---------- */}
      <div className="mt-16 grid grid-cols-2 gap-px lg:grid-cols-4" style={{ background: `${pal.fg}1f` }}>
        {PROOF.map((x, i) => (
          <Reveal key={x.n} delay={i * 70} style={{ background: pal.bg }} className="flex flex-col justify-between gap-4 p-5 md:p-7">
            <span className="block text-[clamp(3rem,6vw,5.6rem)] leading-[0.8]" style={{ ...display, color: i === 0 ? pal.a1 : pal.fg }}>{x.n}</span>
            <span className="text-[14px] leading-snug md:text-[15px]" style={{ ...sans, color: pal.mute }}>{x.l}</span>
          </Reveal>
        ))}
      </div>

      {/* ---------- results: the work comes right after who and how much ---------- */}
      <Reveal className="mt-24 md:mt-32">
        <p className={label} style={{ color: pal.a2 }}>{en ? "Results and delivery" : "Resultados e entregas"}</p>
        <h2 className="mt-3 max-w-4xl text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.86]" style={display}>{en ? "Selected work." : "Trabalho selecionado."}</h2>
      </Reveal>
      <ol className="mt-8" style={{ borderBottom: `1px solid ${pal.fg}26` }}>
        {CASES.map((c, i) => (
          <li key={c.n} style={row(pal)}>
            <PortalLink pal={pal} href={`${base}/casos/${SLUGS[i]}`} title={c.t} kicker={`${en ? "Case" : "Caso"} ${c.n} / 03`} cursor={en ? "see case" : "ver caso"}
              className="s-row group relative grid items-baseline gap-2 py-6 md:grid-cols-[4rem_1fr_16rem_2rem] md:gap-6 md:py-8">
              <span className={label} style={{ color: pal.mute }}>{c.n}</span>
              <span>
                <span className="block text-[clamp(2.8rem,7vw,6rem)] leading-[0.84] transition-transform duration-500 group-hover:translate-x-2" style={display}>{c.t}</span>
                <span className="mt-3 block max-w-2xl text-[15px] leading-snug" style={{ ...sans, color: pal.mute }}>{RESULTS[i]}</span>
              </span>
              <span className={`${label} leading-loose`} style={{ color: pal.a2 }}>{META[i].fronts.join(" · ")}<br /><span style={{ color: pal.mute }}>{c.status}</span></span>
              <span aria-hidden className="s-arrow absolute right-0 top-6 text-2xl md:static">→</span>
            </PortalLink>
          </li>
        ))}
        <li style={row(pal)}>
          <a href={STOCKRUSH.href} target="_blank" rel="noreferrer" data-cursor={en ? "github ↗" : "github ↗"}
            className="s-row group relative grid items-baseline gap-2 py-6 md:grid-cols-[4rem_1fr_16rem_2rem] md:gap-6 md:py-8">
            <span className={label} style={{ color: pal.mute }}>04</span>
            <span>
              <span className="block text-[clamp(2.8rem,7vw,6rem)] leading-[0.84] transition-transform duration-500 group-hover:translate-x-2" style={display}>{STOCKRUSH.t}</span>
              <span className="mt-3 block max-w-2xl text-[15px] leading-snug" style={{ ...sans, color: pal.mute }}>{STOCKRUSH.r}</span>
            </span>
            <span className={`${label} leading-loose`} style={{ color: pal.a2 }}>{STOCKRUSH.tags[0]}<br /><span style={{ color: pal.mute }}>{STOCKRUSH.tags[1]} · GitHub</span></span>
            <span aria-hidden className="s-arrow s-out absolute right-0 top-6 text-2xl md:static">↗</span>
          </a>
        </li>
        <li style={row(pal)}>
          <a href={FRENTE.href} target="_blank" rel="noreferrer"
            className="s-row group relative grid items-baseline gap-2 py-6 md:grid-cols-[4rem_1fr_16rem_2rem] md:gap-6 md:py-8">
            <span className={label} style={{ color: pal.mute }}>05</span>
            <span>
              <span className="block text-[clamp(2.8rem,7vw,6rem)] leading-[0.84] transition-transform duration-500 group-hover:translate-x-2" style={display}>{FRENTE.t}</span>
              <span className="mt-3 block max-w-2xl text-[15px] leading-snug" style={{ ...sans, color: pal.mute }}>{FRENTE.r}</span>
            </span>
            <span className={`${label} leading-loose`} style={{ color: pal.a2 }}>{FRENTE.tags[0]}<br /><span style={{ color: pal.mute }}>{FRENTE.tags[1]}</span></span>
            <span aria-hidden className="s-arrow s-out absolute right-0 top-6 text-2xl md:static">↗</span>
          </a>
        </li>
      </ol>

      {/* ---------- criteria: the critical reading, each with its proof ---------- */}
      <Reveal className="mt-28 md:mt-36">
        <p className={label} style={{ color: pal.a2 }}>{en ? "Judgement" : "Critério"}</p>
        {/* DRAFT */}
        <h2 className="mt-3 max-w-4xl text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.86]" style={display}>{en ? "How decisions get made." : "Como as decisões são tomadas."}</h2>
        <p className="mt-5 max-w-2xl text-[16px] leading-relaxed" style={{ ...sans, color: pal.mute }}>
          {en
            ? "Before choosing a solution, I read the whole product: the problem, the business rule, the cost of running it and what needs to be proven. Each principle has a case as evidence."
            : "Antes de escolher a solução, leio o produto inteiro: o problema, a regra de negócio, o custo de operar e o que precisa ser provado. Cada critério tem um caso como evidência."}
        </p>
      </Reveal>
      <ol className="mt-10" style={{ borderBottom: `1px solid ${pal.fg}26` }}>
        {CRITERIA.map((k, i) => {
          const tag = k.c < 0 ? "stockrush" : CASES[k.c].t
          return (
            <li key={k.t} style={row(pal)}><Reveal delay={i * 60}>
              <div className="grid gap-3 py-7 md:grid-cols-[4rem_1fr_1fr] md:gap-8 md:py-8">
                <span className={label} style={{ color: pal.a1 }}>{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="block text-[clamp(1.7rem,2.6vw,2.4rem)] leading-none" style={display}>{k.t}</span>
                  <span className="mt-2 block text-[15px] leading-snug" style={{ ...sans, color: pal.mute }}>{k.d}</span>
                </span>
                <span className="text-[15px] leading-snug md:pt-1" style={sans}>
                  <span className={`${label} mb-1.5 block`} style={{ color: pal.a2 }}>{en ? "Evidence" : "Evidência"} · {tag}</span>
                  {k.proof.replace(/^[^:]+:\s*(.)/, (_, c: string) => c.toUpperCase())}
                </span>
              </div>
            </Reveal></li>
          )
        })}
      </ol>

      {/* ---------- skills ---------- */}
      <Reveal className="mt-28 md:mt-36">
        <p className={label} style={{ color: pal.a2 }}>{en ? "Skills" : "Competências"}</p>
      </Reveal>
      <div className="mt-8 grid grid-cols-2 gap-px lg:grid-cols-4" style={{ background: `${pal.fg}1f` }}>
        {SKILLS.map(([g, items], i) => (
          <Reveal key={g} delay={i * 70} style={{ background: pal.bg }} className="p-4 sm:p-6 md:p-7">
            <p className={label} style={{ color: pal.mute }}>{g}</p>
            <ul className="mt-4 space-y-1.5">
              {items.map((s) => <li key={s} className="text-[clamp(1.35rem,1.8vw,1.7rem)] leading-tight" style={display}>{s}</li>)}
            </ul>
          </Reveal>
        ))}
      </div>

      {/* ---------- the studio's other fronts: the profile beyond the product ---------- */}
      <Reveal className="mt-28 md:mt-36">
        <p className={label} style={{ color: pal.a2 }}>{en ? "Beyond the product" : "Além do produto"}</p>
        {/* DRAFT */}
        <h2 className="mt-3 max-w-4xl text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.86]" style={display}>{en ? "The questions that run through the work." : "As perguntas que atravessam o trabalho."}</h2>
        <p className="mt-5 max-w-2xl text-[16px] leading-relaxed" style={{ ...sans, color: pal.mute }}>
          {en
            ? "Seven lab notes and eight essays, from AI architecture to the history of information in Brazil. The themes come back from one text to another: each thread below links the texts where the same question appears. The texts are in Portuguese."
            : "Sete notas de laboratório e oito ensaios, de arquitetura de IA à história da informação no Brasil. Os temas voltam de um texto para outro: cada fio abaixo liga os textos em que uma mesma pergunta aparece."}
        </p>
      </Reveal>
      <Reveal><Threads pal={pal} /></Reveal>
      <div className="mt-20 grid gap-px sm:grid-cols-2 lg:grid-cols-4" style={{ background: `${pal.fg}1f` }}>
        {fronts.map((f, i) => (
          <Reveal key={f.k} delay={i * 80} style={{ background: pal.bg }}>
            <GoLink pal={pal} href={f.href} title={f.k.toUpperCase()} kicker={f.n} className="s-row s-tile group flex h-full sm:min-h-[14rem] flex-col justify-between gap-6 p-6 md:p-7">
              <span className={label} style={{ color: pal.mute }}>{f.n}</span>
              <span>
                <span className="block text-[clamp(2.2rem,3.4vw,3.2rem)] leading-none " style={display}>{f.k.toUpperCase()} <span className="s-arrow">→</span></span>
                <span className="mt-3 block text-[15px] leading-snug" style={{ ...sans, color: pal.mute }}>{f.d}</span>
              </span>
            </GoLink>
          </Reveal>
        ))}
        <Reveal delay={fronts.length * 80} style={{ background: pal.bg }} className="flex sm:min-h-[14rem] flex-col justify-between gap-6 p-6 md:p-7">
          <span className={label} style={{ color: pal.mute }}>UTFPR · Aeon Tech</span>
          <span>
            <span className="block text-[clamp(2.2rem,3.4vw,3.2rem)] leading-none" style={display}>{en ? "LEADERSHIP" : "LIDERANÇA"}</span>
            <span className="mt-3 block text-[15px] leading-snug" style={{ ...sans, color: pal.mute }}>
              {en
                ? "President of the university's student union (2022–2023) and of the computing students' association (2021–2022). Technical mentoring of an intern, with a development plan and 1:1s."
                : "Presidência do DCE (2022–2023) e do diretório de computação (2021–2022). Mentoria técnica de um estagiário, com PDI e 1:1."}
            </span>
          </span>
        </Reveal>
      </div>

      {/* ---------- direction ---------- */}
      <Reveal className="mt-20 flex flex-wrap items-end justify-between gap-6 pt-8" style={row(pal)}>
        <p className="max-w-2xl text-[clamp(1.1rem,1.6vw,1.4rem)] leading-relaxed" style={sans}>
          {en ? "If your product needs someone who delivers end to end, let’s talk." : "Se o seu produto precisa de alguém que entregue de ponta a ponta, vamos conversar."}
        </p>
        <GoLink pal={pal} href={`${base}/estudio`} title={en ? "STUDIO" : "ESTÚDIO"} kicker={en ? "How the work happens" : "Como o trabalho acontece"} className={`${label} s-link`} style={{ color: pal.fg }}>
          {en ? "Studio: method, tools and résumé →" : "Estúdio: método, ferramentas e currículo →"}
        </GoLink>
      </Reveal>
    </section>
  )
}
