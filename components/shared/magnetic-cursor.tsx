"use client"

// The site's cursor. A dot that follows the pointer exactly and a ring that trails it. Over anything clickable the ring
// grows and takes the palette's accent, and a tag beside it says what will happen ("ver caso", "abrir ↗", "ir →"),
// so a visitor never has to guess what is a link; the ring stays light and the tag sits off to the side, so neither
// covers the thing being pointed at. The label comes from data-cursor when an element sets one, otherwise from the
// link itself (external, e-mail, same-page anchor, another page); buttons and tabs fill without a label.
// Mouse only ((hover: hover) and (pointer: fine)) and never with reduced motion: there the system cursor stays, and
// the system cursor is hidden only while this one is running (html.cursor-on), so a failure never leaves you blind.
// Colours come from the palette (--pal-*, written by usePalette). Only transform and opacity change.

import { useEffect, useRef } from "react"
import { useStill } from "@/lib/use-still"

const CLICKABLE = 'a[href], button, [role="tab"], summary, label[for], [data-cursor]'

function labelFor(el: Element, en: boolean): string {
  // a button already says what it does in its own words: the ring is enough
  if (el.matches(".s-btn, .s-ghost")) return ""
  const own = el.getAttribute("data-cursor")
  if (own !== null) return own
  if (el.tagName !== "A") return ""
  const a = el as HTMLAnchorElement
  const href = a.getAttribute("href") ?? ""
  if (href.startsWith("mailto:")) return "e-mail"
  const url = new URL(a.href, location.href)
  if (url.origin !== location.origin || a.target === "_blank") return en ? "open ↗" : "abrir ↗"
  if (url.pathname === location.pathname && url.hash) return en ? "go ↓" : "ir ↓"
  if (/\.pdf$/i.test(url.pathname)) return en ? "download" : "baixar"
  return en ? "go →" : "ir →"
}

export function MagneticCursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const fill = useRef<HTMLDivElement>(null)
  const text = useRef<HTMLSpanElement>(null)
  const tag = useRef<HTMLDivElement>(null)

  const still = useStill()
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return
    if (still) return
    const html = document.documentElement
    const d = dot.current!, r = ring.current!, f = fill.current!, t = text.current!, g = tag.current!
    const m = { x: -100, y: -100 }, c = { x: -100, y: -100 }
    let scale = 1, target = 1, raf = 0, shown = false, over: Element | null = null, down = false

    const paint = () => {
      raf = requestAnimationFrame(paint)
      c.x += (m.x - c.x) * 0.2
      c.y += (m.y - c.y) * 0.2
      scale += (target * (down ? 0.86 : 1) - scale) * 0.22
      d.style.transform = `translate3d(${m.x}px, ${m.y}px, 0) translate(-50%, -50%)`
      r.style.transform = `translate3d(${c.x}px, ${c.y}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`
      // the tag keeps to the lower right, or flips left near the right edge so it never leaves the screen
      const flip = c.x > innerWidth - 160
      g.style.transform = `translate3d(${c.x + (flip ? -26 : 26)}px, ${c.y + 22}px, 0)${flip ? " translateX(-100%)" : ""}`
    }
    let said = ""
    const set = (el: Element | null) => {
      const typing = !!el && el.matches("input, textarea, select, [contenteditable='true']")
      const label = el && !typing ? labelFor(el, html.lang.startsWith("en")) : ""
      // the same element can change what it says (the eye's stage does, as the page scrolls)
      if (el === over && label === said) return
      over = el
      said = label
      const on = !!el && !typing
      target = on ? 1.55 : 1
      f.style.opacity = on ? "1" : "0"
      t.textContent = label
      g.style.opacity = label ? "1" : "0"
      d.style.opacity = on || typing ? "0" : "1"
      r.style.opacity = typing ? "0" : "1"
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      m.x = e.clientX
      m.y = e.clientY
      if (!shown) {
        shown = true
        c.x = m.x
        c.y = m.y
        d.style.visibility = r.style.visibility = g.style.visibility = "visible"
      }
      const hit = (e.target as Element | null)?.closest?.(`${CLICKABLE}, input, textarea, select, [contenteditable='true']`) ?? null
      set(hit && hit.getAttribute("data-cursor") === "none" ? null : hit)
    }
    const leave = () => { shown = false; d.style.visibility = r.style.visibility = g.style.visibility = "hidden" }
    const press = () => { down = true }
    const release = () => { down = false }

    html.classList.add("cursor-on")
    raf = requestAnimationFrame(paint)
    addEventListener("pointermove", move, { passive: true })
    addEventListener("pointerdown", press)
    addEventListener("pointerup", release)
    document.addEventListener("pointerleave", leave)
    // a page change can remove the element under the pointer without a pointermove
    const reset = () => set(null)
    addEventListener("popstate", reset)
    addEventListener("portal:arrived", reset)
    return () => {
      html.classList.remove("cursor-on")
      cancelAnimationFrame(raf)
      removeEventListener("pointermove", move)
      removeEventListener("pointerdown", press)
      removeEventListener("pointerup", release)
      document.removeEventListener("pointerleave", leave)
      removeEventListener("popstate", reset)
      removeEventListener("portal:arrived", reset)
    }
  }, [still])

  return (
    <>
      <div ref={ring} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[9999]"
        style={{ width: 34, height: 34, visibility: "hidden", willChange: "transform", transition: "opacity .2s" }}>
        <div className="absolute inset-0 rounded-full" style={{ border: "1.5px solid var(--pal-fg)", boxShadow: "0 0 0 1px rgba(0,0,0,.55), inset 0 0 0 1px rgba(0,0,0,.55)", opacity: 0.8 }} />
        {/* over a target: an accent rim and a faint wash, light enough to read what is underneath */}
        <div ref={fill} className="absolute inset-0 rounded-full" style={{ border: "2px solid var(--pal-a1)", background: "color-mix(in srgb, var(--pal-a1) 18%, transparent)", opacity: 0, transition: "opacity .2s" }} />
      </div>
      <div ref={tag} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[9999] whitespace-nowrap px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em]"
        style={{ background: "var(--pal-a1)", color: "var(--pal-bg)", visibility: "hidden", opacity: 0, willChange: "transform", transition: "opacity .15s" }}>
        <span ref={text} />
      </div>
      <div ref={dot} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[9999] h-1.5 w-1.5 rounded-full"
        style={{ background: "var(--pal-fg)", boxShadow: "0 0 0 1.5px rgba(0,0,0,.65)", visibility: "hidden", transition: "opacity .15s" }} />
    </>
  )
}
