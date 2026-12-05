// PROTOTYPE — throwaway. The black hole is the easter egg: a quiet dot on the real page that, when clicked, swallows the
// screen and drops the visitor into "bastidores": what the owner builds when nobody asked, and where he comes from.

"use client"

import { useRouter, usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import type { Palette } from "../palettes"
import type { CaseItem } from "./tunnel-section"

export const EGG_ITEMS: CaseItem[] = [
  {
    n: "01", t: "NOIR", status: "próprio", d: "Um wallpaper vira paleta, layout e atalhos de todo o desktop Linux.",
    stat: { n: "213", l: "atalhos, agrupados por tarefa" }, chips: ["Python", "QML", "Qt", "KWin"],
    img: "/proto-visual/deck-ciclo-poster.jpg", video: "/proto-visual/deck-ciclo.mp4", url: "#galeria", resp: [], res: [],
  },
  {
    n: "02", t: "DJ SCOPE", status: "próprio", d: "Osciloscópio de áudio ao vivo, em Qt.",
    stat: { n: "60", l: "quadros por segundo" }, chips: ["Python", "Qt", "Áudio"],
    img: "/proto-visual/djscope-clipe-poster.jpg", video: "/proto-visual/djscope-clipe.mp4", url: "https://github.com/Serg-Ale/djscope", resp: [], res: [],
  },
  {
    n: "03", t: "MATRIX-RAIN", status: "próprio", d: "Chuva de código no terminal, feita em Python.",
    stat: { n: "TDD", l: "em aberto, testes primeiro" }, chips: ["Python", "Terminal"],
    img: "/proto-visual/mr-pulse-poster.jpg", video: "/proto-visual/mr-pulse.mp4", url: "https://github.com/Serg-Ale/matrix-rain", resp: [], res: [],
  },
]

// the dot: small, dark, pulsing, with a title that only dares you. Click: a black disc grows from the click point.
// hideOver: ids of text sections; the dot steps aside while one of them is under it, so it never covers a line
export function HoleTrigger({ pal, hideOver = [] }: { pal: Palette; hideOver?: string[] }) {
  const router = useRouter()
  const pathname = usePathname()
  const [disc, setDisc] = useState<{ x: number; y: number } | null>(null)
  const [hidden, setHidden] = useState(false)
  const key = hideOver.join(",")
  useEffect(() => {
    const els = key ? key.split(",").map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e) : []
    if (!els.length) return
    const under = new Set<Element>()
    // only the bottom band of the viewport counts: that is where the dot sits
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? under.add(e.target) : under.delete(e.target)))
      setHidden(under.size > 0)
    }, { rootMargin: "-88% 0px 0px 0px" })
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [key])
  const dive = (e: React.MouseEvent) => {
    setDisc({ x: e.clientX, y: e.clientY })
    // the backstage has its own address; remember the page you fell from, so "back to the surface" returns there
    sessionStorage.setItem("egg-return", location.pathname + location.search)
    const i = pathname.indexOf("/proto-visual")
    const base = i >= 0 ? pathname.slice(0, i + "/proto-visual".length) : pathname
    setTimeout(() => { router.push(`${base}/bastidores`); window.scrollTo(0, 0) }, 850)
  }
  return (
    <>
      <button onClick={dive} title="não clique" aria-label="Entrar nos bastidores"
        aria-hidden={hidden || undefined} tabIndex={hidden ? -1 : undefined}
        className={`group fixed bottom-6 right-6 z-[60] grid h-9 w-9 place-items-center rounded-full transition-opacity duration-300 ${hidden ? "pointer-events-none opacity-0" : "opacity-100"}`}>
        <span aria-hidden className="absolute inset-0 animate-ping rounded-full opacity-40" style={{ background: pal.fg }} />
        <span aria-hidden className="relative block h-4 w-4 rounded-full transition-transform duration-300 group-hover:scale-[2.2]" style={{ background: pal.fg, boxShadow: `0 0 0 3px ${pal.bg}, 0 0 0 4px ${pal.fg}` }} />
      </button>
      {disc && (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-[1000] bg-black"
          style={{ clipPath: `circle(0px at ${disc.x}px ${disc.y}px)`, animation: "egg-grow 850ms cubic-bezier(.7,0,.9,.4) forwards", ["--x" as string]: `${disc.x}px`, ["--y" as string]: `${disc.y}px` }} />
      )}
      <style>{`@keyframes egg-grow{to{clip-path:circle(150vmax at var(--x) var(--y))}}`}</style>
    </>
  )
}

export function EggIntro({ pal }: { pal: Palette }) {
  return (
    <div className="pointer-events-auto w-full max-w-[34rem] md:max-w-[40vw]">
      <p className="font-mono text-[11px] font-bold uppercase tracking-[0.3em]" style={{ color: pal.a1 }}>você achou o buraco negro</p>
      <h1 className="mt-4 text-[clamp(3.4rem,7.6vw,7.8rem)] leading-[0.8]" style={{ fontFamily: "var(--font-bebas)", color: pal.fg }}>
        O QUE EU<br />CONSTRUO<br />QUANDO NINGUÉM<br />PEDIU.
      </h1>
      <p className="mt-5 max-w-md text-lg italic leading-snug" style={{ fontFamily: "var(--font-literata)", color: pal.mute }}>Role para cair no túnel: três projetos próprios, depois de onde tudo vem.</p>
    </div>
  )
}

export function SurfaceLink({ pal }: { pal: Palette }) {
  const router = useRouter()
  const pathname = usePathname()
  return (
    <button onClick={() => {
      const back = sessionStorage.getItem("egg-return")
      const i = pathname.indexOf("/proto-visual")
      router.push(back ?? (i >= 0 ? pathname.slice(0, i + "/proto-visual".length) : `${pathname}?v=2`))
      window.scrollTo(0, 0)
    }}
      className="fixed bottom-4 right-4 z-[60] px-3 py-2 font-mono sm:bottom-6 sm:right-6 sm:px-4 sm:py-2.5 text-[11px] uppercase tracking-[0.3em]"
      style={{ background: pal.bg, color: pal.fg, border: `1.5px solid ${pal.fg}`, boxShadow: `4px 4px 0 ${pal.a1}` }}>
      ↑ <span className="hidden sm:inline">voltar à </span>superfície
    </button>
  )
}
