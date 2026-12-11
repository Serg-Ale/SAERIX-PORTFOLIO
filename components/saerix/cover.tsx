// The cover: the artwork on one side, the signature on the other, and one way in. Nothing here that the page says
// again further down.

import Link from "next/link"
import { useLocale, useTranslations } from "next-intl"
import type { RefObject } from "react"
import { lxndrLinks } from "@/components/lxndr/lxndr-links"

type Props = { canvas: RefObject<HTMLCanvasElement | null>; started: boolean; playing: boolean; toggle: () => void }

export function Cover({ canvas, started, playing, toggle }: Props) {
  const t = useTranslations("saerix")
  const hero = useTranslations("lxndr.hero")
  const locale = useLocale()
  return (
    <section className="sx-cover" data-hero>
      <canvas ref={canvas} aria-hidden="true" />
      <div className="sx-cover-copy">
        <h1 className="sx-name">Saerix</h1>
        <p className="sx-cover-line">{t("poster.line")}</p>
        <div className="sx-actions">
          <button type="button" className={started ? "sx-btn" : "sx-btn sx-btn-main"} onClick={toggle}>
            {!started ? `▶ ${t("gate.enter")}` : playing ? t("player.pause") : t("player.play")}
          </button>
          <a href={lxndrLinks.whatsapp} target="_blank" rel="noopener noreferrer" className={started ? "sx-btn sx-btn-main" : "sx-btn"}>{hero("bookingCta")}</a>
        </div>
        <Link href={`/${locale}/saerix/press-kit`} className="sx-cover-kit">{t("poster.presskit")} →</Link>
      </div>
    </section>
  )
}
