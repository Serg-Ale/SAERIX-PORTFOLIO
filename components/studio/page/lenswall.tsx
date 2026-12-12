// PROTOTYPE — throwaway. Lenswall: one long pinned section. Scrolling steps through five beats; the video jumps to the
// beat's segment and loops only that segment, so the clip stays fluid (native playback, no scrubbing) while the scroll
// decides what the visitor sees. Copy is deliberately tiny: a headline and one line per beat.

"use client"

import { useEffect, useRef, useState } from "react"
import type { Palette } from "../palettes"
import { useStickyProgress } from "./scroll"
import { Reveal } from "./reveal"
import { ShuffleText } from "./shuffle"
import { useStill } from "@/lib/use-still"

const mono = "font-mono text-[11px] uppercase tracking-[0.3em]"
const bebas = { fontFamily: "var(--font-bebas)" } as const
const serif = { fontFamily: "var(--font-literata)" } as const

// segments of /work/lenswall.* in seconds (layout changes recorded at fixed times)
const BEATS = [
  { t: "LENTES QUE SEGUEM O QUE IMPORTA.", d: "Acha a câmera, o texto e o movimento, e enquadra cada parte do quadro.", from: 0.2, to: 12.3 },
  { t: "TRICROMIA.", d: "O quadro três vezes: só o vermelho, só o azul, só o verde.", from: 12.7, to: 17.3 },
  { t: "ESPECTRO.", d: "Doze lentes, uma por cor, sempre no mesmo lugar: um mapa.", from: 17.7, to: 22.3 },
  { t: "PAREDÃO.", d: "O quadro inteiro repetido até preencher o monitor.", from: 22.7, to: 26.3 },
  { t: "FILTROS.", d: "Matrix, âmbar, gelo: a mesma cena, outro clima.", from: 26.7, to: 31.3 },
] as const

const STACK = ["Python", "Qt Quick", "PipeWire", "OpenCV", "KWin"]

export function Lenswall({ pal, id }: { pal: Palette; id?: string }) {
  const video = useRef<HTMLVideoElement>(null)
  const [beat, setBeat] = useState(0)
  const [load, setLoad] = useState(false)
  const state = useRef({ beat: 0, inView: false, reduced: false })

  const root = useStickyProgress<HTMLElement>((p, inView) => {
    const b = Math.min(BEATS.length - 1, Math.floor(p * BEATS.length * 0.999))
    state.current.inView = inView
    if (b !== state.current.beat) {
      state.current.beat = b
      setBeat(b)
      const v = video.current
      if (v && v.readyState > 0) v.currentTime = BEATS[b].from
    }
  }, 0.12)

  // load the file only when the section is near; play only while it is on screen; loop only the current segment
  const still = useStill()
  useEffect(() => {
    state.current.reduced = still
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setLoad(true) }, { rootMargin: "1200px 0px" })
    io.observe(el)
    let raf = 0
    const tick = () => {
      const v = video.current
      const s = state.current
      if (v && v.src && s.reduced && !v.paused) v.pause()
      if (v && v.src && !s.reduced) {
        const seg = BEATS[s.beat]
        if (s.inView && v.paused) v.play().catch(() => {})   // with preload="none", play() is what starts the download
        if (!s.inView && !v.paused) v.pause()
        if (v.readyState > 1 && (v.currentTime >= seg.to || v.currentTime < seg.from - 0.6)) v.currentTime = seg.from
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [root, still])

  const b = BEATS[beat]
  return (
    <section ref={root} id={id} className="relative" style={{ height: `${BEATS.length * 80 + 100}vh`, background: pal.bg, color: pal.fg }}>
      <div className="absolute inset-x-0 top-0 h-px" style={{ background: pal.fg }} />
      <div className="sticky top-0 flex h-screen items-center overflow-hidden px-6 md:px-16">
        {/* a wash of the beat's colour behind the video: cross-fades per beat */}
        {BEATS.map((_, i) => (
          <div key={i} aria-hidden className="pointer-events-none absolute inset-0 transition-opacity duration-700"
            style={{ opacity: beat === i ? 1 : 0, background: `radial-gradient(60% 70% at 72% 50%, ${i % 2 ? pal.a2 : pal.a1}2e, transparent 70%)` }} />
        ))}

        <div className="relative z-10 grid w-full items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] md:gap-14">
          <div className="order-2 md:order-1">
            <p className={mono} style={{ color: pal.a1 }}>projeto próprio · lenswall</p>
            <div className="mt-3 flex items-end gap-5 md:mt-5">
              <span className="text-[clamp(3rem,11vw,9rem)] leading-[0.8]" style={{ ...bebas, color: "transparent", WebkitTextStroke: `1.5px ${pal.fg}` }}>
                {String(beat + 1).padStart(2, "0")}
              </span>
              <span className={`${mono} pb-2`} style={{ color: pal.mute }}>/ {String(BEATS.length).padStart(2, "0")}</span>
            </div>
            <h2 key={beat} className="mt-4 text-[clamp(2.2rem,6.2vw,5.6rem)] leading-[0.86]" style={bebas}>
              <ShuffleText text={b.t} accent={pal.a1} radius={90} delay={0} />
            </h2>
            <Reveal key={`d${beat}`} y={14} delay={120}>
              <p className="mt-4 max-w-md text-xl italic leading-snug" style={{ ...serif, color: pal.mute }}>{b.d}</p>
            </Reveal>

            <div className="mt-5 flex gap-2 md:mt-8" aria-hidden>
              {BEATS.map((_, i) => (
                <i key={i} className="block h-[3px] flex-1 transition-colors duration-500" style={{ background: i <= beat ? pal.a1 : `${pal.fg}33` }} />
              ))}
            </div>
            <div className="mt-6 hidden flex-wrap gap-2 md:flex">
              {STACK.map((k) => <span key={k} className={`${mono} px-3 py-1.5`} style={{ border: `1px solid ${pal.fg}66` }}>{k}</span>)}
            </div>
            <p className={`${mono} mt-5 hidden md:block`} style={{ color: pal.mute }}>tudo local · nada sai da máquina</p>
          </div>

          <figure className="order-1 mx-auto w-full max-w-[min(100%,calc(44vh*0.9))] md:order-2 md:max-w-[min(100%,calc(78vh*0.9))]" aria-label="Demonstração do lenswall: o mesmo vídeo em lentes, com uma live à esquerda e um desenho à direita">
            <div className="relative overflow-hidden" style={{ border: `1.5px solid ${pal.fg}`, boxShadow: `10px 10px 0 ${pal.a1}`, background: "#000", aspectRatio: "720 / 796" }}>
              <video ref={video} src={load ? "/work/lenswall.mp4" : undefined} poster="/work/lenswall-poster.jpg"
                muted loop playsInline preload="none" className="absolute inset-0 h-full w-full object-cover" />
              <i aria-hidden className="absolute inset-y-0 left-1/2 block w-px" style={{ background: `${pal.fg}88` }} />
            </div>
            <figcaption className={`${mono} mt-4 grid grid-cols-2`} style={{ color: pal.mute }}>
              <span>ao vivo · com câmera</span>
              <span className="text-right">desenho</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
