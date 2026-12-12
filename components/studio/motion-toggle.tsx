// The motion switch (lib/motion.ts). A switch, not a pressed button: its name stays "Movimento" and the state is announced
// by aria-checked, so a screen reader never hears a label that flips under it. `compact` is the icon alone, for the header.

"use client"

import { setStill } from "@/lib/motion"
import { useStill } from "@/lib/use-still"
import type { Palette } from "./palettes"

export function MotionToggle({ pal, en, compact = false, className = "" }: { pal: Palette; en: boolean; compact?: boolean; className?: string }) {
  const still = useStill()
  const name = en ? "Motion" : "Movimento"
  return (
    <button type="button" role="switch" aria-checked={!still} aria-label={compact ? name : undefined} onClick={() => setStill(!still)}
      title={en ? "Pause the animations on this site" : "Pausa as animações do site"} data-cursor={still ? (en ? "play" : "ligar") : (en ? "pause" : "pausar")}
      className={`s-nav inline-flex min-h-11 items-center gap-2 px-2 font-mono text-[11px] uppercase tracking-[0.22em] ${compact ? "min-w-11 justify-center" : ""} ${className}`} style={{ color: pal.fg }}>
      <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">{still ? <path d="M8 5l11 7-11 7z" /> : <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />}</svg>
      {!compact && <>{name}<span aria-hidden style={{ color: still ? pal.mute : pal.a1 }}>{still ? (en ? "off" : "pausado") : (en ? "on" : "ligado")}</span></>}
    </button>
  )
}
