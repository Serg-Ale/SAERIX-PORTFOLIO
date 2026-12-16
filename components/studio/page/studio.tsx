// The site cut into pages, studio-style. Each page has its own job and its own "wow":
//   home     = the piece (immersion: the eye) + an index of work by front + contact
//   /casos/x = revelation (a full-screen X-ray), then a case written to be read: what, why/how, what was guaranteed
//   /estudio = proof (the Stockrush race, live), how the work is done, tools, credentials, CV
//   /bastidores = the black hole (hidden, like a studio's "backstage"): what gets built when nobody asked
// Visual language: the SCAN LINE. It separates surface from system in the X-ray, and it is also how every page change
// happens: a panel crosses the screen with the line on its edge, the destination decodes in glyphs, and the line keeps
// going to reveal the new page. From the eye's portals the panel grows out of the portal instead, then sweeps away.
// This file: shared data, the transition engine, links and the footer. The menu lives in studio-nav.tsx.

"use client"

import { usePathname, useRouter } from "next/navigation"
import { useCallback, useEffect } from "react"
import type { Palette } from "../palettes"
import { LINKS } from "./terrain-sections"
import { SLUGS } from "./slugs"
import { isStill } from "@/lib/motion"

export { SLUGS }
export const caseIndex = (slug: string) => SLUGS.indexOf(slug)

// facts only (from CASES and the owner's résumé): where each case was done and which fronts it covers
export type Lang = "pt" | "en"
export const langOf = (base: string): Lang => (base.startsWith("/en") ? "en" : "pt")
export function useLang(): Lang {
  return langOf(useBase())
}
// pick the edition of a piece of copy: tr(lang, { pt, en })
export const tr = <V,>(lang: Lang, v: { pt: V; en: V }): V => v[lang]

export const CASE_META_EN: { context: string; role: string; fronts: string[] }[] = [
  { context: "A product I proposed, validated with the team and the PO", role: "Full stack, from product to billing", fronts: ["Product and systems", "Automation and AI"] },
  { context: "Kaizen, as a partner (paused Nov 2026); team across Madrid, Mexico City and Brazil", role: "Full stack, from registration to the door opening", fronts: ["Product and systems", "Integrations"] },
  { context: "Aeon Tech, team of 4 to 5", role: "Product front end and landing page", fronts: ["Interface and motion", "Automation and AI"] },
]
export const CASE_META: { context: string; role: string; fronts: string[] }[] = [
  { context: "Produto proposto por mim, validado com o time e o PO", role: "Full stack, do produto à cobrança", fronts: ["Produto e sistemas", "Automação e IA"] },
  { context: "Kaizen, como sócio (pausada em nov/2026); time entre Madri, Cidade do México e Brasil", role: "Full stack, do cadastro à porta abrir", fronts: ["Produto e sistemas", "Integrações"] },
  { context: "Aeon Tech, time de 4 a 5 pessoas", role: "Front end do produto e landing page", fronts: ["Interface e motion", "Automação e IA"] },
]
export const FRONTS: { t: string; d: string; cases: number[] }[] = [
  { t: "Produto e sistemas", d: "Sistemas multi-tenant, APIs, cobrança, regras de negócio protegidas por testes.", cases: [0, 1] },
  { t: "Interface e motion", d: "Front end de produto, landing com GSAP, renderização própria em canvas.", cases: [2] },
  { t: "Automação e IA", d: "WhatsApp com n8n e Evolution API, agentes no MVP, transbordo humano.", cases: [0, 2] },
  { t: "Integrações", d: "Leitores faciais Hikvision e Control iD, webhooks idempotentes, Pix.", cases: [1, 0] },
]
export const FRONTS_EN: { t: string; d: string; cases: number[] }[] = [
  { t: "Product and systems", d: "Multi-tenant systems, APIs, billing, business rules protected by tests.", cases: [0, 1] },
  { t: "Interface and motion", d: "Product front end, GSAP landing, custom canvas rendering.", cases: [2] },
  { t: "Automation and AI", d: "WhatsApp with n8n and Evolution API, agents in the MVP, human handoff.", cases: [0, 2] },
  { t: "Integrations", d: "Hikvision and Control iD facial readers, idempotent webhooks, Pix.", cases: [1, 0] },
]
// the studio's other fronts (counts from content/laboratory and content/essays). DRAFT descriptions
export const OTHER_FRONTS = (locale: string) => locale === "en" ? [
  { k: "Laboratory", n: "7 notes", d: "Technical notes: Claude Code, a second brain, terminal animation. In Portuguese.", href: `/${locale}/laboratorio` },
  { k: "Essays", n: "8 texts", d: "Technology and culture, from the LAN house to the feed. In Portuguese.", href: `/${locale}/ensaios` },
  { k: "Sound", n: "SAERIX", d: "DJ and composer: from piano and sheet music to the dance floor.", href: `/${locale}/saerix` },
] : [
  { k: "Laboratório", n: "7 notas", d: "Notas técnicas: Claude Code, segundo cérebro, animação no terminal.", href: `/${locale}/laboratorio` },
  { k: "Ensaios", n: "8 textos", d: "Tecnologia e cultura, da lan house ao feed.", href: `/${locale}/ensaios` },
  { k: "Som", n: "SAERIX", d: "DJ e compositor: do piano e da partitura à pista.", href: `/${locale}/saerix` },
]
export const CREDS = "ex-Aeon Tech · ex-Kaizen · ex-TCS · inglês profissional"
export const CREDS_EN = "ex-Aeon Tech · ex-Kaizen · ex-TCS · professional English"

export const label = "font-mono text-[11px] uppercase tracking-[0.22em]"
export const display = { fontFamily: "var(--font-bebas)" } as const
export const sans = { fontFamily: "var(--font-geist), system-ui, sans-serif" } as const

// the site's root for the current locale: "/pt-BR/casos/atrium" -> "/pt-BR"
export const baseOf = (pathname: string) => {
  const seg = pathname.split("/")[1]
  return `/${seg === "en" || seg === "pt-BR" ? seg : "pt-BR"}`
}
export function useBase() {
  return baseOf(usePathname() ?? "")
}
export const localeOf = (base: string) => base.split("/")[1] || "pt-BR"

// ---------- the transition engine ----------
const SCRAMBLE = "█▓▒░/\\|-=+:·"
function decode(el: HTMLElement, text: string, ms: number) {
  const t0 = performance.now()
  const tick = () => {
    const k = Math.min(1, (performance.now() - t0) / ms)
    const n = Math.floor(k * text.length)
    el.textContent = text.slice(0, n) + [...text.slice(n)].map((c) => (c === " " ? " " : SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0])).join("")
    if (k < 1) requestAnimationFrame(tick)
  }
  tick()
}

export type Go = { title?: string; kicker?: string; from?: DOMRect | null; onCovered?: () => void }
let busy = false
const EASE = "cubic-bezier(.76,0,.24,1)"

function transition(pal: Palette, push: (h: string) => void, href: string, o: Go) {
  if (busy) return
  busy = true
  const reduce = isStill()
  const W = innerWidth, H = innerHeight
  const path = href.replace(/^\/(en|pt-BR)(?=\/|$|#)/, "") || "/"
  // the lab is a technical notebook (a2, blueprint grid); essays are long-form reading (a1, serif, clean page)
  const series = /^\/laboratorio(\/|$)/.test(path) ? "lab" : /^\/ensaios(\/|$)/.test(path) ? "essay" : null
  const acc = series === "lab" ? pal.a2 : pal.a1
  const long = (o.title ?? "").length > 16
  const grid = series === "lab"
    ? `background-image:linear-gradient(${pal.fg}1c 1px,transparent 1px),linear-gradient(90deg,${pal.fg}1c 1px,transparent 1px);background-size:32px 32px`
    : series === "essay" ? "" : `background-image:radial-gradient(${pal.fg}2e 1px,transparent 1px);background-size:18px 18px`
  const face = series === "essay"
    ? `font-family:var(--font-literata),Georgia,serif;font-weight:600;letter-spacing:-.02em;font-size:${long ? "clamp(2.2rem,5.4vw,4.6rem)" : "clamp(3rem,8vw,7rem)"};line-height:1.04`
    : `font-family:var(--font-bebas);font-size:${long ? "clamp(2.8rem,7vw,6rem)" : "clamp(3.2rem,10vw,9rem)"};line-height:.85`
  const root = document.createElement("div")
  root.setAttribute("aria-hidden", "true")
  root.style.cssText = "position:fixed;inset:0;z-index:1000;pointer-events:auto"
  const panel = document.createElement("div")
  panel.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;background:${pal.bg};transform-origin:0 0;will-change:transform`
  const line = (side: "left" | "right") =>
    `<div data-${side} style="position:absolute;top:0;bottom:0;${side}:-1px;width:2px;background:${acc};box-shadow:0 0 24px 2px ${acc}"></div>`
  panel.innerHTML = `${line("left")}${line("right")}
    <div style="position:absolute;inset:0;opacity:.35;${grid}"></div>
    <div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:0 1.25rem">
      <div data-t style="opacity:0;transition:opacity 220ms 200ms ease">
        <div style="font:11px var(--font-geist-mono),monospace;letter-spacing:.22em;text-transform:uppercase;color:${series ? acc : pal.a2}">${o.kicker ?? ""}</div>
        <div data-title style="${face};color:${pal.fg};margin:.6rem auto 0;max-width:${long ? "16ch" : "none"};white-space:${long ? "normal" : "nowrap"};text-wrap:balance"></div>
        <div style="font:11px var(--font-geist-mono),monospace;letter-spacing:.14em;color:${pal.mute};margin-top:1rem">${path}</div>
      </div>
    </div>`
  root.appendChild(panel)
  document.body.appendChild(root)
  const lead = panel.querySelector("[data-left]") as HTMLElement
  const trail = panel.querySelector("[data-right]") as HTMLElement
  const text = panel.querySelector("[data-t]") as HTMLElement
  const title = panel.querySelector("[data-title]") as HTMLElement
  const portal = !!o.from && !reduce
  trail.style.opacity = "0"

  if (reduce) {
    panel.style.opacity = "0"
    panel.style.transition = "opacity 200ms ease"
  } else if (portal) {
    const r = o.from!
    panel.style.outline = `1px solid ${acc}`
    lead.style.opacity = "0"
    panel.style.transform = `translate(${r.left}px, ${r.top}px) scale(${r.width / W}, ${r.height / H})`
    panel.style.transition = `transform 680ms ${EASE}`
  } else {
    panel.style.transform = "translateX(100%)"
    panel.style.transition = `transform 640ms ${EASE}`
  }
  title.textContent = o.title ?? ""
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (reduce) panel.style.opacity = "1"
    else panel.style.transform = "none"
    text.style.opacity = "1"
    decode(title, o.title ?? "", 560)
  }))

  const covered = reduce ? 220 : portal ? 700 : 660
  const t0 = performance.now()
  let left = false
  const leave = () => {
    if (left) return
    left = true
    clearInterval(poll)
    // keep the destination's name up long enough to be read, then the line sweeps on and reveals the page
    const hold = Math.max(0, 760 - (performance.now() - t0))
    setTimeout(() => {
      if (reduce) {
        panel.style.opacity = "0"
      } else {
        panel.style.outline = "none"
        lead.style.opacity = "0"
        trail.style.opacity = "1"
        panel.style.transition = `transform 720ms ${EASE}`
        panel.style.transform = "translateX(-100%)"
      }
      setTimeout(() => { root.remove(); busy = false }, reduce ? 220 : 740)
    }, hold)
  }
  const target = href.split("#")[0].split("?")[0]
  let poll = 0
  setTimeout(() => {
    o.onCovered?.()
    addEventListener("portal:arrived", leave, { once: true })
    // pages outside this prototype do not announce themselves: leave once the address has changed and painted
    poll = window.setInterval(() => { if (location.pathname === target) setTimeout(leave, 450) }, 100)
    setTimeout(leave, 7000) // never strand the visitor behind the panel
    push(href)
  }, covered)
}

export function useGo(pal: Palette) {
  const router = useRouter()
  return useCallback((href: string, o: Go = {}) => transition(pal, (h) => router.push(h), href, o), [pal, router])
}
// kept for the eye: (href, portal rect, title, kicker)
export function usePortal(pal: Palette) {
  const go = useGo(pal)
  return useCallback((href: string, from: DOMRect | null, title = "", kicker = "") => go(href, { from, title, kicker }), [go])
}

// every page calls this once mounted, so the panel can reveal it
export function useArrived() {
  useEffect(() => {
    const id = setTimeout(() => dispatchEvent(new Event("portal:arrived")), 80)
    return () => clearTimeout(id)
  }, [])
}

// a link that changes page through the scan line; portal = grow from the link itself (for big, image-like links)
export function GoLink({ pal, href, title, kicker, portal, className, style, children, onCovered, cursor }: { pal: Palette; href: string; title: string; kicker?: string; portal?: boolean; className?: string; style?: React.CSSProperties; children: React.ReactNode; onCovered?: () => void; cursor?: string }) {
  const go = useGo(pal)
  return (
    <a href={href} className={className} style={style} data-go="" data-cursor={cursor}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        e.preventDefault()
        go(href, { title, kicker, from: portal ? (e.currentTarget as HTMLElement).getBoundingClientRect() : null, onCovered })
      }}>
      {children}
    </a>
  )
}
export function PortalLink(props: Omit<Parameters<typeof GoLink>[0], "portal">) {
  return <GoLink {...props} portal />
}

export function StudioFooter({ pal }: { pal: Palette }) {
  const base = useBase()
  const en = langOf(base) === "en"
  return (
    <footer id="contato" className="px-5 pb-12 pt-24 md:px-12 md:pt-32" style={{ background: pal.bg, color: pal.fg, borderTop: `1px solid ${pal.fg}1f` }}>
      <p className={label} style={{ color: pal.a2 }}>{en ? "Contact" : "Contato"}</p>
      {/* DRAFT */}
      <p className="mt-3 max-w-3xl text-[clamp(2.4rem,6vw,5.5rem)] leading-[0.86]" style={display}>{en ? "LET’S TALK." : "VAMOS CONVERSAR."}</p>
      <p className="mt-4 max-w-xl text-[15px] leading-relaxed" style={{ ...sans, color: pal.mute }}>{en ? `Full Stack Software Engineer. ${CREDS_EN}.` : `Engenheiro de Software Full Stack. ${CREDS}.`}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        {LINKS.map((l, i) => (
          <a key={l.label} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer"
            className={`${label} px-5 py-3 ${i === 0 ? "s-btn" : "s-ghost"}`}
            style={i === 0 ? { color: pal.bg } : { border: `1px solid ${pal.fg}`, color: pal.fg }}>{l.label} ↗</a>
        ))}
        <a href={en ? "/cv-en.pdf" : "/cv-pt-br.pdf"} className={`${label} s-ghost px-5 py-3`} style={{ border: `1px solid ${pal.fg}55`, color: pal.fg }}>{en ? "Résumé PDF ↓" : "Currículo PDF ↓"}</a>
      </div>
      <div className={`${label} mt-16 flex flex-wrap items-center justify-between gap-3 pt-4 pr-16`} style={{ color: pal.mute, borderTop: `1px solid ${pal.fg}1f` }}>
        <span>© 2026 Sérgio Alexandre</span>
        <GoLink pal={pal} href={base} title="SÉRGIO ALEXANDRE" kicker={en ? "Home" : "Início"} className="s-link inline-flex min-h-11 items-center">{en ? "Back to the start" : "Voltar ao início"}</GoLink>
      </div>
    </footer>
  )
}
