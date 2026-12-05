// PROTOTYPE — the site cut into pages, studio-style. Each page has its own job and its own "wow":
//   home     = the piece (immersion: the eye) + an index of work by front + contact
//   /casos/x = revelation (a full-screen X-ray), then a case written to be read: what, why/how, what was guaranteed
//   /estudio = proof (the Stockrush race, live), how the work is done, tools, credentials, CV
//   /bastidores = the black hole (hidden, like a studio's "backstage"): what gets built when nobody asked
// This file: shared routes, the portal transition between pages, the header and the footer.

"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useCallback, useEffect } from "react"
import type { Palette } from "../palettes"
import { CASES } from "./sections"
import { LINKS } from "./terrain-sections"

import { SLUGS } from "./slugs"
export { SLUGS }
export const caseIndex = (slug: string) => SLUGS.indexOf(slug)

// facts only (from CASES and the owner's résumé): where each case was done and which fronts it covers
export const CASE_META: { context: string; role: string; fronts: string[] }[] = [
  { context: "Produto proposto por mim, validado com o time e o PO", role: "Full stack, do produto à cobrança", fronts: ["Produto e sistemas", "Automação e IA"] },
  { context: "Kaizen, como sócio; time entre Madri, Cidade do México e Brasil", role: "Full stack, do cadastro à porta abrir", fronts: ["Produto e sistemas", "Integrações"] },
  { context: "Aeon Tech, time de 4 a 5 pessoas", role: "Front end do produto e landing page", fronts: ["Interface e motion", "Automação e IA"] },
]
export const FRONTS: { t: string; d: string; cases: number[] }[] = [
  { t: "Produto e sistemas", d: "SaaS multi-tenant, APIs, cobrança, regras de negócio protegidas por testes.", cases: [0, 1] },
  { t: "Interface e motion", d: "Front end de produto, landing com GSAP, renderização própria em canvas.", cases: [2] },
  { t: "Automação e IA", d: "WhatsApp com n8n e Evolution API, agentes no MVP, transbordo humano.", cases: [0, 2] },
  { t: "Integrações", d: "Leitores faciais Hikvision e Control iD, webhooks idempotentes, Pix.", cases: [1, 0] },
]
export const CREDS = "Aeon Tech · Kaizen · ex-TCS · inglês C2"

export const label = "font-mono text-[11px] uppercase tracking-[0.22em]"
export const display = { fontFamily: "var(--font-bebas)" } as const
export const sans = { fontFamily: "var(--font-geist), system-ui, sans-serif" } as const

// "/pt-BR/proto-visual/casos/atrium" -> "/pt-BR/proto-visual"
export function useBase() {
  const pathname = usePathname() ?? ""
  const i = pathname.indexOf("/proto-visual")
  return i >= 0 ? pathname.slice(0, i + "/proto-visual".length) : "/proto-visual"
}

// The portal: a frame grows from where you clicked until it is the whole screen, carrying the name of where you are
// going; the next page announces it has mounted and the frame fades. Transform and opacity only.
export function usePortal(pal: Palette) {
  const router = useRouter()
  return useCallback(
    (href: string, from: DOMRect | null, title = "", kicker = "") => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return router.push(href)
      const W = innerWidth, H = innerHeight
      const r = from ?? new DOMRect(W * 0.3, H * 0.3, W * 0.4, H * 0.3)
      const el = document.createElement("div")
      el.setAttribute("aria-hidden", "true")
      Object.assign(el.style, {
        position: "fixed", left: "0", top: "0", width: `${W}px`, height: `${H}px`, zIndex: "1000", background: pal.bg,
        outline: `1px solid ${pal.a1}`, outlineOffset: "-1px", transformOrigin: "0 0", display: "grid", placeItems: "center",
        transform: `translate(${r.left}px, ${r.top}px) scale(${r.width / W}, ${r.height / H})`,
        transition: "transform 620ms cubic-bezier(.7,0,.2,1), opacity 420ms ease",
      })
      el.innerHTML = `<div style="text-align:center;color:${pal.fg};opacity:0;transition:opacity 300ms 380ms ease" data-t>
        <div style="font:11px var(--font-geist-mono),monospace;letter-spacing:.22em;text-transform:uppercase;color:${pal.a2}">${kicker}</div>
        <div style="font-family:var(--font-bebas);font-size:clamp(3rem,9vw,8rem);line-height:.85;margin-top:.5rem">${title}</div></div>`
      document.body.appendChild(el)
      requestAnimationFrame(() => requestAnimationFrame(() => {
        el.style.transform = "none"
        ;(el.querySelector("[data-t]") as HTMLElement).style.opacity = "1"
      }))
      let gone = false
      const leave = () => {
        if (gone) return
        gone = true
        el.style.opacity = "0"
        setTimeout(() => el.remove(), 450)
      }
      addEventListener("portal:arrived", leave, { once: true })
      setTimeout(leave, 6000) // never strand the visitor behind the frame
      setTimeout(() => router.push(href), 640)
    },
    [pal, router],
  )
}

// every page calls this once mounted, so the portal frame can open onto it
export function useArrived() {
  useEffect(() => {
    const id = setTimeout(() => dispatchEvent(new Event("portal:arrived")), 60)
    return () => clearTimeout(id)
  }, [])
}

export function PortalLink({ pal, href, title, kicker, className, style, children }: { pal: Palette; href: string; title: string; kicker?: string; className?: string; style?: React.CSSProperties; children: React.ReactNode }) {
  const portal = usePortal(pal)
  return (
    <a href={href} className={className} style={style}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        e.preventDefault()
        portal(href, (e.currentTarget as HTMLElement).getBoundingClientRect(), title, kicker)
      }}>
      {children}
    </a>
  )
}

// header for the inner pages: who, the work, the studio, contact. Always there, quiet.
export function SiteHeader({ pal, current }: { pal: Palette; current?: string }) {
  const base = useBase()
  const item = (href: string, text: string, on: boolean) => (
    <Link key={href} href={href} className={`${label} transition-opacity hover:opacity-100`} style={{ color: pal.fg, opacity: on ? 1 : 0.55, textDecoration: on ? "underline" : "none", textUnderlineOffset: 6 }}>{text}</Link>
  )
  return (
    <header className="fixed inset-x-0 top-0 z-[60] flex h-14 items-center justify-between gap-4 px-5 backdrop-blur md:px-12" style={{ background: `${pal.bg}d9`, borderBottom: `1px solid ${pal.fg}1f`, color: pal.fg }}>
      <Link href={base} className="shrink-0 text-xl leading-none" style={display}>SÉRGIO ALEXANDRE</Link>
      <nav className="hidden items-center gap-6 md:flex">
        {SLUGS.map((s, i) => item(`${base}/casos/${s}`, `${CASES[i].n} ${CASES[i].t}`, current === s))}
        {item(`${base}/estudio`, "Estúdio", current === "estudio")}
      </nav>
      <a href="#contato" className={`${label} shrink-0 px-4 py-2 font-bold`} style={{ background: pal.a1, color: pal.bg }}>Falar comigo</a>
    </header>
  )
}

export function StudioFooter({ pal }: { pal: Palette }) {
  const base = useBase()
  return (
    <footer id="contato" className="px-5 pb-12 pt-24 md:px-12 md:pt-32" style={{ background: pal.bg, color: pal.fg, borderTop: `1px solid ${pal.fg}1f` }}>
      <p className={label} style={{ color: pal.a2 }}>Contato</p>
      <p className="mt-3 max-w-3xl text-[clamp(2.4rem,6vw,5.5rem)] leading-[0.86]" style={display}>VAMOS CONVERSAR.</p>
      <p className="mt-4 max-w-xl text-[15px] leading-relaxed" style={{ ...sans, color: pal.mute }}>Engenheiro de Software · Full Stack Pleno. {CREDS}.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        {LINKS.map((l, i) => (
          <a key={l.label} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer"
            className={`${label} px-5 py-3 transition-transform hover:-translate-y-0.5`}
            style={i === 0 ? { background: pal.a1, color: pal.bg } : { border: `1px solid ${pal.fg}`, color: pal.fg }}>{l.label} ↗</a>
        ))}
        <a href="/cv-pt-br.pdf" className={`${label} px-5 py-3`} style={{ border: `1px solid ${pal.fg}55`, color: pal.fg }}>Currículo PDF ↓</a>
      </div>
      <div className={`${label} mt-16 flex flex-wrap items-center justify-between gap-3 pt-4 pr-16`} style={{ color: pal.mute, borderTop: `1px solid ${pal.fg}1f` }}>
        <span>© 2026 Sérgio Alexandre</span>
        <Link href={base} className="underline underline-offset-4">Voltar ao início</Link>
      </div>
    </footer>
  )
}
