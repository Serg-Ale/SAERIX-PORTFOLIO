// PROTOTYPE — throwaway. The black hole is the easter egg: a quiet dot on the real page that, when clicked, swallows the
// screen and drops the visitor into "bastidores": what the owner builds when nobody asked, and where he comes from.

"use client"

import { useRouter, usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { PALETTES, type Palette } from "../palettes"
import { holeColours, paintHole } from "./hole-render"
import { holeLift, sceneRows } from "./wormhole"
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
// A small black hole, drawn with the backstage scene's own renderer (hole-render.ts) on a coarse grid, so it is the
// same dithered pixel drawing you land in. `depth` (0..1, through a ref so scrolling never re-renders) sets how bright
// and how big it is: near the top of the page a dim disk around the shadow, at the bottom the full thing. Only the
// canvas paints; with reduced motion it draws one still frame.
// The backstage is always painted in Brasa, so the hole is too: what you click is what you fall into.
const BRASA = PALETTES.find((x) => x.key === "brasa") ?? PALETTES[0]
const PX = 2.5 // css px per grid pixel on the button
const GRID = 76 // grid pixels across the button's canvas
const hasReduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches
function BlackHole({ depth, radius, stop }: { depth: React.RefObject<number>; radius: React.RefObject<number>; stop: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (stop) return
    const cv = ref.current!
    const g = cv.getContext("2d")!
    cv.width = cv.height = GRID
    const img = g.createImageData(GRID, GRID)
    const C = holeColours(BRASA)
    const reduce = hasReduce()
    let L = depth.current ?? 0, raf = 0, drawn = 0
    const frame = (now: number) => {
      if (!reduce) raf = requestAnimationFrame(frame)
      if (now - drawn < 33) return // 30 fps is plenty for a small swirl, and leaves the frame to the page
      drawn = now
      L += ((depth.current ?? 0) - L) * 0.06
      const ease = L * L * (3 - 2 * L)
      const rh = (13 + ease * 7) / PX // horizon radius in grid pixels
      radius.current = rh * PX
      paintHole(img, GRID / 2, GRID / 2, rh, now / 1000, C, 0.45 + ease * 0.55)
      g.putImageData(img, 0, 0)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [depth, radius, stop])
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute left-1/2 top-1/2"
    style={{ width: GRID * PX, height: GRID * PX, transform: "translate(-50%, -50%)", imageRendering: "pixelated", opacity: stop ? 0 : 1 }} />
}

// The fall: a full-screen canvas on the scene's own grid (sceneRows), where the hole travels from the button to where the
// scene's black hole sits on its first frame and grows to its radius. The last frame is the scene's first.
function Dive({ from }: { from: { x: number; y: number; r: number } }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!
    const g = cv.getContext("2d")!
    const H = sceneRows(), W = Math.max(80, Math.round((H * innerWidth) / innerHeight))
    cv.width = W
    cv.height = H
    const img = g.createImageData(W, H)
    const C = holeColours(BRASA)
    const k = H / innerHeight // grid pixels per css px
    const wide = innerWidth > innerHeight * 1.1
    const x0 = from.x * k, y0 = from.y * k, r0 = from.r * k
    const x1 = W / 2 + (wide ? 0.2 : 0) * H, y1 = H / 2 + holeLift() * H, r1 = (wide ? 0.105 : 0.088) * H
    const start = performance.now()
    let raf = 0
    const frame = (now: number) => {
      const p = Math.min(1, (now - start) / 900)
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
      paintHole(img, x0 + (x1 - x0) * e, y0 + (y1 - y0) * e, r0 + (r1 - r0) * e, now / 1000, C)
      g.putImageData(img, 0, 0)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [from])
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[1001] h-full w-full" style={{ imageRendering: "pixelated" }} />
}

const DARE = {
  pt: ["", "não clique", "sério, não clique", "tá bom… clique"],
  en: ["", "don’t click", "seriously, don’t", "fine… click it"],
}
export function HoleTrigger({ pal, hideOver = [] }: { pal: Palette; hideOver?: string[] }) {
  const en = baseOf(usePathname() ?? "").startsWith("/en")
  const router = useRouter()
  const pathname = usePathname()
  const [hidden, setHidden] = useState(false)
  const [stage, setStage] = useState(0)
  const depth = useRef(0)
  const radius = useRef(11)
  const hole = useRef<HTMLSpanElement>(null)
  const [diving, setDiving] = useState<{ x: number; y: number; r: number } | null>(null)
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
      depth.current = Math.min(1, d)
      setStage(d < 0.08 ? 0 : d < 0.4 ? 1 : d < 0.75 ? 2 : 3)
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    addEventListener("scroll", onScroll, { passive: true })
    addEventListener("resize", onScroll)
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll) }
  }, [])
  // The dive hands over to the backstage scene. The hole travels to where the scene's black hole sits on its first frame
  // (centre-right on a wide screen, centred on a tall one) and grows to the same horizon radius, while the page darkens
  // to the scene's background around it; then the route changes underneath and the scene takes over in the same place.
  const dive = () => {
    if (diving) return
    sessionStorage.setItem("egg-return", location.pathname + location.search)
    const base = baseOf(pathname)
    const reduce = hasReduce()
    const b = hole.current?.getBoundingClientRect()
    setDiving(b && !reduce ? { x: b.left + b.width / 2, y: b.top + b.height / 2, r: radius.current } : { x: -999, y: -999, r: 1 })
    setTimeout(() => { router.push(`${base}/bastidores`); window.scrollTo(0, 0) }, reduce ? 250 : 950)
  }
  const dare = DARE[en ? "en" : "pt"][stage]
  const beat = ["2.6s", "1.9s", "1.3s", "0.9s"][stage]
  return (
    <>
      <button onClick={dive} title={dare || (en ? "don’t click" : "não clique")} aria-label={en ? "Enter the backstage" : "Entrar nos bastidores"}
        aria-hidden={hidden || undefined} tabIndex={hidden ? -1 : undefined} data-cursor={en ? "fall in" : "cair"}
        className={`egg-hole group fixed bottom-6 right-6 ${diving ? "z-[1001]" : "z-[60]"} grid h-11 w-11 place-items-center rounded-full transition-opacity duration-300 ${hidden ? "pointer-events-none opacity-0" : "opacity-100"}`}
        style={{ ["--a" as string]: pal.a1, ["--beat" as string]: beat }}>
        {/* the dare, to the left of the hole */}
        <span aria-hidden className="egg-dare pointer-events-none absolute right-full top-1/2 mr-8 whitespace-nowrap px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em]"
          style={{ background: BRASA.a2, color: BRASA.bg, opacity: dare && !diving ? 1 : 0, transform: `translate(${dare ? 0 : 8}px, -50%)`, transition: "opacity .3s, transform .3s" }}>
          {dare}
        </span>
        <span ref={hole} aria-hidden className="absolute inset-0">
          <span className="egg-core absolute inset-0 transition-transform duration-300 group-hover:scale-[1.15]">
            <BlackHole depth={depth} radius={radius} stop={!!diving} />
          </span>
        </span>
      </button>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[1000]"
        style={{ background: BRASA.bg, opacity: diving ? 1 : 0, transition: "opacity 600ms ease-in 100ms", visibility: diving ? "visible" : "hidden" }} />
      {diving && diving.x > -999 && <Dive from={diving} />}
      <style>{`@keyframes egg-beat{0%,100%{transform:scale(1)}12%{transform:scale(1.08)}24%{transform:scale(.98)}}
@keyframes egg-tease{0%,86%,100%{transform:translate(0,-50%)}90%{transform:translate(-5px,-50%)}94%{transform:translate(2px,-50%)}}
.egg-core{animation:egg-beat var(--beat) ease-in-out infinite}
.egg-dare{animation:egg-tease 3.2s ease-in-out infinite}
@media (prefers-reduced-motion: reduce){.egg-core,.egg-dare{animation:none}}`}</style>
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
