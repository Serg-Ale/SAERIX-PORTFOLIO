// The records, as a turntable you can play with: pick one and it starts at the moment SAERIX chose. Tap the disc
// to pause, drag it or the bar to move through the track. Club tracks and piano pieces are two sides of the crate,
// each with its own room; changing sides goes quiet first, and every song comes up gently.
//
// The disc is dropped on the platter when the section first comes into view, and again for every record you pick. It
// only turns, and the needle only lands, once sound is really coming out: while a track is still loading the disc sits
// still and a ring runs around it. The platter has weight, so it spins up and coasts down instead of snapping.
//
// Flow With Me plays from the page's own file. The others play through SoundCloud's widget, driven by its API.

"use client"

import { useTranslations } from "next-intl"
import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react"
import { Ascii } from "./ascii"
import { type Deck, START_AT } from "./deck"
import { SIDES, type Side, TRACKS } from "./tracks"
import { useReveal } from "./use-reveal"

const PICK = "track1" // the one a first-time visitor is told to hear

/** Raise a volume from silence over a second and a half. */
function swell(set: (level: number) => void) {
  let level = 0
  set(0)
  const timer = setInterval(() => {
    level = Math.min(1, level + 0.07)
    set(level)
    if (level >= 1) clearInterval(timer)
  }, 100)
}

type Widget = {
  bind(event: string, listener: (data?: { currentPosition: number }) => void): void
  play(): void
  pause(): void
  toggle(): void
  seekTo(ms: number): void
  setVolume(percent: number): void
  getDuration(done: (ms: number) => void): void
}
type SoundCloud = { Widget: ((frame: HTMLIFrameElement) => Widget) & { Events: Record<"READY" | "PLAY" | "PAUSE" | "FINISH" | "PLAY_PROGRESS", string> } }
const sc = () => (window as unknown as { SC?: SoundCloud }).SC

let api: Promise<void> | null = null
function loadApi() {
  api ??= new Promise((done, fail) => {
    const script = document.createElement("script")
    script.src = "https://w.soundcloud.com/player/api.js"
    script.onload = () => done()
    script.onerror = () => { api = null; fail() }
    document.head.append(script)
  })
  return api
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`

export function Records({ deck }: { deck: Deck | null }) {
  const t = useTranslations("lxndr.releases")
  const s = useTranslations("saerix.records")
  const [current, setCurrent] = useState(PICK)
  const [remote, setRemote] = useState<string | null>(null) // the track loaded in the SoundCloud frame
  const [ready, setReady] = useState(false) // SoundCloud's API is on the page
  const [playing, setPlaying] = useState(false) // sound is coming out, not merely asked for
  const [cueing, setCueing] = useState(false) // asked for, still loading
  const [settling, setSettling] = useState(false) // a disc is still coming down: the needle waits for it
  const [section, reveal] = useReveal<HTMLElement>(0.3)
  const [time, setTime] = useState(START_AT)
  const [duration, setDuration] = useState(240)
  const frame = useRef<HTMLIFrameElement>(null)
  const widget = useRef<Widget | null>(null)
  const jump = useRef<number | null>(null) // where to go as soon as SoundCloud starts playing
  const disc = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ angle: number; at: number; turned: number } | null>(null)
  const dragged = useRef(false)
  const angle = useRef(0)
  const speed = useRef(0) // degrees per millisecond

  const track = TRACKS.find((x) => x.key === current)!
  const title = t(`${current}.title`)

  // the page's own track: let it win if the visitor starts it from the bar at the bottom
  useEffect(() => {
    if (!deck) return
    const takeOver = () => {
      widget.current?.pause()
      setRemote(null)
      setCurrent("track1")
    }
    deck.el.addEventListener("play", takeOver)
    return () => deck.el.removeEventListener("play", takeOver)
  }, [deck])

  useEffect(() => {
    if (!deck || track.sc) return
    const el = deck.el
    const follow = () => {
      setDuration(el.duration || 240)
      if (!drag.current) setTime(el.currentTime || track.moment)
    }
    const live = () => setPlaying(true)
    const silent = () => setPlaying(false)
    setPlaying(!el.paused && el.readyState >= 3)
    follow()
    el.addEventListener("playing", live)
    for (const event of ["pause", "waiting", "ended"]) el.addEventListener(event, silent)
    const timer = setInterval(follow, 250)
    return () => {
      clearInterval(timer)
      el.removeEventListener("playing", live)
      for (const event of ["pause", "waiting", "ended"]) el.removeEventListener(event, silent)
    }
  }, [deck, track])

  // the SoundCloud tracks
  useEffect(() => {
    if (!remote || !ready || !frame.current) return
    const SC = sc()
    if (!SC) return
    let gone = false
    const w = SC.Widget(frame.current)
    const on = SC.Widget.Events
    widget.current = w
    w.bind(on.READY, () => { w.getDuration((ms) => { if (!gone) setDuration(ms / 1000) }); w.setVolume(0); w.play() })
    w.bind(on.PAUSE, () => { if (!gone) setPlaying(false) })
    w.bind(on.FINISH, () => { if (!gone) setPlaying(false) })
    w.bind(on.PLAY_PROGRESS, (data) => {
      if (gone || !data) return
      if (jump.current !== null) {
        w.seekTo(jump.current * 1000) // it only listens once it is playing
        jump.current = null
        swell((v) => w.setVolume(v * 100))
      } else {
        setPlaying(true) // the position is moving: that is sound
        if (!drag.current) setTime(data.currentPosition / 1000)
      }
    })
    return () => { gone = true; widget.current = null }
  }, [remote, ready])

  // asked for but never started (blocked, offline): stop showing the loading ring
  useEffect(() => {
    if (playing) setCueing(false)
    if (!cueing) return
    const timer = setTimeout(() => setCueing(false), 15000)
    return () => clearTimeout(timer)
  }, [playing, cueing])

  // a new record lands at rest
  useEffect(() => {
    angle.current = 0
    speed.current = 0
    if (reveal !== "seen") return
    setSettling(true)
    const timer = setTimeout(() => setSettling(false), 1000)
    return () => clearTimeout(timer)
  }, [current, reveal])

  // the disc turns while there is sound: 33 rpm, reached in about a second and coasted down from when it stops
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let raf = 0, last = performance.now()
    const spin = (now: number) => {
      const dt = Math.min(now - last, 50)
      last = now
      speed.current += ((playing ? 0.2 : 0) - speed.current) * (1 - Math.exp(-dt / (playing ? 380 : 650)))
      if (!drag.current) {
        angle.current += speed.current * dt
        if (disc.current) disc.current.style.rotate = `${angle.current}deg`
      }
      if (playing || speed.current > 0.002) raf = requestAnimationFrame(spin)
    }
    raf = requestAnimationFrame(spin)
    return () => cancelAnimationFrame(raf)
  }, [playing])

  /** Put a track on and start it at its moment. */
  const cue = (key: string) => {
    const next = TRACKS.find((x) => x.key === key)!
    setCurrent(key)
    setTime(next.moment)
    setCueing(true)
    if (!next.sc) {
      widget.current?.pause()
      setRemote(null)
      if (!deck) return
      swell((v) => { deck.el.volume = v })
      deck.play(next.moment).catch(() => setCueing(false))
      return
    }
    deck?.pause() // two songs at once is noise
    if (remote === key && widget.current) {
      const w = widget.current
      swell((v) => w.setVolume(v * 100))
      w.seekTo(next.moment * 1000)
      w.play()
      return
    }
    setPlaying(false)
    setDuration(next.moment + 120) // a guess until SoundCloud says
    jump.current = next.moment
    setRemote(key)
    loadApi().then(() => setReady(true)).catch(() => setCueing(false))
  }

  /** Change sides: silence, then the first record of the other side, waiting for play. */
  const flip = (to: Side) => {
    if (to === track.side) return
    const first = TRACKS.find((x) => x.side === to)!
    deck?.pause()
    widget.current?.pause()
    setRemote(null)
    setPlaying(false)
    setCueing(false)
    setCurrent(first.key)
    setTime(first.moment)
    setDuration(first.moment + 120)
  }

  const toggle = () => {
    if (playing || cueing) {
      deck?.pause()
      widget.current?.pause()
      setCueing(false)
    } else if (!track.sc) {
      setCueing(true)
      deck?.play(deck.el.currentTime || track.moment).catch(() => setCueing(false))
    } else if (remote === current && widget.current) {
      setCueing(true)
      widget.current.play()
    } else cue(current)
  }

  const seek = (to: number) => {
    setTime(to)
    if (!track.sc) { if (deck) deck.el.currentTime = to }
    else widget.current?.seekTo(to * 1000)
  }

  const pointerAngle = (e: PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2)
  }
  const grab = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    dragged.current = false
    drag.current = { angle: pointerAngle(e), at: time, turned: 0 }
  }
  const turn = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current
    if (!d) return
    const now = pointerAngle(e)
    const step = Math.atan2(Math.sin(now - d.angle), Math.cos(now - d.angle))
    d.angle = now
    d.turned += Math.abs(step)
    if (d.turned < 0.08) return
    dragged.current = true
    angle.current += (step * 180) / Math.PI
    e.currentTarget.style.rotate = `${angle.current}deg`
    d.at = Math.max(0, Math.min(duration - 1, d.at + (step / (Math.PI * 2)) * 15)) // one full turn is 15 seconds
    setTime(d.at)
    if (!track.sc && deck) deck.el.currentTime = d.at
  }
  const release = () => {
    const d = drag.current
    drag.current = null
    if (d && dragged.current) seek(d.at)
  }

  return (
    <section ref={section} className="sx-records" id="registros" data-wall data-side={track.side} data-reveal={reveal} data-stage={playing ? "live" : cueing ? "cueing" : "idle"} data-settling={settling || undefined} data-playing={playing || undefined}>
      <Ascii key={track.side} scene={track.side === "club" ? "club" : "strings"} deck={deck} />
      <h2>{s("title")}</h2>
      <div className="sx-sides" role="group" aria-label={s("sides")}>
        {SIDES.map((side) => (
          <button key={side} type="button" className={`sx-side-${side}`} aria-pressed={track.side === side} onClick={() => flip(side)}>
            <strong>{s(`${side}.name`)}</strong>
            <span>{s(`${side}.note`)}</span>
          </button>
        ))}
      </div>
      <div className="sx-crate">
        <div className="sx-turntable">
          <div className="sx-platter" style={{ "--creep": Math.min(1, time / duration) } as CSSProperties}>
            <div className="sx-plate" aria-hidden="true" />
            <div key={current} className="sx-sleeve">
              <button
                ref={disc}
                type="button"
                className="sx-disc"
                aria-label={`${playing ? s("pause") : s("play")}: ${title}`}
                onClick={() => { if (!dragged.current) toggle() }}
                onPointerDown={grab}
                onPointerMove={turn}
                onPointerUp={release}
                onPointerCancel={release}
              >
                <img src={track.art} alt="" draggable={false} />
              </button>
            </div>
            <div className="sx-arm" aria-hidden="true"><i /></div>
          </div>
          <p className="sx-hint" role="status">{playing ? s("spin") : cueing ? s("loading") : s("idle")}</p>
        </div>

        <div className="sx-now">
          <h3>{current === PICK ? s("pick", { title }) : title}</h3>
          <div className="sx-scrub">
            <span>{clock(time)}</span>
            <div>
              <input type="range" min={0} max={Math.round(duration)} value={Math.round(time)} aria-label={s("scrub")} aria-valuetext={clock(time)} onChange={(e) => seek(Number(e.target.value))} />
              <i aria-hidden="true" style={{ left: `${Math.min(100, (track.moment / duration) * 100)}%` }} />
            </div>
            <span>{clock(duration)}</span>
          </div>
          <div className="sx-controls">
            <button type="button" className="sx-btn sx-btn-main sx-play-here" onClick={toggle}>{playing ? s("pause") : s("play")}</button>
            <button type="button" className="sx-btn" onClick={() => cue(current)}>{s("moment", { time: clock(track.moment) })}</button>
          </div>
          <ul className="sx-list">
            {TRACKS.filter((x) => x.side === track.side).map((x) => (
              <li key={x.key}>
                <button type="button" aria-pressed={x.key === current} onClick={() => cue(x.key)}>
                  <img src={x.art} alt="" loading="lazy" />
                  <span>
                    <strong>{t(`${x.key}.title`)}</strong>
                    <small>{t(`${x.key}.artists`)}{s.has(`tags.${x.key}`) && ` · ${s(`tags.${x.key}`)}`}</small>
                  </span>
                  <b>{clock(x.moment)}</b>
                </button>
              </li>
            ))}
          </ul>
          {remote && ready && (
            <iframe
              key={remote}
              ref={frame}
              title={`SoundCloud: ${t(`${remote}.title`)}`}
              src={`https://w.soundcloud.com/player/?url=${encodeURIComponent(TRACKS.find((x) => x.key === remote)!.sc!)}&color=%23ff3d8b&auto_play=true&hide_related=true&show_comments=false&show_reposts=false&show_teaser=false&visual=false`}
              allow="autoplay; encrypted-media"
              height={120}
            />
          )}
        </div>
      </div>
    </section>
  )
}
