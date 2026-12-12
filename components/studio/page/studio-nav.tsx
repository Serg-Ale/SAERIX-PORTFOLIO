// PROTOTYPE — the studio's navigation, the same on every page.
// Bar: the name; primary items (Trabalho, Estúdio); after a rule, the other fronts in a quieter voice (Laboratório,
// Ensaios, Som); Menu; Falar comigo. On the home page the bar is transparent and the name waits until the hero's own
// name has scrolled away. Phone: name + Menu.
// Menu: a full-screen index that drops in with the scan line on its lower edge. Work and the studio in big type, the
// other fronts smaller with what they hold, and a preview on the right that follows the pointer. Every item leaves
// through the scan-line transition (the menu closes behind the panel). Esc closes; focus moves in and back.

"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import type { Palette } from "../palettes"
import { MotionToggle } from "../motion-toggle"
import { casesFor } from "./sections"
import { GoLink, OTHER_FRONTS, SLUGS, display, label, langOf, localeOf, sans, useBase } from "./studio"

type Item = { k: string; num: string; title: string; kicker: string; href: string; note: string; img?: string; big: boolean }

function useItems(base: string): { work: Item[]; studio: Item; others: Item[] } {
  const locale = localeOf(base)
  const en = langOf(base) === "en"
  return {
    work: casesFor(langOf(base)).map((c, i) => ({ k: c.t, num: c.n, title: c.t, kicker: `${en ? "Case" : "Caso"} ${c.n} / 03`, href: `${base}/casos/${SLUGS[i]}`, note: c.d, img: c.img, big: true })),
    studio: en
      ? { k: "Studio", num: "—", title: "STUDIO", kicker: "How the work happens", href: `${base}/estudio`, note: "200 buyers, 50 units, not one oversold: the live proof, the method, the tools and the résumé.", big: true }
      : { k: "Estúdio", num: "—", title: "ESTÚDIO", kicker: "Como o trabalho acontece", href: `${base}/estudio`, note: "200 compradores, 50 unidades, nenhuma vendida a mais: a prova ao vivo, o método, as ferramentas e o currículo.", big: true },
    others: OTHER_FRONTS(locale).map((f) => ({ k: f.k, num: f.n, title: f.k.toUpperCase(), kicker: f.n, href: f.href, note: f.d, big: false })),
  }
}

// the same page in the other language, leaving through the scan line
function LangSwitch({ pal, className, onCovered }: { pal: Palette; className?: string; onCovered?: () => void }) {
  const base = useBase()
  const path = usePathname() ?? base
  const en = langOf(base) === "en"
  const to = (en ? "/pt-BR" : "/en") + (path.replace(/^\/(en|pt-BR)(?=\/|$)/, "") || "")
  return (
    <GoLink pal={pal} href={to} title={en ? "PORTUGUÊS" : "ENGLISH"} kicker={en ? "Idioma" : "Language"} onCovered={onCovered} cursor={en ? "português" : "english"}
      className={`${label} s-nav ${className ?? ""}`} style={{ color: pal.fg }}>
      <span aria-hidden>{en ? "PT" : "EN"}</span><span className="sr-only">{en ? "Ver em português" : "View in English"}</span>
    </GoLink>
  )
}

export function StudioNav({ pal, current, home = false, skip = true }: { pal: Palette; current?: string; home?: boolean; skip?: boolean | string }) {
  const base = useBase()
  const en = langOf(base) === "en"
  const { studio, others } = useItems(base)
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(!home)
  useEffect(() => {
    if (!home) return
    const on = () => setSolid(scrollY > innerHeight * 0.6)
    on()
    addEventListener("scroll", on, { passive: true })
    return () => removeEventListener("scroll", on)
  }, [home])
  const toWork = (e: React.MouseEvent) => {
    if (!home) return
    e.preventDefault()
    document.getElementById("index")?.scrollIntoView({ behavior: "smooth" })
  }
  const toContact = (e: React.MouseEvent) => {
    e.preventDefault()
    document.getElementById(home ? "contact" : "contato")?.scrollIntoView({ behavior: "smooth" })
  }
  // the phone's bottom bar takes the page's bottom padding with it, so the footer is never hidden behind it
  useEffect(() => {
    document.documentElement.classList.add("has-tabbar")
    return () => document.documentElement.classList.remove("has-tabbar")
  }, [])
  const skipTo = typeof skip === "string" ? skip : "conteudo"
  const item = "s-nav transition-opacity duration-300 hover:opacity-100"
  const on = (k: string) => ({ opacity: current === k ? 1 : 0.62, textDecoration: current === k ? "underline" : "none", textUnderlineOffset: 6 })
  return (
    <>
      {skip && <a href={`#${skipTo}`} className="s-skip" onClick={() => focusTarget(skipTo)}>{en ? "Skip to content" : "Pular para o conteúdo"}</a>}
      <header className="fixed inset-x-0 top-0 z-[70] flex h-14 items-center justify-between gap-4 px-5 transition-[border-color] duration-500 md:px-12"
        style={{ background: solid ? `${pal.bg}e0` : `linear-gradient(to bottom, ${pal.bg} 0%, ${pal.bg}b3 60%, transparent 100%)`, backdropFilter: solid ? "blur(10px)" : "none", borderBottom: `1px solid ${solid ? `${pal.fg}1f` : "transparent"}`, color: pal.fg }}>
        <GoLink pal={pal} href={base} title="SÉRGIO ALEXANDRE" kicker={en ? "Home" : "Início"} cursor={en ? "home" : "início"} className="inline-flex min-h-11 shrink-0 items-center text-xl leading-none transition-opacity duration-500" style={{ ...display, opacity: home && !solid ? 0 : 1, pointerEvents: home && !solid ? "none" : "auto" }}>SÉRGIO ALEXANDRE</GoLink>
        <nav aria-label={en ? "Main" : "Principal"} className="hidden items-center gap-6 lg:flex">
          {home
            ? <a href="#index" onClick={toWork} className={`${label} ${item}`} style={on("trabalho")}>{en ? "Work" : "Trabalho"}</a>
            : <GoLink pal={pal} href={`${base}#index`} title={en ? "WORK" : "TRABALHO"} kicker={en ? "Selected work" : "Trabalho selecionado"} className={`${label} ${item}`} style={on("trabalho")}>{en ? "Work" : "Trabalho"}</GoLink>}
          <GoLink pal={pal} href={studio.href} title={studio.title} kicker={studio.kicker} className={`${label} ${item}`} style={on("estudio")}>{studio.k}</GoLink>
          <span aria-hidden className="h-4 w-px" style={{ background: `${pal.fg}40` }} />
          {others.map((o) => (
            <GoLink key={o.k} pal={pal} href={o.href} title={o.title} kicker={o.kicker} className={`${label} ${item} normal-case tracking-[0.08em]`} style={current && o.href.endsWith(`/${current}`) ? on(current) : { opacity: 0.5 }}>{o.k}</GoLink>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          <LangSwitch pal={pal} className="hidden min-h-11 items-center px-2 opacity-70 transition-opacity hover:opacity-100 sm:inline-flex" />
          <MotionToggle pal={pal} en={en} compact />
          <button onClick={() => setOpen(true)} aria-expanded={open} aria-controls="studio-menu" data-cursor="menu" className={`${label} group flex min-h-11 items-center gap-2.5 px-2`} style={{ color: pal.fg }}>
            <span aria-hidden className="flex w-5 flex-col gap-[5px]"><i className="block h-px w-full transition-transform duration-300 group-hover:translate-x-0.5" style={{ background: pal.fg }} /><i className="block h-px w-3/5 transition-[width] duration-300 group-hover:w-full" style={{ background: pal.fg }} /></span>
            Menu
          </button>
          <a href="#contato" onClick={toContact} data-cursor={en ? "contact ↓" : "contato ↓"} className={`${label} s-btn hidden px-4 py-2 font-bold sm:inline-block`} style={{ color: pal.bg }}>{en ? "Get in touch" : "Falar comigo"}</a>
        </div>
      </header>
      {/* phone: the four things a visitor comes for, in thumb reach (the header holds only the name and the menu) */}
      <nav aria-label={en ? "Shortcuts" : "Atalhos"} className="fixed inset-x-0 bottom-0 z-[70] grid grid-cols-4 md:hidden"
        style={{ background: `${pal.bg}f2`, backdropFilter: "blur(10px)", borderTop: `1px solid ${pal.fg}26`, paddingBottom: "env(safe-area-inset-bottom, 0px)", color: pal.fg }}>
        {home
          ? <a href="#index" onClick={toWork} className={tab}><TabIcon d={ICONS.work} />{en ? "Work" : "Trabalho"}</a>
          : <GoLink pal={pal} href={`${base}#index`} title={en ? "WORK" : "TRABALHO"} kicker={en ? "Selected work" : "Trabalho selecionado"} className={tab}><TabIcon d={ICONS.work} />{en ? "Work" : "Trabalho"}</GoLink>}
        <GoLink pal={pal} href={studio.href} title={studio.title} kicker={studio.kicker} className={tab} style={current === "estudio" ? { color: pal.a1 } : undefined}><TabIcon d={ICONS.studio} />{studio.k}</GoLink>
        <a href="#contato" onClick={toContact} className={tab}><TabIcon d={ICONS.contact} />{en ? "Contact" : "Contato"}</a>
        <button type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="studio-menu" className={tab}><TabIcon d={ICONS.menu} />Menu</button>
      </nav>
      <StudioMenu pal={pal} open={open} onClose={() => setOpen(false)} current={current} />
    </>
  )
}

// the hash scrolls to the target; this also moves keyboard focus there, so the next Tab continues from it
const focusTarget = (id: string) => {
  const el = document.getElementById(id)
  if (!el) return
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1")
  el.focus({ preventScroll: true })
}
const tab = "flex min-h-14 flex-col items-center justify-center gap-1 font-mono text-[11px] uppercase tracking-[0.08em]"
const ICONS = {
  work: "M4 5h16v14H4zM4 10h16M9 5v14",
  studio: "M4 5h16v14H4zM8 10l3 2-3 2M13 15h4",
  contact: "M4 6h16v12H4zM4 7l8 6 8-6",
  menu: "M4 7h16M4 12h16M4 17h16",
}
const TabIcon = ({ d }: { d: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
)

function StudioMenu({ pal, open, onClose, current }: { pal: Palette; open: boolean; onClose: () => void; current?: string }) {
  const base = useBase()
  const en = langOf(base) === "en"
  const { work, studio, others } = useItems(base)
  const all = [...work, studio, ...others]
  const [hover, setHover] = useState(0)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const opener = useRef<Element | null>(null)
  useEffect(() => {
    if (!open) return
    opener.current = document.activeElement
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = "hidden"
    const t = setTimeout(() => closeBtn.current?.focus(), 50)
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    addEventListener("keydown", onKey)
    return () => {
      clearTimeout(t)
      html.style.overflow = prev
      removeEventListener("keydown", onKey)
      ;(opener.current as HTMLElement | null)?.focus?.()
    }
  }, [open, onClose])

  const ease = "cubic-bezier(.76,0,.24,1)"
  const stagger = (i: number): React.CSSProperties => ({
    opacity: open ? 1 : 0,
    transform: open ? "none" : "translateY(24px)",
    transition: open ? `opacity 500ms ${260 + i * 55}ms ease, transform 700ms ${260 + i * 55}ms ${ease}` : "opacity 150ms ease, transform 0s 600ms",
  })
  const row = (it: Item, i: number) => (
    <li key={it.k} style={stagger(i)} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)}>
      <GoLink pal={pal} href={it.href} title={it.title} kicker={it.kicker} onCovered={onClose} cursor={it.big && it.num !== "—" ? (en ? "see case" : "ver caso") : undefined}
        className={`group flex py-1.5 md:py-1 ${it.big ? "items-baseline gap-4" : "flex-col-reverse gap-1"}`} style={{ color: pal.fg }}>
        <span className={`${label} shrink-0 ${it.big ? "w-14" : "w-auto"}`} style={{ color: hover === i ? pal.a1 : pal.mute }}>{it.num}</span>
        <span className={`${it.big ? "text-[clamp(2.6rem,6.4vw,5.6rem)]" : "text-[clamp(1.9rem,3.6vw,3rem)]"} leading-[0.9] transition-transform duration-500 group-hover:translate-x-2`}
          style={{ ...display, opacity: it.big ? 1 : 0.72, textDecoration: current && it.href.endsWith(`/${current}`) ? "underline" : "none", textUnderlineOffset: 8, textDecorationThickness: 2 }}>{it.title}</span>
      </GoLink>
    </li>
  )
  const pv = all[hover] ?? all[0]
  return (
    <div id="studio-menu" role="dialog" aria-modal="true" aria-label="Menu" inert={!open || undefined}
      className="fixed inset-0 z-[80] overflow-y-auto"
      style={{
        background: pal.bg, color: pal.fg, transform: open ? "none" : "translateY(-100%)", visibility: open ? "visible" : "hidden",
        transition: open ? `transform 760ms ${ease}` : `transform 620ms ${ease}, visibility 0s 620ms`,
      }}>
      {/* the scan line rides the lower edge as the menu drops */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 bottom-0 h-[2px]" style={{ background: pal.a1, boxShadow: `0 0 24px 2px ${pal.a1}` }} />
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-30" style={{ backgroundImage: `radial-gradient(${pal.fg}2e 1px, transparent 1px)`, backgroundSize: "18px 18px" }} />
      <div className="relative flex h-14 items-center justify-between px-5 md:px-12" style={{ borderBottom: `1px solid ${pal.fg}1f` }}>
        <span className="whitespace-nowrap text-xl leading-none" style={display}>SÉRGIO ALEXANDRE</span>
        <span className="flex items-center gap-1 sm:gap-2">
          <LangSwitch pal={pal} onCovered={onClose} className="inline-flex min-h-11 items-center px-2" />
          <span className="sm:hidden"><MotionToggle pal={pal} en={en} compact /></span>
          <span className="hidden sm:inline-block"><MotionToggle pal={pal} en={en} /></span>
          <button ref={closeBtn} onClick={onClose} data-cursor={en ? "close" : "fechar"} className={`${label} s-nav inline-flex min-h-11 items-center whitespace-nowrap px-2`} style={{ color: pal.fg }}>{en ? "Close ✕" : "Fechar ✕"}</button>
        </span>
      </div>
      <div className="relative grid gap-10 px-5 pb-12 pt-8 md:px-12 lg:grid-cols-12 lg:pt-12">
        <nav aria-label={en ? "Studio index" : "Índice do estúdio"} className="lg:col-span-7">
          <p className={label} style={{ ...stagger(0), color: pal.a2 }}>{en ? "Work" : "Trabalho"}</p>
          <ul className="mt-3">{work.map((w, i) => row(w, i))}</ul>
          <ul className="mt-6" style={{ borderTop: `1px solid ${pal.fg}1f`, paddingTop: "1.25rem" }}>{row(studio, work.length)}</ul>
          <p className={`${label} mt-10`} style={{ ...stagger(work.length + 1), color: pal.a2 }}>{en ? "The studio’s other fronts" : "Outras frentes do estúdio"}</p>
          <ul className="mt-3 grid sm:grid-cols-3 sm:gap-6">{others.map((o, i) => row(o, work.length + 1 + i))}</ul>
        </nav>
        {/* preview: what is behind the item under the pointer */}
        <aside className="hidden lg:col-span-5 lg:block" style={stagger(2)}>
          <div className="sticky top-8">
            <div className="relative aspect-[4/3] overflow-hidden" style={{ border: `1px solid ${pal.fg}33` }}>
              {all.filter((a) => a.img).map((a) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={a.k} src={a.img} alt="" className="absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700"
                  style={{ opacity: pv.img === a.img ? 0.9 : 0, transform: pv.img === a.img ? "scale(1)" : "scale(1.06)" }} />
              ))}
              <div className="absolute inset-0 grid place-items-center p-8 text-center transition-opacity duration-500" style={{ opacity: pv.img ? 0 : 1 }}>
                <span className="text-[clamp(3rem,6vw,6rem)] leading-[0.85]" style={{ ...display, color: pal.fg }}>{pv.title}</span>
              </div>
            </div>
            <p className={`${label} mt-4`} style={{ color: pal.a2 }}>{pv.kicker}</p>
            <p className="mt-2 max-w-md text-[16px] leading-snug" style={{ ...sans, color: pal.mute }}>{pv.note}</p>
          </div>
        </aside>
      </div>
    </div>
  )
}
