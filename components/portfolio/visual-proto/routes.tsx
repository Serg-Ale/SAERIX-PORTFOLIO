// PROTOTYPE — client entry points for the inner pages of the studio cut. Palette: "sinal" for the studio, "brasa" for
// the backstage (the black hole keeps the warmer, darker palette it was born with).

"use client"

import { PALETTES } from "./palettes"
import { CasePage } from "./page/case-page"
import { StudioPage } from "./page/studio-page"
import { PageDescent } from "./page/pages"
import { useArrived } from "./page/studio"

const pal = (k: string) => PALETTES.find((p) => p.key === k) ?? PALETTES[0]

export function CaseRoute({ slug }: { slug: string }) {
  return <CasePage pal={pal("sinal")} slug={slug} />
}
export function StudioRoute() {
  return <StudioPage pal={pal("sinal")} />
}
export function BackstageRoute() {
  useArrived()
  const p = pal("brasa")
  return (
    <>
      <style>{`html,body{background:${p.bg} !important}`}</style>
      <PageDescent pal={p} />
    </>
  )
}
