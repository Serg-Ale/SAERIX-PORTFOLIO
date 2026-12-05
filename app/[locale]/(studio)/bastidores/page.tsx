// The backstage, reached through the black hole. Kept out of search on purpose: it is meant to be found.

import type { Metadata } from "next"
import { BackstageRoute } from "@/components/studio/routes"

export const metadata: Metadata = { title: "Bastidores — Sérgio Alexandre", robots: { index: false } }

export default function Backstage() {
  return <BackstageRoute />
}
