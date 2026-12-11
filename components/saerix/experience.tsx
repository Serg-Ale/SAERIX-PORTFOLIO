// /saerix — the artist page, as a set. The cover (a poster) is also the way in: its main button starts Flow With Me at 1:24.
// The story chapters muffle the track as if heard from outside; after the records, the drop section holds it back
// and releases it on the track's real drop, straight into the call for the first night. One animation frame drives everything: it reads the sound, writes --bass/--kick/--p to CSS
// and draws the cover.

"use client"

import Link from "next/link"
import { useLocale, useTranslations } from "next-intl"
import { useEffect, useRef, useState } from "react"
import { lxndrLinks } from "@/components/lxndr/lxndr-links"
import { Booking, Drop, Release, Story } from "./chapters"
import { Cover } from "./cover"
import { Records } from "./crate"
import { BPM, DROP_AT, Deck, START_AT } from "./deck"
import { PaletteDots, useSaerixPalette } from "./palette"
import { createStage } from "./visuals"
import "./saerix.css"

const clamp = (v: number) => Math.max(0, Math.min(1, v))
const time = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`

export function SaerixExperience() {
  const t = useTranslations("saerix")
  const locale = useLocale()
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [deck, setDeck] = useState<Deck | null>(null)
  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false) // once the music has been on, booking becomes the cover's main action

  const [palette, choose] = useSaerixPalette()

  useEffect(() => {
    const d = new Deck("/assets/saerix/flow-with-me.mp3")
    const sync = () => {
      setPlaying(d.playing)
      if (d.playing) setStarted(true)
    }
    d.el.addEventListener("play", sync)
    d.el.addEventListener("pause", sync)
    setDeck(d)
    return () => {
      d.el.removeEventListener("play", sync)
      d.el.removeEventListener("pause", sync)
      d.pause()
    }
  }, [])

  useEffect(() => {
    if (!deck) return
    const el = root.current!
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
    const stage = createStage(canvas.current!, "/assets/lxndr/lxndr-hero.jpg", reduced)
    const $ = (s: string) => el.querySelector<HTMLElement>(s)!
    const heroEl = $("[data-hero]"), story = $("[data-story]"), drop = $("[data-drop]"), clock = $("[data-clock]"), records = $("#registros")
    const bars = [...el.querySelectorAll<HTMLElement>("[data-bar]")]
    const cols = [...el.querySelectorAll<HTMLElement>("[data-col]")]
    let raf = 0, armed = true, step = -1

    // how far a tall section has been scrolled through, 0..1
    const through = (r: DOMRect) => clamp(-r.top / Math.max(1, r.height - innerHeight))

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      deck.read(now)
      const L = deck.levels
      el.style.setProperty("--bass", reduced ? "0" : L.bass.toFixed(3))
      el.style.setProperty("--kick", reduced ? "0" : L.kick.toFixed(3))
      const cover = heroEl.getBoundingClientRect().bottom
      el.toggleAttribute("data-cover", cover > innerHeight * 0.4) // the poster has its own buttons, so the player waits
      if (cover > 0) stage.draw(L, now, deck.playing)

      let muffle = 0
      const s = story.getBoundingClientRect()
      const p = through(s)
      story.style.setProperty("--p", p.toFixed(4))
      if (s.top < innerHeight * 0.4 && s.bottom > innerHeight * 0.6) muffle = Math.min(1, p * 6 + 0.35, (1 - p) * 6) * 0.6

      const dr = drop.getBoundingClientRect()
      const q = through(dr)
      drop.style.setProperty("--q", q.toFixed(4))
      const fired = q >= 0.55
      drop.toggleAttribute("data-fired", fired)
      if (!fired && dr.top <= 0 && dr.bottom >= innerHeight) muffle = 0.35 + q
      if (fired && armed && dr.bottom > 0) {
        armed = false
        const at = deck.el.currentTime
        // the finale is Flow With Me's own drop, even if the visitor was on another record; silence stays silent
        const listening = deck.playing || records.hasAttribute("data-playing")
        if (listening && (!deck.playing || at < DROP_AT - 0.2 || at > DROP_AT + 45)) deck.play(DROP_AT).catch(() => {})
      }
      if (q < 0.25) armed = true
      deck.muffle(muffle)

      const beat = deck.playing ? deck.el.currentTime : now / 1000
      const next = Math.floor(beat / (60 / BPM / 4)) % 16
      if (next !== step) {
        step = next
        cols.forEach((c) => c.toggleAttribute("data-on", Number(c.dataset.col) === step))
      }
      bars.forEach((b, i) => { b.style.transform = `scaleY(${0.12 + (L.bins[2 + i * 7] / 255) * 0.88})` })
      clock.textContent = time(deck.el.currentTime)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      stage.stop()
    }
  }, [deck, palette]) // the cover art is drawn again in the new colour

  const toggle = () => {
    if (!deck) return
    if (deck.playing) deck.pause()
    else deck.play(deck.el.currentTime || START_AT).catch(() => setPlaying(false))
  }
  const other = locale === "pt-BR" ? "en" : "pt-BR"

  return (
    <div ref={root} className="sx" data-cover="">
      <header className="sx-nav">
        <Link href={`/${locale}`} className="sx-nav-back">← {t("nav.back")}</Link>
        <nav className="sx-nav-sections" aria-label="SAERIX">
          <a href="#release">Release</a>
          <a href="#historia">{t("nav.story")}</a>
          <a href="#registros">{t("nav.tracks")}</a>
          <a href="#contato">{t("nav.contact")}</a>
        </nav>
        <span className="sx-nav-right">
          <PaletteDots palette={palette} choose={choose} />
          <Link href={`/${other}/saerix`}>{other === "en" ? "EN" : "PT"}</Link>
          <a href="#contato" className="sx-nav-book">{t("nav.book")}</a>
        </span>
      </header>

      <main id="main-content">
        <Cover canvas={canvas} started={started} playing={playing} toggle={toggle} />
        <Release deck={deck} />
        <Story deck={deck} />
        <Records deck={deck} />
        <Drop deck={deck} />
        <Booking />
      </main>

      <div className="sx-player">
        <button type="button" onClick={toggle} aria-label={playing ? t("player.pause") : t("player.play")} className="sx-player-btn">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={playing ? "M6 4h4v16H6zM14 4h4v16h-4z" : "M7 4.5v15l13-7.5z"} fill="currentColor" />
          </svg>
        </button>
        <a href={lxndrLinks.soundcloud} target="_blank" rel="noopener noreferrer" className="sx-player-name">
          <strong>Flow With Me</strong>
          <span>Bunn1, SAERIX · <span data-clock>0:00</span></span>
        </a>
        <span className="sx-player-bars" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => <i key={i} data-bar />)}
        </span>
      </div>
    </div>
  )
}
