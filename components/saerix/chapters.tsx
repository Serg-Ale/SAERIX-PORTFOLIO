// Everything below the cover. The chapters share one look (see saerix.css); the motion comes from CSS variables the
// experience writes every frame (--kick, --bass, and each chapter's own --p / --q).

"use client"

import Link from "next/link"
import { useLocale, useTranslations } from "next-intl"
import { Fragment, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { lxndrLinks } from "@/components/lxndr/lxndr-links"
import { Ascii, type Tap } from "./ascii"
import type { Deck } from "./deck"
import { useReveal } from "./use-reveal"

// ---------- the release: five blocks to scan, the genres above already say the sound ----------
const FACTS = ["looking", "city", "background", "studying", "out"] as const
// each genre gets its own lettering, its own movement and its own sound when tapped
const GENRES: { key: string; words: string[]; hit: number | number[] }[] = [
  { key: "dub", words: ["Deep", "Dubstep"], hit: 3 },
  { key: "bass", words: ["Bass", "House"], hit: 0 },
  { key: "dark", words: ["Dark", "Club"], hit: 1 },
  // techno answers with four on the floor: a kick every 460 ms (130 BPM) and a hat on the off-beat
  { key: "techno", words: ["Techno"], hit: [0, 2, 0, 2, 0, 2, 0] },
]
const play = (deck: Deck | null, hit: number | number[]) =>
  Array.isArray(hit) ? hit.forEach((row, i) => setTimeout(() => deck?.hit(row), i * 230)) : deck?.hit(hit)

export function Release({ deck }: { deck: Deck | null }) {
  const t = useTranslations("saerix.release")
  const [sheet, reveal] = useReveal<HTMLDivElement>(0.25)
  return (
    <section className="sx-release" id="release" aria-labelledby="sx-release-title">
      <ul className="sx-genres">
        {GENRES.map((genre) => (
          <li key={genre.key}>
            <button type="button" className={`sx-genre sx-genre-${genre.key}`} onClick={() => play(deck, genre.hit)}>
              {genre.words.map((word) => <span key={word} data-text={word}>{word}</span>)}
            </button>
          </li>
        ))}
      </ul>
      <h2 id="sx-release-title" className="sx-shout">
        {(["a", "b", "c", "d"] as const).map((k, i) => (
          <Fragment key={k}>
            <button type="button" className={`sx-shout-${k}`} onClick={() => deck?.hit(i)}>{t(`shout.${k}`)}</button>{" "}
          </Fragment>
        ))}
      </h2>
      <div ref={sheet} className="sx-sheet" data-reveal={reveal}>
        <p className="sx-lead">{t("lead")}</p>
        <dl className="sx-facts">
          {FACTS.map((k, n) => (
            <div key={k} className={`sx-fact sx-fact-${k}`} style={{ "--n": n } as CSSProperties}>
              <dt>{t(`facts.${k}.k`)}</dt>
              <dd>
                <strong>{t(`facts.${k}.v`)}</strong>
                <span>{t(`facts.${k}.d`)}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

// ---------- the story, sideways ----------
const NOTES = [
  { freq: 261.63, name: "Dó" }, { freq: 293.66, name: "Ré" }, { freq: 329.63, name: "Mi" }, { freq: 349.23, name: "Fá" },
  { freq: 392.0, name: "Sol" }, { freq: 440.0, name: "Lá" }, { freq: 493.88, name: "Si" }, { freq: 523.25, name: "Dó agudo" },
]
// which 16th notes are lit on each row of the little sequencer, to start with
const PATTERN = [
  [0, 10], // kick
  [8], // snare
  [2, 6, 11, 14], // hat
  [0, 3, 10, 13], // sub
]

export function Story({ deck }: { deck: Deck | null }) {
  const t = useTranslations("saerix.story")
  const taps = useRef<Tap[]>([])
  const press = (key: number) => {
    deck?.note(NOTES[key].freq)
    taps.current.push({ key, at: performance.now() / 1000 })
    if (taps.current.length > 8) taps.current.shift()
  }
  const [grid, setGrid] = useState(() => PATTERN.map((on) => Array.from({ length: 16 }, (_, i) => on.includes(i))))
  const flip = (r: number, c: number) => {
    if (!grid[r][c]) deck?.hit(r) // turning a step on lets you hear it
    setGrid((g) => g.map((row, i) => (i === r ? row.map((v, j) => (j === c ? !v : v)) : row)))
  }
  const [party, setParty] = useState(false)
  // clicking anywhere on a chapter breaks its picture; the first one says so, with a button that works from the keyboard
  // (.sx-hack is the hook the drawing listens for, since it ignores every other button)
  const head = (k: string, action?: ReactNode) => (
    <div className="sx-panel-copy">
      <h3 data-text={t(`${k}.t`)}>{t(`${k}.t`)}</h3>
      <p>{t(`${k}.d`)}</p>
      {action}
    </div>
  )

  return (
    <section className="sx-story" data-story id="historia">
      <div className="sx-story-pin">
        <div className="sx-story-track">
          <article data-wall className="sx-panel sx-p-open">
            <h2>{t("title")}</h2>
            <Ascii scene="wave" deck={deck} />
            <div className="sx-open-foot">
              <p>{t("scroll")} →</p>
              <button type="button" className="sx-btn sx-hack">{t("touch")}</button>
            </div>
          </article>

          <article data-wall className="sx-panel sx-p-piano">
            {head("base", (
              <ul className="sx-pieces">
                <li><a href={`${lxndrLinks.soundcloud}/les-choix-larmes-souffrance-et-liberte`} target="_blank" rel="noopener noreferrer">Les Choix: Larmes, Souffrance et Liberté ↗</a></li>
                <li><a href={`${lxndrLinks.soundcloud}/agony-for-shortness-of-breath`} target="_blank" rel="noopener noreferrer">Agony For Shortness Of Breath ↗</a></li>
              </ul>
            ))}
            <Ascii scene="piano" deck={deck} taps={taps} />
            <div className="sx-keys">
              {NOTES.map((n, i) => (
                <button key={n.freq} type="button" aria-label={n.name} onPointerDown={() => press(i)} onKeyDown={(e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) press(i) }}>
                  {![2, 6, 7].includes(i) && <i aria-hidden="true" />}
                </button>
              ))}
            </div>
          </article>

          <article data-wall className="sx-panel sx-p-prod">
            {head("production", <a href="#registros" className="sx-btn">{t("production.link")}</a>)}
            <Ascii scene="producer" deck={deck} />
            <div className="sx-seq">
              {grid.map((row, r) => (
                <div key={r}>
                  {row.map((on, c) => (
                    <button key={c} type="button" data-col={c} aria-pressed={on} aria-label={`${["Kick", "Snare", "Hat", "Sub"][r]} ${c + 1}`} onClick={() => flip(r, c)} />
                  ))}
                </div>
              ))}
            </div>
          </article>

          <article data-wall className="sx-panel sx-p-cdj" data-party={party || undefined} onClick={() => setParty((p) => !p)}>
            <Ascii scene="bedroom" deck={deck} />
            {head("cdj", <button type="button" className="sx-btn sx-btn-main sx-hack" aria-pressed={party}>{party ? t("back") : t("party")}</button>)}
          </article>
        </div>
      </div>
    </section>
  )
}

// ---------- the drop ----------
export function Drop({ deck }: { deck: Deck | null }) {
  const t = useTranslations("saerix.drop")
  return (
    <section className="sx-drop" data-drop>
      <div className="sx-drop-pin" data-wall>
        <Ascii scene="tunnel" deck={deck} />
        <p className="sx-drop-hold">{t("hold")}</p>
        <p className="sx-drop-fire">{t("fire")}</p>
        <div className="sx-charge" aria-hidden="true" />
      </div>
    </section>
  )
}

// ---------- the call ----------
export function Booking() {
  const t = useTranslations("lxndr.booking")
  const s = useTranslations("saerix.booking")
  const press = useTranslations("saerix.press")
  const locale = useLocale()
  return (
    <section className="sx-booking" id="contato">
      <h2>{s("title").split(" ").map((w, i) => <span key={i}>{w}</span>)}</h2>
      <p>{t("sub")}</p>
      <ul className="sx-contacts">
        {(["whatsapp", "email", "instagram", "soundcloud"] as const).map((k) => (
          <li key={k}>
            <a href={lxndrLinks[k]} target={k === "email" ? undefined : "_blank"} rel="noopener noreferrer">
              <strong>{t(k)}</strong>
              <span>{s(`for.${k}`)}</span>
              <i aria-hidden="true">→</i>
            </a>
          </li>
        ))}
      </ul>
      <Link href={`/${locale}/saerix/press-kit`} className="sx-presskit">
        <strong>{press("title")}</strong>
        <span>{press("sub")}</span>
        <em>{press("open")} →</em>
      </Link>
    </section>
  )
}
