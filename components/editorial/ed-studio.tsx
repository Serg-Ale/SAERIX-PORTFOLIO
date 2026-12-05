// The editorial area (Laboratório, Ensaios) inside the studio: same nav, footer, palette and page change.
// The palette feeds the --ed-* tokens, so the switcher recolours the reading pages too. Each series keeps a voice:
// the lab is a technical notebook (a2, the colour of "system", on a blueprint grid); essays are long-form reading (a1,
// the colour of "voice", serif titles on a clean page). Internal links leave through the studio's scan line.

"use client"

import { useEffect } from "react"
import { usePalette, PaletteSwitcher } from "@/components/studio/palette"
import { rgb, type Palette } from "@/components/studio/palettes"
import { StudioNav } from "@/components/studio/page/studio-nav"
import { StudioFooter, useArrived, useGo } from "@/components/studio/page/studio"

const mix = (a: string, b: string, t: number) => {
  const A = rgb(a), B = rgb(b)
  return `#${A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("")}`
}

function tokens(p: Palette) {
  return `
:root .ed.ed {
  --ed-bg: ${p.bg}; --ed-surface: ${mix(p.bg, p.fg, 0.04)}; --ed-text: ${p.fg}; --ed-body: ${mix(p.fg, p.bg, 0.14)};
  --ed-muted: ${p.mute}; --ed-line: ${p.fg}21; --ed-line-strong: ${p.fg}47; --ed-edge: ${p.fg}6b;
  --ed-lab: ${p.a2}; --ed-essay: ${p.a1}; --ed-shadow: none; --ed-grid: ${p.fg}14;
}
html, body { background: ${p.bg}; }`
}

// a readable name for the destination of an editorial link
function describe(a: HTMLAnchorElement, path: string, en: boolean) {
  const m = path.match(/^\/(laboratorio|ensaios)(?:\/([^/?#]+))?/)
  const kicker = !m ? (en ? "Home" : "Início") : m[1] === "laboratorio" ? (en ? "Laboratory" : "Laboratório") : m[2] ? (en ? "Essay" : "Ensaio") : (en ? "Essays" : "Ensaios")
  if (!m) return { title: "SÉRGIO ALEXANDRE", kicker }
  if (!m[2]) return { title: kicker.toUpperCase(), kicker }
  const named = a.querySelector(".ed-row-title, h2, h3, strong")?.textContent || a.textContent || m[2].replace(/-/g, " ")
  const title = named.replace(/\b(LAB|ENS)-\d+\b/g, "").replace(/\s+/g, " ").trim()
  return { title: title.length > 48 ? title.slice(0, 47) + "…" : title, kicker }
}

export function EdStudio({ series }: { series: "lab" | "essay" }) {
  const pal = usePalette()
  const go = useGo(pal)
  useArrived()
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element).closest?.("a") as HTMLAnchorElement | null
      if (!a || !a.closest(".ed") || a.hasAttribute("data-go") || a.target || a.hasAttribute("download")) return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin) return
      if (url.pathname === location.pathname) return // same page: anchors, filters
      const path = url.pathname.replace(/^\/(en|pt-BR)(?=\/|$)/, "") || "/"
      // capture phase, before next/link handles it
      e.preventDefault()
      e.stopPropagation()
      const locale = location.pathname.match(/^\/(en|pt-BR)(?=\/|$)/)?.[0] ?? ""
      const dest = /^\/(en|pt-BR)(\/|$)/.test(url.pathname) ? url.pathname : locale + url.pathname
      go(dest + url.search + url.hash, describe(a, path, locale === "/en"))
    }
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [go])
  return (
    <>
      <style>{tokens(pal)}</style>
      <StudioNav pal={pal} current={series === "lab" ? "laboratorio" : "ensaios"} />
      <PaletteSwitcher />
    </>
  )
}

export function EdFooter() {
  const pal = usePalette()
  return <StudioFooter pal={pal} />
}
