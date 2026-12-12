// EASTER EGG — "Descida": the black hole swallows the screen, drops you into the tunnel of the owner's own builds, and the
// surface on the other side is where he comes from. Reached only from the dot on the main page; no content repeated from it.

"use client"

import type { Palette } from "../palettes"
import { DepthNav, type Act } from "./nav"
import { AsciiClose } from "./ascii-close"
import { EGG_ITEMS, EggIntro, SurfaceLink } from "./egg"
import { BuildsGallery, Journey, OwnProjects } from "./more-sections"
import { Lenswall } from "./lenswall"
import { MotionToggle } from "../motion-toggle"
import { WormholeScene } from "./wormhole"

const ACTS: Act[] = [
  { id: "hero", label: "horizonte" },
  { id: "path", label: "trajetória" },
  { id: "lenswall", label: "lenswall" },
  { id: "galeria", label: "galeria" },
  { id: "projects", label: "repositórios" },
  { id: "contact", label: "contato" },
]

export function PageDescent({ pal }: { pal: Palette }) {
  return (
    <main id="conteudo" tabIndex={-1}>
      <div className="fixed right-4 top-4 z-[60]"><MotionToggle pal={pal} en={false} /></div>
      <WormholeScene pal={pal} id="hero" cases={EGG_ITEMS} unit="projeto" outro="DE ONDE TUDO VEM ↓">
        <EggIntro pal={pal} />
      </WormholeScene>
      <Journey pal={pal} id="path" />
      <Lenswall pal={pal} id="lenswall" />
      <BuildsGallery pal={pal} id="galeria" />
      <OwnProjects pal={pal} id="projects" />
      <AsciiClose pal={pal} id="contact" />
      <DepthNav pal={pal} acts={ACTS} />
      <SurfaceLink pal={pal} />
    </main>
  )
}
