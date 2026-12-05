// PROTOTYPE — the index under the eye. The home is the piece; this is the way out of it for whoever wants to evaluate
// fast, and the map of the studio: selected work (each row is a portal to its case) and the four fronts. Counts come
// from the content folders (content/laboratory, content/essays). Copy marked DRAFT waits for the owner's approval.

"use client"

import Link from "next/link"
import type { Palette } from "../palettes"
import { CASES } from "./sections"
import { Reveal } from "./reveal"
import { CASE_META, PortalLink, SLUGS, display, label, sans, useBase } from "./studio"

export function HomeIndex({ pal, id }: { pal: Palette; id?: string }) {
  const base = useBase()
  const locale = base.split("/")[1] ?? "pt-BR"
  // DRAFT descriptions
  const fronts = [
    { k: "Engenharia", n: "3 casos", d: "Produtos em produção: SaaS para barbearias, acesso facial, plataforma de áudio.", href: `${base}/casos/${SLUGS[0]}`, inner: true },
    { k: "Laboratório", n: "7 notas", d: "Notas técnicas: Claude Code, segundo cérebro, animação no terminal.", href: `/${locale}/laboratorio` },
    { k: "Ensaios", n: "8 textos", d: "Tecnologia e cultura, da lan house ao feed.", href: `/${locale}/ensaios` },
    { k: "Som", n: "SAERIX", d: "DJ e compositor: do piano e da partitura à pista.", href: `/${locale}/saerix` },
  ]
  return (
    <section id={id} className="relative px-5 py-24 md:px-12 md:py-32" style={{ background: pal.bg, color: pal.fg, borderTop: `1px solid ${pal.fg}1f` }}>
      <Reveal>
        <p className={label} style={{ color: pal.a2 }}>Trabalho selecionado</p>
      </Reveal>
      <ol className="mt-8" style={{ borderBottom: `1px solid ${pal.fg}26` }}>
        {CASES.map((c, i) => (
          <li key={c.n} style={{ borderTop: `1px solid ${pal.fg}26` }}>
            <PortalLink pal={pal} href={`${base}/casos/${SLUGS[i]}`} title={c.t} kicker={`Caso ${c.n} / 03`}
              className="group relative grid items-baseline gap-2 py-6 md:grid-cols-[4rem_1fr_18rem_2rem] md:gap-6 md:py-8">
              <span className={label} style={{ color: pal.mute }}>{c.n}</span>
              <span>
                <span className="block text-[clamp(2.8rem,7vw,6rem)] leading-[0.84] transition-transform duration-500 group-hover:translate-x-2" style={display}>{c.t}</span>
                <span className="mt-2 block max-w-xl text-[15px] leading-snug" style={{ ...sans, color: pal.mute }}>{c.d}</span>
              </span>
              <span className={`${label} leading-loose`} style={{ color: pal.a2 }}>{CASE_META[i].fronts.join(" · ")}<br /><span style={{ color: pal.mute }}>{c.status}</span></span>
              <span aria-hidden className="hidden text-2xl transition-transform duration-500 group-hover:translate-x-1 md:block" style={{ color: pal.a1 }}>→</span>
            </PortalLink>
          </li>
        ))}
      </ol>

      <Reveal className="mt-24">
        <p className={label} style={{ color: pal.a2 }}>Frentes do estúdio</p>
        {/* DRAFT */}
        <h2 className="mt-3 max-w-4xl text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.86]" style={display}>ENGENHARIA É UMA DAS FRENTES.</h2>
      </Reveal>
      <div className="mt-10 grid gap-px sm:grid-cols-2 lg:grid-cols-4" style={{ background: `${pal.fg}1f` }}>
        {fronts.map((f, i) => (
          <Reveal key={f.k} delay={i * 80} style={{ background: pal.bg }}>
            <Link href={f.href} className="group flex h-full min-h-[15rem] flex-col justify-between p-6 md:p-7">
              <span className={label} style={{ color: pal.mute }}>{f.n}</span>
              <span>
                <span className="block text-[clamp(2.2rem,3.4vw,3.2rem)] leading-none transition-transform duration-500 group-hover:translate-x-1" style={display}>{f.k.toUpperCase()} <span style={{ color: pal.a1 }}>→</span></span>
                <span className="mt-3 block text-[15px] leading-snug" style={{ ...sans, color: pal.mute }}>{f.d}</span>
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
      <Link href={`${base}/estudio`} className={`${label} mt-10 inline-block underline decoration-1 underline-offset-4`} style={{ color: pal.fg }}>Estúdio: como o trabalho acontece, ferramentas e currículo →</Link>
    </section>
  )
}
