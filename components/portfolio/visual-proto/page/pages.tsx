// PROTOTYPE 1 — "Descida": the black hole swallows the screen and drops you into the tunnel of cases.

"use client"

import type { Palette } from "../palettes"
import { DepthNav, type Act } from "./nav"
import { AsciiClose } from "./ascii-close"
import { CASES } from "./sections"
import { Pitch } from "./recruiter"
import { Counters, Method } from "./terrain-sections"
import { Decisions, Journey, OwnProjects, SystemSection } from "./more-sections"
import { Lenswall } from "./lenswall"
import { WormholeScene } from "./wormhole"

const ACTS: Act[] = [
  { id: "hero", label: "superfície" },
  { id: "cases", label: "cases" },
  { id: "proof", label: "números" },
  { id: "decisions", label: "decisões" },
  { id: "method", label: "método" },
  { id: "system", label: "sistema" },
  { id: "lenswall", label: "lenswall" },
  { id: "projects", label: "projetos" },
  { id: "contact", label: "contato" },
]

export function PageDescent({ pal }: { pal: Palette }) {
  return (
    <main>
      <WormholeScene pal={pal} id="hero" cases={CASES} outro="VOLTANDO À SUPERFÍCIE ↓">
        <Pitch pal={pal} />
      </WormholeScene>
      <Counters pal={pal} id="proof" />
      <Decisions pal={pal} id="decisions" />
      <Method pal={pal} id="method" />
      <SystemSection pal={pal} id="system" />
      <Lenswall pal={pal} id="lenswall" />
      <OwnProjects pal={pal} id="projects" />
      <Journey pal={pal} id="path" />
      <AsciiClose pal={pal} id="contact" />
      <DepthNav pal={pal} acts={ACTS} />
    </main>
  )
}
