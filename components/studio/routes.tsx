// Client entry points of the studio's pages. Every page reads the palette chosen in the switcher (palette.tsx), so a
// choice made on one page holds on the next. The backstage keeps "brasa": the black hole was born in that palette and
// stays recognisably another place.

"use client"

import { PALETTES } from "./palettes"
import { usePalette } from "./palette"
import { EyePage } from "./page/eye-scene"
import { CasePage } from "./page/case-page"
import { StudioPage } from "./page/studio-page"
import { PageDescent } from "./page/pages"
import { StudioNav } from "./page/studio-nav"
import { useArrived } from "./page/studio"

export function HomeRoute() {
  const pal = usePalette()
  return (
    // remount on a palette change: the canvases build their glyph atlas from the palette once
    <div key={pal.key}>
      <StudioNav pal={pal} home skip="index" />
      <EyePage pal={pal} />
    </div>
  )
}
export function CaseRoute({ slug }: { slug: string }) {
  const pal = usePalette()
  return <CasePage key={pal.key} pal={pal} slug={slug} />
}
export function StudioRoute() {
  const pal = usePalette()
  return <StudioPage key={pal.key} pal={pal} />
}
export function BackstageRoute() {
  useArrived()
  const p = PALETTES.find((x) => x.key === "brasa") ?? PALETTES[0]
  return (
    <>
      <style>{`html,body{background:${p.bg} !important}`}</style>
      <PageDescent pal={p} />
    </>
  )
}
