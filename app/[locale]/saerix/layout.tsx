import type { ReactNode } from "react"
import { Bodoni_Moda, Bungee, Rubik_Glitch, Rubik_Spray_Paint, Rubik_Wet_Paint, Mr_Dafoe } from "next/font/google"

// two voices of its own on top of the site's text face: block capitals for titles, an engraved italic for the
// classical years
const block = Bungee({ weight: "400", subsets: ["latin"], variable: "--sx-block" })
const serif = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], variable: "--sx-serif" })
// the signature: SAERIX written by hand, wherever the name is the logo
const tag = Mr_Dafoe({ weight: "400", subsets: ["latin"], variable: "--sx-tag" })
// lettering used as artwork only: the three genres and the line under them
const glitch = Rubik_Glitch({ weight: "400", subsets: ["latin"], variable: "--sx-glitch" })
const drip = Rubik_Wet_Paint({ weight: "400", subsets: ["latin"], variable: "--sx-drip" })
const spray = Rubik_Spray_Paint({ weight: "400", subsets: ["latin"], variable: "--sx-spray" })

export default function SaerixLayout({ children }: { children: ReactNode }) {
  return <div className={[block, serif, tag, glitch, drip, spray].map((f) => f.variable).join(" ")}>{children}</div>
}
