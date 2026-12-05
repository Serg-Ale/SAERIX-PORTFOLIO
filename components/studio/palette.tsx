// The studio's palette, while the final one is not decided. The choice lives in localStorage, so it follows the
// visitor from page to page (the transition panel, the menu and every page read the same one).
// The switcher shows in development; in production it stays hidden unless the page was opened once with ?paletas
// (?paletas=0 hides it again). ?c=<key> picks a palette directly. Keyboard: C cycles while the switcher is shown.

"use client"

import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react"
import { DEFAULT_PALETTE, PALETTE_KEY, PALETTES, type Palette } from "./palettes"
import "./affordance.css"

export { DEFAULT_PALETTE }
const KEY = PALETTE_KEY
const UNLOCK = "studio-palettes"
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((f) => f())
const subscribe = (f: () => void) => {
  listeners.add(f)
  addEventListener("storage", f)
  return () => {
    listeners.delete(f)
    removeEventListener("storage", f)
  }
}
const readKey = () => {
  const k = localStorage.getItem(KEY)
  return k && PALETTES.some((p) => p.key === k) ? k : DEFAULT_PALETTE
}

export function setPalette(key: string) {
  localStorage.setItem(KEY, key)
  emit()
}

// the server and the first client render use the default; the stored choice applies right after hydration
// The pre-paint script (paletteScript, in the root layout) hides the page when the stored palette is not the default;
// it shows again once the stored palette has been rendered, so nobody sees the default flash first.
export function usePalette(): Palette {
  const key = useSyncExternalStore(subscribe, readKey, () => DEFAULT_PALETTE)
  const pal = PALETTES.find((p) => p.key === key) ?? PALETTES[0]
  useLayoutEffect(() => {
    if (key !== readKey()) return
    const d = document.documentElement
    d.style.background = pal.bg
    for (const k of ["bg", "fg", "mute", "a1", "a2"] as const) d.style.setProperty(`--pal-${k}`, pal[k])
    d.removeAttribute("data-pal-wait")
  }, [key, pal])
  return pal
}


export function PaletteSwitcher() {
  const pal = usePalette()
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const q = new URLSearchParams(location.search)
    if (q.has("paletas")) q.get("paletas") === "0" ? localStorage.removeItem(UNLOCK) : localStorage.setItem(UNLOCK, "1")
    const c = q.get("c")
    if (c && PALETTES.some((p) => p.key === c)) setPalette(c)
    setShown(process.env.NODE_ENV !== "production" || localStorage.getItem(UNLOCK) === "1")
  }, [])
  const next = () => setPalette(PALETTES[(PALETTES.findIndex((p) => p.key === pal.key) + 1) % PALETTES.length].key)
  useEffect(() => {
    if (!shown) return
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      if (e.metaKey || e.ctrlKey || e.altKey || el?.tagName === "INPUT" || el?.tagName === "TEXTAREA" || el?.isContentEditable) return
      if (e.key === "c" || e.key === "C") next()
    }
    addEventListener("keydown", onKey)
    return () => removeEventListener("keydown", onKey)
  })
  if (!shown) return null
  return (
    <div className="fixed bottom-3 left-1/2 z-[999] flex -translate-x-1/2 items-center gap-1 rounded-full border px-1.5 py-1 font-mono text-[11px] shadow-xl"
      style={{ background: "#fff", color: "#000", borderColor: "#0003" }} role="group" aria-label="Paleta de cores (C troca)">
      {PALETTES.map((p) => (
        <button key={p.key} onClick={() => setPalette(p.key)} aria-pressed={p.key === pal.key} title={p.name}
          className="flex items-center gap-1.5 rounded-full px-2.5 py-1 font-bold" style={{ background: p.key === pal.key ? "#0000000f" : "transparent", opacity: p.key === pal.key ? 1 : 0.55 }}>
          <i className="inline-block h-3 w-3 rounded-full" style={{ background: p.bg, boxShadow: "0 0 0 1px #0004" }} />
          <i className="-ml-1.5 inline-block h-3 w-3 rounded-full" style={{ background: p.a1 }} />
          <i className="-ml-1.5 inline-block h-3 w-3 rounded-full" style={{ background: p.a2 }} />
          <span className="hidden sm:inline">{p.name}</span>
        </button>
      ))}
    </div>
  )
}
