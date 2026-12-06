// PROTOTYPE — throwaway. The black hole is the easter egg: a quiet dot on the real page that, when clicked, swallows the
// screen and drops the visitor into "bastidores": what the owner builds when nobody asked, and where he comes from.

"use client"

import { useRouter, usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import type { Palette } from "../palettes"
import type { CaseItem } from "./tunnel-section"
import { baseOf } from "./studio"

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

// the hole: a black disc with a ring of the accent around it. It gets hungrier as you go down the page: the deeper
// you are, the bigger it is, the faster and wider its pulses, and a tag beside it dares you, in reverse ("não clique",
// then "sério, não clique", then "tá bom… clique"). Depth is the page's scroll progress, quantised into four stages so
// the pulse only restarts when the stage changes. Only transform and opacity animate; with reduced motion the hole sits
// still and the tag just shows. Click: a black disc grows from the click point.
// hideOver: ids of text sections; the hole steps aside while one of them is under it, so it never covers a line
const DARE = {
  pt: ["", "não clique", "sério, não clique", "tá bom… clique"],
  en: ["", "don’t click", "seriously, don’t", "fine… click it"],
}
export function HoleTrigger({ pal, hideOver = [] }: { pal: Palette; hideOver?: string[] }) {
  const en = baseOf(usePathname() ?? "").startsWith("/en")
  const router = useRouter()
  const pathname = usePathname()
  const [disc, setDisc] = useState<{ x: number; y: number } | null>(null)
  const [hidden, setHidden] = useState(false)
  const [stage, setStage] = useState(0)
  const key = hideOver.join(",")
  useEffect(() => {
    const els = key ? key.split(",").map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e) : []
    if (!els.length) return
    const under = new Set<Element>()
    // only the bottom band of the viewport counts: that is where the hole sits
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? under.add(e.target) : under.delete(e.target)))
      setHidden(under.size > 0)
    }, { rootMargin: "-88% 0px 0px 0px" })
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [key])
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - innerHeight
      const d = max > 0 ? scrollY / max : 0
      setStage(d < 0.08 ? 0 : d < 0.4 ? 1 : d < 0.75 ? 2 : 3)
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    addEventListener("scroll", onScroll, { passive: true })
    addEventListener("resize", onScroll)
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll) }
  }, [])
  const dive = (e: React.MouseEvent) => {
    setDisc({ x: e.clientX, y: e.clientY })
    // the backstage has its own address; remember the page you fell from, so "back to the surface" returns there
    sessionStorage.setItem("egg-return", location.pathname + location.search)
    const base = baseOf(pathname)
    setTimeout(() => { router.push(`${base}/bastidores`); window.scrollTo(0, 0) }, 850)
  }
  const dare = DARE[en ? "en" : "pt"][stage]
  const size = [1, 1.2, 1.4, 1.65][stage]
  const beat = ["2.6s", "1.9s", "1.3s", "0.9s"][stage]
  return (
    <>
      <button onClick={dive} title={dare || (en ? "don’t click" : "não clique")} aria-label={en ? "Enter the backstage" : "Entrar nos bastidores"}
        aria-hidden={hidden || undefined} tabIndex={hidden ? -1 : undefined} data-cursor={en ? "fall in" : "cair"}
        className={`egg-hole group fixed bottom-6 right-6 z-[60] grid h-11 w-11 place-items-center rounded-full transition-opacity duration-300 ${hidden ? "pointer-events-none opacity-0" : "opacity-100"}`}
        style={{ ["--a" as string]: pal.a1, ["--beat" as string]: beat }}>
        {/* the dare, to the left of the hole */}
        <span aria-hidden className="egg-dare pointer-events-none absolute right-full top-1/2 mr-3 whitespace-nowrap px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em]"
          style={{ background: pal.a1, color: pal.bg, opacity: dare ? 1 : 0, transform: `translate(${dare ? 0 : 8}px, -50%)`, transition: "opacity .3s, transform .3s" }}>
          {dare}
        </span>
        <span aria-hidden className="absolute inset-0 grid place-items-center transition-transform duration-500" style={{ transform: `scale(${size})` }}>
          {/* pulses: rings of the accent leaving the hole, more of them and faster as you go down */}
          <span key={`a${stage}`} className="egg-wave absolute inset-0 rounded-full" style={{ border: `2px solid ${pal.a1}` }} />
          {stage >= 2 && <span key={`b${stage}`} className="egg-wave egg-wave-2 absolute inset-0 rounded-full" style={{ border: `2px solid ${pal.a1}` }} />}
          {/* the accretion ring: a turning crescent of light around the dark */}
          <span className="egg-ring absolute inset-[3px] rounded-full" style={{ background: `conic-gradient(from 0deg, ${pal.a1}, transparent 55%, ${pal.a1})`, opacity: 0.55 + stage * 0.15 }} />
          <span className="egg-core relative block h-[26px] w-[26px] rounded-full bg-black transition-transform duration-300 group-hover:scale-[1.25]"
            style={{ boxShadow: `0 0 0 1.5px ${pal.a1}, 0 0 ${8 + stage * 6}px ${pal.a1}` }} />
        </span>
      </button>
      {disc && (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-[1000] bg-black"
          style={{ clipPath: `circle(0px at ${disc.x}px ${disc.y}px)`, animation: "egg-grow 850ms cubic-bezier(.7,0,.9,.4) forwards", ["--x" as string]: `${disc.x}px`, ["--y" as string]: `${disc.y}px` }} />
      )}
      <style>{`@keyframes egg-grow{to{clip-path:circle(150vmax at var(--x) var(--y))}}
@keyframes egg-wave{from{transform:scale(1);opacity:.7}to{transform:scale(2.6);opacity:0}}
@keyframes egg-spin{to{transform:rotate(360deg)}}
@keyframes egg-beat{0%,100%{transform:scale(1)}12%{transform:scale(1.14)}24%{transform:scale(.96)}}
@keyframes egg-tease{0%,86%,100%{transform:translate(0,-50%)}90%{transform:translate(-5px,-50%)}94%{transform:translate(2px,-50%)}}
.egg-wave{animation:egg-wave var(--beat) cubic-bezier(.2,.6,.3,1) infinite}
.egg-wave-2{animation-delay:calc(var(--beat) / 2)}
.egg-ring{animation:egg-spin calc(var(--beat) * 2) linear infinite}
.egg-core{animation:egg-beat var(--beat) ease-in-out infinite}
.egg-hole:hover .egg-ring{animation-duration:.6s}
.egg-dare{animation:egg-tease 3.2s ease-in-out infinite}
@media (prefers-reduced-motion: reduce){.egg-wave,.egg-ring,.egg-core,.egg-dare{animation:none}.egg-wave{opacity:0}}`}</style>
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
      router.push(back ?? baseOf(pathname))
      window.scrollTo(0, 0)
    }}
      className="fixed bottom-4 right-4 z-[60] px-3 py-2 font-mono sm:bottom-6 sm:right-6 sm:px-4 sm:py-2.5 text-[11px] uppercase tracking-[0.3em]"
      style={{ background: pal.bg, color: pal.fg, border: `1.5px solid ${pal.fg}`, boxShadow: `4px 4px 0 ${pal.a1}` }}>
      ↑ <span className="hidden sm:inline">voltar à </span>superfície
    </button>
  )
}
