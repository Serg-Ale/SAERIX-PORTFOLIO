// PROTOTYPE — throwaway. Switcher (←/→ variant, C palette) + variant mount. Hidden in production builds.

"use client"

import { useCallback, useEffect } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { PALETTES } from "./palettes"
import { PageDescent } from "./page/pages"
import { RecruiterStrip } from "./page/recruiter"
import { TerrainPage } from "./page/terrain"
import { AsciiTerrainPage } from "./page/ascii-terrain"
import { EyePage } from "./page/eye-scene"
import { StudioNav } from "./page/studio-nav"

const VARIANTS = [
  { key: "4", name: "Página · Olho", defaultPal: "sinal" },
  { key: "2", name: "Página · Sinal", defaultPal: "papel" },
  { key: "1", name: "Easter egg · Descida", defaultPal: "brasa" },
  { key: "3", name: "Página · Sinal ASCII", defaultPal: "sinal" },
] as const

export function VisualProtoHost() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const current = params.get("v") ?? "4"
  const active = VARIANTS.find((v) => v.key === current) ?? VARIANTS[0]
  const pal = PALETTES.find((p) => p.key === params.get("c")) ?? PALETTES.find((p) => p.key === active.defaultPal) ?? PALETTES[0]

  const push = useCallback(
    (v: string, c: string) => {
      router.replace(c ? `${pathname}?v=${v}&c=${c}` : `${pathname}?v=${v}`, { scroll: false })
    },
    [pathname, router],
  )

  const goVariant = useCallback(
    (dir: 1 | -1) => {
      const i = Math.max(0, VARIANTS.findIndex((v) => v.key === current))
      push(VARIANTS[(i + dir + VARIANTS.length) % VARIANTS.length].key, "")
      window.scrollTo(0, 0)
    },
    [current, pal.key, push],
  )
  const nextPalette = useCallback(() => {
    const i = PALETTES.findIndex((p) => p.key === pal.key)
    push(current, PALETTES[(i + 1) % PALETTES.length].key)
  }, [current, pal.key, push])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      if (e.metaKey || e.ctrlKey || e.altKey || el?.tagName === "INPUT" || el?.isContentEditable) return
      if (e.key === "ArrowLeft") goVariant(-1)
      if (e.key === "ArrowRight") goVariant(1)
      if (e.key === "c" || e.key === "C") nextPalette()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [goVariant, nextPalette])

  return (
    <>
      {active.key === "4" ? <StudioNav pal={pal} home /> : <RecruiterStrip pal={pal} />}
      <div key={`${active.key}-${pal.key}`}>
        {active.key === "1" && <PageDescent pal={pal} />}
        {active.key === "2" && <TerrainPage pal={pal} />}
        {active.key === "3" && <AsciiTerrainPage pal={pal} />}
        {active.key === "4" && <EyePage pal={pal} />}
      </div>
      {process.env.NODE_ENV !== "production" && (
        <div className="fixed bottom-3 left-1/2 z-[999] scale-90 flex -translate-x-1/2 items-center gap-3 rounded-full border border-white/30 bg-white px-3 py-2 font-mono text-xs text-black shadow-xl">
          <button onClick={() => goVariant(-1)} aria-label="Variante anterior" className="px-2 text-base">←</button>
          <span className="min-w-[13rem] text-center font-bold">{active.key} — {active.name}</span>
          <button onClick={() => goVariant(1)} aria-label="Próxima variante" className="px-2 text-base">→</button>
          <span className="h-4 w-px bg-black/30" />
          <button onClick={nextPalette} className="flex items-center gap-2 px-2 font-bold" aria-label="Trocar paleta (C)">
            <i className="inline-block h-3 w-3 rounded-full" style={{ background: pal.a1 }} />
            <i className="-ml-1 inline-block h-3 w-3 rounded-full" style={{ background: pal.a2 }} />
            C · {pal.name}
          </button>
        </div>
      )}
    </>
  )
}
