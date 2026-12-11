// The SAERIX colour can be swapped. The artist page and the press kit share the choice; palette.css holds the values.

"use client"

import { useTranslations } from "next-intl"
import { useCallback, useEffect, useState } from "react"
import "./palette.css"

const PALETTES = { violeta: "#8250ff", acido: "#c6ff3d", vermelho: "#e0312b", azul: "#2457ff" } as const
export type Palette = keyof typeof PALETTES

// the choice comes from ?cor= in the address, or from the last visit
export function useSaerixPalette() {
  const [palette, setPalette] = useState<Palette>("violeta")
  const choose = useCallback((key: Palette) => {
    document.documentElement.dataset.sxPal = key
    setPalette(key)
    try { localStorage.setItem("sx-pal", key) } catch {} // storage can be blocked; the choice still applies now
  }, [])
  useEffect(() => {
    let saved: string | null = null
    try { saved = localStorage.getItem("sx-pal") } catch {}
    const asked = new URLSearchParams(location.search).get("cor") ?? saved
    if (asked && Object.hasOwn(PALETTES, asked)) choose(asked as Palette)
  }, [choose])
  return [palette, choose] as const
}

export function PaletteDots({ palette, choose }: { palette: Palette; choose: (key: Palette) => void }) {
  const t = useTranslations("saerix.palette")
  return (
    <span className="sx-palettes" role="group" aria-label={t("label")}>
      {(Object.keys(PALETTES) as Palette[]).map((key) => (
        <button key={key} type="button" className="sx-dot" aria-pressed={palette === key} aria-label={t(key)} title={t(key)} style={{ background: PALETTES[key] }} onClick={() => choose(key)} />
      ))}
    </span>
  )
}
