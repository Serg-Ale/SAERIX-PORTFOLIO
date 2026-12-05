// The studio: proof, method, fronts, tools, CV.

import type { Metadata } from "next"
import { StudioRoute } from "@/components/studio/routes"

// DRAFT copy
export const metadata: Metadata = {
  title: "Estúdio — Sérgio Alexandre",
  description: "Como o trabalho acontece: a prova de rigor do Stockrush, o método, as frentes de engenharia, as ferramentas e o currículo.",
}

export default function Studio() {
  return <StudioRoute />
}
