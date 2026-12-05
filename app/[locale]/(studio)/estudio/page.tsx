// The studio: proof, method, fronts, tools, CV.

import type { Metadata } from "next"
import { StudioRoute } from "@/components/studio/routes"

// DRAFT copy
export async function generateMetadata({ params }: { params: Promise<{ locale: "en" | "pt-BR" }> }): Promise<Metadata> {
  const en = (await params).locale === "en"
  return en
    ? { title: "Studio — Sérgio Alexandre", description: "How the work happens: Stockrush's proof of rigour, the method, the engineering fronts, the tools and the résumé." }
    : { title: "Estúdio — Sérgio Alexandre", description: "Como o trabalho acontece: a prova de rigor do Stockrush, o método, as frentes de engenharia, as ferramentas e o currículo." }
}

export default function Studio() {
  return <StudioRoute />
}
