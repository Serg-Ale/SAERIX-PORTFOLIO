// PROTOTYPE — one page per case (studio cut). Delete with the rest of proto-visual when decided.

import { notFound } from "next/navigation"
import { CaseRoute } from "@/components/portfolio/visual-proto/routes"
import { SLUGS } from "@/components/portfolio/visual-proto/page/slugs"

export const metadata = { title: "PROTOTYPE — caso", robots: { index: false } }

export default async function ProtoCasePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!SLUGS.includes(slug)) notFound()
  return <CaseRoute slug={slug} />
}
