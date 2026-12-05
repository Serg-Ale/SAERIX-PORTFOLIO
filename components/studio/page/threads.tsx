// The depth of the studio in one piece: the 15 published texts (7 lab notes, 8 essays) on a ring, and the threads
// that run through them drawn as chords. Picking a thread lights its texts and shows one sentence the owner already
// published on it (quotes are verbatim from content/laboratory and content/essays). Mirrors how Mneme, his notes vault,
// is organised: by relations, not folders. Threads cycle on their own until the visitor picks one; with reduced motion
// they stay put. Only opacity changes.

"use client"

import { useEffect, useRef, useState } from "react"
import type { Palette } from "../palettes"
import { GoLink, display, label, langOf, sans, useBase } from "./studio"

type Text = { s: string; t: string; kind: "lab" | "ens" }
const TEXTS: Text[] = [
  { s: "como-trabalho-com-claude-code", t: "Como trabalho com o Claude Code", kind: "lab" },
  { s: "generalizar-cedo-demais", t: "Generalizar cedo demais", kind: "lab" },
  { s: "matrix-rain-terminal-animation", t: "Matrix Rain", kind: "lab" },
  { s: "mneme-segundo-cerebro", t: "Mneme: um segundo cérebro", kind: "lab" },
  { s: "nada-fica-do-jeito-que-veio", t: "Nada fica do jeito que veio", kind: "lab" },
  { s: "o-codigo-virou-a-parte-que-menos-importa", t: "O código virou a parte que menos importa", kind: "lab" },
  { s: "sistema-ao-redor-do-modelo", t: "O sistema ao redor do modelo", kind: "lab" },
  { s: "a-captura-imaginacao", t: "A captura da imaginação", kind: "ens" },
  { s: "a-guerra-tela-azul-politica", t: "A guerra é a tela azul da política", kind: "ens" },
  { s: "chip-pc-lan-house", t: "Chip, PC e lan house", kind: "ens" },
  { s: "do-celular-ao-feed", t: "Do celular ao feed", kind: "ens" },
  { s: "do-jornal-a-tv", t: "Do jornal à TV", kind: "ens" },
  { s: "heroi-dragao-abismo-ruido-humano", t: "O herói, o dragão e o abismo", kind: "ens" },
  { s: "tres-revolucoes-antes-da-nossa", t: "Três revoluções antes da nossa", kind: "ens" },
  { s: "vida-nao-tem-pause", t: "Um manual incompleto da vida adulta", kind: "ens" },
]

// q is verbatim from the text at TEXTS[from]
const THREADS: { k: string; q: string; from: number; texts: number[] }[] = [
  { k: "O sistema por trás", q: "Diante de qualquer coisa complexa, a minha primeira pergunta não é “como eu faço isso”. É “qual é o sistema que produz isso”.", from: 1, texts: [1, 6, 8, 13] },
  { k: "IA como engenharia", q: "O modelo sozinho não é o produto. O sistema ao redor dele é.", from: 6, texts: [6, 0, 5, 7] },
  { k: "Informação e poder", q: "Ao longo da história, o tempo entre “algo acontece” e “alguém distante fica sabendo” só diminuiu. Em cada etapa, alguém controlava essa passagem.", from: 11, texts: [11, 9, 10, 8] },
  { k: "Atenção e imaginação", q: "Quem captura a imaginação captura o futuro antes que ele seja construído.", from: 7, texts: [7, 10, 12, 14] },
  { k: "Aprender construindo", q: "Eu aprendo construindo, não decorando.", from: 3, texts: [3, 5, 2, 4] },
  { k: "Autonomia", q: "Ferramenta que deixa a resposta ser sim ganha de ferramenta fechada, mesmo quando a fechada é mais polida.", from: 4, texts: [4, 2, 3, 9] },
]

// English edition: thread names and the quotes translated (the texts themselves are in Portuguese)
const THREADS_EN: { k: string; q: string }[] = [
  { k: "The system behind", q: "Faced with anything complex, my first question is not “how do I do this”. It is “what is the system that produces this”." },
  { k: "AI as engineering", q: "The model alone is not the product. The system around it is." },
  { k: "Information and power", q: "Throughout history, the time between “something happens” and “someone far away finds out” has only shrunk. At every stage, someone controlled that passage." },
  { k: "Attention and imagination", q: "Whoever captures the imagination captures the future before it is built." },
  { k: "Learning by building", q: "I learn by building, not by memorising." },
  { k: "Autonomy", q: "A tool that lets the answer be yes beats a closed tool, even when the closed one is more polished." },
]

// ring geometry: lab notes on the left arc, essays on the right
const W = 720, H = 440, CX = W / 2, CY = H / 2, R = 185
const pos = TEXTS.map((x, i) => {
  const lab = TEXTS.filter((t) => t.kind === "lab").length
  const j = x.kind === "lab" ? i : i - lab
  const n = x.kind === "lab" ? lab : TEXTS.length - lab
  const a0 = x.kind === "lab" ? (115 * Math.PI) / 180 : (-65 * Math.PI) / 180
  const a = a0 + (j / (n - 1)) * ((130 * Math.PI) / 180)
  return { x: Math.round((CX + Math.cos(a) * R) * 10) / 10, y: Math.round((CY + Math.sin(a) * R) * 10) / 10, left: Math.cos(a) < 0 }
})
const chord = (a: number, b: number) => {
  const p = pos[a], q = pos[b]
  const r1 = (v: number) => v.toFixed(1)
  return `M${r1(p.x)},${r1(p.y)} Q${r1(CX + ((p.x + q.x) / 2 - CX) * 0.25)},${r1(CY + ((p.y + q.y) / 2 - CY) * 0.25)} ${r1(q.x)},${r1(q.y)}`
}
const pairs = (ix: number[]) => ix.flatMap((a, i) => ix.slice(i + 1).map((b) => [a, b] as const))

export function Threads({ pal }: { pal: Palette }) {
  const base = useBase()
  const en = langOf(base) === "en"
  const [a, setA] = useState(0)
  const held = useRef(false)
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const id = setInterval(() => { if (!held.current) setA((v) => (v + 1) % THREADS.length) }, 6000)
    return () => clearInterval(id)
  }, [])
  const pick = (i: number) => { held.current = true; setA(i) }
  const th = en ? { ...THREADS[a], ...THREADS_EN[a] } : THREADS[a]
  const on = new Set(th.texts)
  const href = (x: Text) => `${base}/${x.kind === "lab" ? "laboratorio" : "ensaios"}/${x.s}`

  return (
    <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
      <div>
        <div role="tablist" aria-label={en ? "Threads between the texts" : "Fios entre os textos"} className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0" style={{ borderTop: `1px solid ${pal.fg}26` }}>
          {THREADS.map((t, i) => (
            <button key={t.k} role="tab" aria-selected={i === a} onClick={() => pick(i)} onMouseEnter={() => pick(i)} onFocus={() => pick(i)}
              className="flex shrink-0 items-baseline gap-4 py-3 text-left lg:py-3.5" style={{ borderBottom: `1px solid ${pal.fg}26` }}>
              <span className={label} style={{ color: i === a ? pal.a1 : pal.mute }}>{String(i + 1).padStart(2, "0")}</span>
              <span className="whitespace-nowrap text-[clamp(1.5rem,2.4vw,2.2rem)] leading-none transition-opacity duration-300" style={{ ...display, opacity: i === a ? 1 : 0.42 }}>{en ? THREADS_EN[i].k : t.k}</span>
            </button>
          ))}
        </div>
        <figure key={a} className="mt-8" aria-live="polite">
          <blockquote className="text-[clamp(1.25rem,2vw,1.75rem)] leading-snug" style={sans}>“{th.q}”</blockquote>
          <figcaption className={`${label} mt-4`} style={{ color: pal.mute }}>
            {en ? "from" : "de"} <GoLink pal={pal} href={href(TEXTS[th.from])} title={TEXTS[th.from].t.toUpperCase()} kicker={TEXTS[th.from].kind === "lab" ? "Laboratório" : "Ensaio"} className="underline decoration-1 underline-offset-4" style={{ color: pal.fg }}>{TEXTS[th.from].t}</GoLink>{en ? " · in Portuguese" : ""}
          </figcaption>
          <ul className="mt-6 space-y-2">
            {th.texts.filter((i) => i !== th.from).map((i) => (
              <li key={i} className="text-[15px]" style={sans}>
                <span className={`${label} mr-3`} style={{ color: TEXTS[i].kind === "lab" ? pal.a2 : pal.mute }}>{TEXTS[i].kind === "lab" ? "Lab" : en ? "Essay" : "Ensaio"}</span>
                <GoLink pal={pal} href={href(TEXTS[i])} title={TEXTS[i].t.toUpperCase()} kicker={TEXTS[i].kind === "lab" ? "Laboratório" : "Ensaio"} className="hover:underline">{TEXTS[i].t} →</GoLink>
              </li>
            ))}
          </ul>
        </figure>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="order-first mx-auto w-full max-w-[34rem] lg:order-none lg:max-w-none" role="img" aria-label={en ? `Map of the 15 texts; the thread “${th.k}” links ${th.texts.length} of them` : `Mapa dos 15 textos; o fio “${th.k}” liga ${th.texts.length} deles`}>
        <circle cx={CX} cy={CY} r={R} fill="none" stroke={pal.fg} strokeOpacity={0.12} />
        {THREADS.map((t, i) => (
          <g key={t.k} style={{ opacity: i === a ? 1 : 0.07, transition: "opacity .6s ease" }}>
            {pairs(t.texts).map(([p, q]) => <path key={`${p}-${q}`} d={chord(p, q)} fill="none" stroke={i === a ? pal.a1 : pal.fg} strokeWidth={i === a ? 1.4 : 1} />)}
          </g>
        ))}
        {TEXTS.map((x, i) => (
          <g key={x.s} style={{ opacity: on.has(i) ? 1 : 0.38, transition: "opacity .5s ease" }}>
            <circle cx={pos[i].x} cy={pos[i].y} r={on.has(i) ? 5 : 3.2} fill={on.has(i) ? pal.a1 : x.kind === "lab" ? pal.a2 : pal.fg} />
            <text x={pos[i].x + (pos[i].left ? -12 : 12)} y={pos[i].y + 3.5} textAnchor={pos[i].left ? "end" : "start"} fontSize={13}
              className="hidden sm:inline" fill={on.has(i) ? pal.fg : pal.mute} style={{ fontFamily: "var(--font-geist-mono), monospace", opacity: on.has(i) ? 1 : 0, transition: "opacity .5s ease" }}>
              {x.t.length > 26 ? x.t.slice(0, 25) + "…" : x.t}
            </text>
          </g>
        ))}
        <text x={CX - R - 18} y={CY - R + 4} textAnchor="end" fontSize={11} letterSpacing={2.4} fill={pal.a2} style={{ fontFamily: "var(--font-geist-mono), monospace" }}>{en ? "LABORATORY · 7" : "LABORATÓRIO · 7"}</text>
        <text x={CX + R + 18} y={CY - R + 4} fontSize={11} letterSpacing={2.4} fill={pal.mute} style={{ fontFamily: "var(--font-geist-mono), monospace" }}>{en ? "ESSAYS · 8" : "ENSAIOS · 8"}</text>
      </svg>
    </div>
  )
}
