// PROTOTYPE — throwaway. Typographic play: every letter is its own span that cycles through different typefaces
// (condensed display, italic serif, heavy mono, slab, grotesk) and settles into the display face. It plays on load and
// again under the cursor. Each letter keeps the width of its final glyph, so the layout never jumps.

"use client"

import { useEffect, useRef } from "react"
import { isStill } from "@/lib/motion"

const FACES: { f: string; s?: string; w?: number }[] = [
  { f: "var(--font-bebas), Impact, sans-serif" },
  { f: "var(--font-literata), Georgia, serif", s: "italic", w: 700 },
  { f: "var(--font-geist-mono), ui-monospace, monospace", w: 800 },
  { f: "Georgia, 'Times New Roman', serif", w: 900 },
  { f: "var(--font-space), system-ui, sans-serif", w: 800 },
  { f: "'Courier New', monospace", w: 700 },
]

export function ShuffleText({ text, className, style, accent, radius = 90, delay = 300, inherit = false, onView = false }: { onView?: boolean; inherit?: boolean; text: string; className?: string; style?: React.CSSProperties; accent?: string; radius?: number; delay?: number }) {
  const root = useRef<HTMLSpanElement>(null)
  const lines = text.split("\n")

  useEffect(() => {
    const el = root.current
    if (!el) return
    const spans = [...el.querySelectorAll<HTMLElement>("[data-ch]")]
    const timers: number[] = []
    const last = new Array(spans.length).fill(0)
    const apply = (s: HTMLElement, i: number, color?: string) => {
      const f = FACES[i]
      s.style.fontFamily = f.f
      s.style.fontStyle = f.s ?? "normal"
      s.style.fontWeight = String(f.w ?? 400)
      s.style.color = color ?? ""
    }
    const settle = (s: HTMLElement) => {
      if (inherit) { s.style.fontFamily = ""; s.style.fontStyle = ""; s.style.fontWeight = ""; s.style.color = "" } else apply(s, 0)
    }
    const play = (s: HTMLElement, frames: number, start = 0) => {
      for (let k = 0; k < frames; k++) {
        timers.push(window.setTimeout(() => apply(s, 1 + Math.floor(Math.random() * (FACES.length - 1)), accent), start + k * 55))
      }
      timers.push(window.setTimeout(() => settle(s), start + frames * 55))
    }
    const reduce = isStill()
    // freeze each letter at the width of its final glyph, then run the intro
    const init = () => {
      spans.forEach((s) => {
        settle(s)
        s.style.width = ""
        const w = s.getBoundingClientRect().width
        if (s.dataset.ch !== " ") { s.style.width = `${w}px`; s.style.textAlign = "center" }
      })
      if (reduce) return
      spans.forEach((s, i) => play(s, 7 + (i % 4), delay + i * 45))
      // if the widths were taken on a fallback face, take them again once every letter has settled on the real one
      timers.push(window.setTimeout(refreeze, delay + spans.length * 45 + 11 * 55 + 60))
    }
    const refreeze = () => {
      spans.forEach((s) => {
        if (s.dataset.ch === " ") return
        s.style.width = ""
        s.style.width = `${s.getBoundingClientRect().width}px`
      })
    }
    const ready = (document as Document & { fonts?: FontFaceSet }).fonts?.ready ?? Promise.resolve()
    let cancelled = false
    let io: IntersectionObserver | undefined
    // fonts.ready can resolve before the display face has even started loading (nothing pending yet); then the widths
    // are frozen on the fallback font and the word looks letter-spaced. Ask for the face itself first.
    const fam = spans[0] ? getComputedStyle(spans[0]).fontFamily : ""
    const face = fam ? ready.then(() => (document as Document & { fonts?: FontFaceSet }).fonts?.load(`1em ${fam}`)).catch(() => undefined) : ready
    face.then(() => {
      if (cancelled) return
      if (!onView) return init()
      spans.forEach((s) => { s.style.visibility = "hidden" })
      io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return
        io?.disconnect()
        spans.forEach((s) => { s.style.visibility = "" })
        init()
      }, { threshold: 0.3 })
      io.observe(el)
    })

    const onMove = (e: PointerEvent) => {
      if (reduce) return
      const now = performance.now()
      spans.forEach((s, i) => {
        if (s.dataset.ch === " " || now - last[i] < 650) return
        const r = s.getBoundingClientRect()
        if (r.bottom < 0 || r.top > innerHeight) return
        const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2))
        if (d < radius) { last[i] = now; play(s, 4) }
      })
    }
    addEventListener("pointermove", onMove)
    // the size is fluid (clamp/vw): frozen widths must follow a resize or a rotated phone
    let rz = 0
    const onResize = () => { clearTimeout(rz); rz = window.setTimeout(refreeze, 120) }
    addEventListener("resize", onResize)
    return () => {
      clearTimeout(rz)
      removeEventListener("resize", onResize)
      cancelled = true
      io?.disconnect()
      timers.forEach(clearTimeout)
      removeEventListener("pointermove", onMove)
    }
  }, [text, accent, radius, delay, inherit, onView])

  return (
    <span ref={root} className={className} style={style}>
      <span className="sr-only">{text.replace("\n", " ")}</span>
      {lines.map((ln, li) => (
        <span key={li} className="block" aria-hidden>
          {(ln.match(/\S+|\s+/g) ?? []).map((w, wi) => {
            const chars = [...w].map((c, ci) => (
              <span key={ci} data-ch={c} className="inline-block whitespace-pre" style={inherit ? undefined : { fontFamily: FACES[0].f }}>{c}</span>
            ))
            // a word never breaks across lines; spaces stay breakable
            return /\s/.test(w) ? <span key={wi}>{chars}</span> : <span key={wi} className="inline-block whitespace-nowrap">{chars}</span>
          })}
        </span>
      ))}
    </span>
  )
}
