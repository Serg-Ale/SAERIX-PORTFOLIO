// PROTOTYPE — throwaway. Depth ruler: vertical nav with a marker that follows the scroll; click to jump.

"use client"

import { useEffect, useState } from "react"
import type { Palette } from "../palettes"

export type Act = { id: string; label: string }
const mono = "font-mono text-[11px] uppercase tracking-[0.25em]"
const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })

function useActive(acts: Act[]) {
  const [active, setActive] = useState(acts[0].id)
  const [depth, setDepth] = useState(0)
  useEffect(() => {
    const on = () => {
      let cur = acts[0].id
      for (const a of acts) {
        const el = document.getElementById(a.id)
        if (el && el.getBoundingClientRect().top <= innerHeight * 0.45) cur = a.id
      }
      setActive(cur)
      setDepth(Math.round((scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)) * 100))
    }
    on()
    addEventListener("scroll", on, { passive: true })
    return () => removeEventListener("scroll", on)
  }, [acts])
  return { active, depth }
}

export function DepthNav({ pal, acts }: { pal: Palette; acts: Act[] }) {
  const { active, depth } = useActive(acts)
  const [show, setShow] = useState(false)
  useEffect(() => {
    const on = () => setShow(scrollY > innerHeight * 0.8)
    on()
    addEventListener("scroll", on, { passive: true })
    return () => removeEventListener("scroll", on)
  }, [])
  return (
    <nav aria-label="Profundidade" className="group fixed bottom-24 right-3 top-24 z-50 hidden w-28 transition-opacity duration-500 md:block" style={{ opacity: show ? 1 : 0, pointerEvents: show ? "auto" : "none" }}>
      <div className="absolute bottom-0 right-2 top-0 w-px" style={{ background: `${pal.fg}33` }} />
      <div className="absolute right-0 h-4 w-4 -translate-y-1/2 rounded-full" style={{ top: `${depth}%`, background: pal.a1, boxShadow: `0 0 18px ${pal.a1}` }} />
      <span className={`${mono} absolute -top-6 right-0`} style={{ color: pal.mute }}>{String(depth).padStart(3, "0")} m</span>
      {acts.map((a, i) => (
        <button key={a.id} onClick={() => go(a.id)} className={`${mono} absolute right-7 px-1 text-right transition-opacity duration-300 ${active === a.id ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`} style={{ top: `${(i / (acts.length - 1)) * 100}%`, transform: "translateY(-50%)", color: active === a.id ? pal.a1 : pal.fg, background: pal.bg }}>
          {a.label}
        </button>
      ))}
    </nav>
  )
}
