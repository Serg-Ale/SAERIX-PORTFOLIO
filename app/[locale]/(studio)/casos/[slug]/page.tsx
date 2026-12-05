// One page per case.

import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { CaseRoute } from "@/components/studio/routes"
import { SLUGS } from "@/components/studio/page/slugs"
import { casesFor } from "@/components/studio/page/sections"
import { BASE_URL } from "@/lib/constants"

interface PageProps {
  params: Promise<{ locale: "en" | "pt-BR"; slug: string }>
}

export function generateStaticParams() {
  return SLUGS.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params
  const c = casesFor(locale === "en" ? "en" : "pt")[SLUGS.indexOf(slug)]
  if (!c) return {}
  const title = `${c.t} — Sérgio Alexandre`
  return {
    title,
    description: c.d,
    alternates: { canonical: `/${locale}/casos/${slug}` },
    openGraph: { title, description: c.d, url: `${BASE_URL}/${locale}/casos/${slug}`, type: "article", images: [{ url: c.img }] },
  }
}

export default async function CasePage({ params }: PageProps) {
  const { slug } = await params
  if (!SLUGS.includes(slug)) notFound()
  return <CaseRoute slug={slug} />
}
