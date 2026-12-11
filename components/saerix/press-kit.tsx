// The press kit: four A4 pages in the same visual language as the artist page, in whichever palette is chosen, saved
// as PDF from the browser. Only confirmed facts; release text, tracks and links are shared with the page, so they
// never drift apart.

"use client"

import Link from "next/link"
import { useLocale, useTranslations } from "next-intl"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { lxndrLinks } from "@/components/lxndr/lxndr-links"
import { Ascii } from "./ascii"
import { PaletteDots, useSaerixPalette } from "./palette"
import { TRACKS } from "./tracks"
import { drawPortrait } from "./visuals"
import "./press-kit.css"

const PHOTO = "/assets/lxndr/lxndr-hero.jpg"
// Where each style sits between 110 and 150 BPM, as fractions of that ruler: (bpm - 110) / 40. Sources: general
// references on UK garage, dubstep, bass house and techno (125-140); dark club has no tempo of its own, only a mood.
const MAP = [
  { key: "garage", bars: [[0.45, 0.55, "solid"], [0.625, 0.8, "line"]] },
  { key: "dub", bars: [[0.7, 0.8, "solid"]] },
  { key: "house", bars: [[0.25, 0.5, "solid"]] },
  { key: "dark", bars: [] },
  { key: "techno", bars: [[0.375, 0.75, "solid"]] },
] as const
// Where the recorded live set goes once it exists: the whole slot turns into a link. Until then it says it is coming.
const SET_URL: string | null = null
// The public Spotify playlists that stand in for a recorded set: the taste a booker can hear in two minutes. Each
// one appears once it has a link; until then the slot says they are coming.
// the offer, in the order a booker reads it: who, how long, where, on what gear, trained how
const GEAR = ["XDJ-RX3", "CDJ-350", "DDJ-T1", "Rekordbox"]
const SKILLS = ["bpm", "eq", "loop", "fx", "decks"] as const
const PLACES = ["party", "bar", "small"] as const
const PLAYLISTS: { name: string; url: string | null; note: "karma" | "dub" }[] = [
  { name: "SAERIX · KARMA", url: "https://open.spotify.com/playlist/2indsnRdqaFpgwlTo7f9jX", note: "karma" },
  { name: "Deep Dubstep", url: "https://open.spotify.com/playlist/0wmRvKwWPg5BOR22fruq0L", note: "dub" },
]
// written out, so they survive on paper
const CONTACTS = [
  ["whatsapp", "WhatsApp", "+55 43 98873-2020"],
  ["email", "Email", lxndrLinks.email.replace("mailto:", "")],
  ["instagram", "Instagram", "@lxndr.srg"],
  ["soundcloud", "SoundCloud", "soundcloud.com/saerixxx"],
] as const

export function PressKit() {
  const lists = PLAYLISTS.filter((l) => l.url)
  const t = useTranslations("saerix")
  const titles = useTranslations("lxndr.releases")
  const locale = useLocale()
  const art = useRef<HTMLCanvasElement>(null)
  const [palette, choose] = useSaerixPalette()
  const [copied, setCopied] = useState(false)

  useEffect(() => drawPortrait(art.current!, PHOTO), [palette])

  const copy = () => navigator.clipboard.writeText(t("press.short")).then(() => setCopied(true)).catch(() => {})
  // the browser names the PDF after the page title, so each colour saves as its own file
  const save = () => {
    const title = document.title
    document.title = `SAERIX press kit - ${t(`palette.${palette}`)}`
    addEventListener("afterprint", () => { document.title = title }, { once: true })
    window.print()
  }

  return (
    <main className="pk" id="main-content">
      <div className="pk-bar">
        <Link href={`/${locale}/saerix`}>← SAERIX</Link>
        <PaletteDots palette={palette} choose={choose} />
        <span className="pk-bar-actions">
          <button type="button" onClick={copy} aria-live="polite">{copied ? t("press.copied") : t("press.copy")}</button>
          <a href={PHOTO} download="saerix-foto.jpg">{t("press.download")}</a>
          <button type="button" className="pk-save" onClick={save}>{t("press.print")}</button>
        </span>
      </div>

      {/* 1: the cover */}
      <section className="pk-page pk-cover">
        <canvas ref={art} role="img" aria-label="SAERIX" />
        <p className="pk-stamp">{t("press.title")}</p>
        <div className="pk-id">
          <h1>Saerix</h1>
          <p>{t("press.role")}</p>
          <p className="pk-also">{t("press.also")}</p>
        </div>
        <p className="pk-strip"><span>Deep Dubstep</span><span>Bass House</span><span>Dark Club</span><span>Techno</span></p>
      </section>

      {/* 2: the three styles, once, on a BPM ruler */}
      <section className="pk-page pk-map">
        <p className="pk-kicker">{t("sound.kicker")}</p>
        <h2>{t("sound.title")}</h2>
        <div className="pk-axis" aria-hidden="true">
          <span>{t("sound.refsLabel")}</span>
          <p>{[110, 120, 130, 140, 150].map((n) => <span key={n}>{n}</span>)}</p>
        </div>
        {MAP.map(({ key, bars }) => (
          <div key={key} className={`pk-row pk-${key}`}>
            <div>
              <h3>{t(`sound.${key}.n`)} <span>{t(`sound.${key}.bpm`)}</span></h3>
              <p>{t(`sound.${key}.refs`)}</p>
            </div>
            <div className={`pk-track${bars.length ? "" : " pk-mood"}`} aria-hidden="true">
              {bars.map(([a, b, kind]) => <i key={a} className={kind} style={{ "--a": a, "--b": b } as CSSProperties} />)}
            </div>
          </div>
        ))}
      </section>

      {/* 3: the CV: scannable rows, not paragraphs */}
      <section className="pk-page pk-story">
        <h2 className="pk-shout">
          <span className="pk-a">{t("release.shout.a")}</span>{" "}
          <span className="pk-b">{t("release.shout.b")}</span>{" "}
          <span className="pk-c">{t("release.shout.c")}</span>{" "}
          <span className="pk-d">{t("release.shout.d")}</span>
        </h2>
        <div className="pk-who">
          <small>{t("press.cv.pro.k")}</small>
          <strong>{t("press.cv.pro.v")}</strong>
          <span>{t("press.cv.pro.d")}</span>
        </div>
        <div className="pk-duo">
          <p className="pk-hour">
            <strong>{t("press.cv.hour.big")}</strong>
            <span>{t("press.cv.hour.v")}</span>
            <em>{t("press.cv.hour.d")}</em>
          </p>
          <div>
            <p className="pk-kicker">{t("press.cv.where.k")}</p>
            <ul className="pk-places">
              {PLACES.map((k) => <li key={k}>{t(`press.cv.where.${k}`)}</li>)}
            </ul>
          </div>
        </div>
        <div className="pk-train">
          <p className="pk-kicker">{t("press.cv.gear.k")}</p>
          <ul className="pk-chips">{GEAR.map((g) => <li key={g}>{g}</li>)}</ul>
          <p className="pk-kicker">{t("press.cv.course.k")} <span>{t("press.cv.course.sub")}</span></p>
          <ul className="pk-chips pk-skills">{SKILLS.map((k) => <li key={k}>{t(`press.cv.course.${k}`)}</li>)}</ul>
        </div>
        <Ascii scene="bedroom" deck={null} still className="pk-room" />
      </section>

      {/* 4: the set, the records and how to book */}
      <section className="pk-page pk-book">
        <h2>{t("press.call")}</h2>
        {SET_URL ? (
          <a className="pk-set" href={SET_URL} target="_blank" rel="noopener noreferrer">
            <span className="pk-play" aria-hidden="true">▶</span>
            <span><strong>{t("press.set.title")}</strong>{t("press.set.ready")}</span>
          </a>
        ) : (
          <div className="pk-set pk-soon">
            <span className="pk-play" aria-hidden="true">▶</span>
            <span><strong>{t("press.set.title")}</strong>{t("press.set.soon")}</span>
          </div>
        )}
        <p className="pk-kicker pk-out">{t("press.lists.title")}</p>
        {lists.length ? (
          <ul className="pk-lists">
            {lists.map((l) => (
              <li key={l.name}>
                <a href={l.url!} target="_blank" rel="noopener noreferrer">
                  <span className="pk-play" aria-hidden="true">▶</span>
                  <span className="pk-pl"><small>{t("press.lists.kind")}</small><strong>{l.name}</strong><em>{t(`press.lists.${l.note}`)}</em></span>
                  <span className="pk-go">{t("press.lists.open")} ↗</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <div className="pk-set pk-soon pk-slim">
            <span className="pk-play" aria-hidden="true">♪</span>
            <span><strong>Spotify</strong>{t("press.lists.soon")}</span>
          </div>
        )}
        <p className="pk-kicker pk-out">{t("press.production.title")}</p>
        {/* the piano pieces stay on the artist page; nobody books a club night for them */}
        <ul className="pk-listen">
          {TRACKS.filter((x) => x.side === "club" && x.page).map((x) => (
            <li key={x.key}>
              <a href={x.page!} target="_blank" rel="noopener noreferrer">
                <img src={x.art} alt="" />
                <p>{titles(`${x.key}.title`)}<span>{titles(`${x.key}.artists`)} · {t(`records.tags.${x.key}`)}</span></p>
                <span className="pk-go">SoundCloud ↗</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="pk-note">{t("press.production.note")}</p>
        <ul className="pk-contacts">
          {CONTACTS.map(([key, name, shown]) => (
            <li key={key}>
              <a href={lxndrLinks[key]} target={key === "email" ? undefined : "_blank"} rel="noopener noreferrer">
                <strong>{name}</strong>
                <span>{shown}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
