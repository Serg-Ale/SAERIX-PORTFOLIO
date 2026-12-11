// Home: the studio. The piece (the eye), the work, the fronts, contact.

import type { Metadata } from "next"
import { HomeRoute } from "@/components/studio/routes"
import { BASE_URL } from "@/lib/constants"

interface PageProps {
  params: Promise<{ locale: "en" | "pt-BR" }>
}

// DRAFT copy
const titles = {
  en: "Sérgio Alexandre — Software Engineer & SAERIX",
  "pt-BR": "Sérgio Alexandre — Engenheiro de Software & SAERIX",
}
const descriptions = {
  en: "Studio of Sérgio Alexandre, Full Stack Software Engineer: product case studies, lab notes, essays and SAERIX.",
  "pt-BR": "Estúdio de Sérgio Alexandre, Engenheiro de Software Full Stack Pleno: casos de produto, laboratório, ensaios e SAERIX.",
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params
  return {
    title: titles[locale],
    description: descriptions[locale],
    openGraph: { title: titles[locale], description: descriptions[locale], url: `${BASE_URL}/${locale}`, siteName: "SAERIX Portfolio", type: "website", images: [{ url: locale === "en" ? "/og-default-en.png" : "/og-default.png", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title: titles[locale], description: descriptions[locale], images: [locale === "en" ? "/og-default-en.png" : "/og-default.png"] },
  }
}

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Sérgio Alexandre",
  jobTitle: "Full-Stack Software Engineer",
  url: BASE_URL,
  sameAs: [
    "https://github.com/Serg-Ale",
    "https://x.com/OAlexandreSerg",
    "https://linkedin.com/in/serg-alexandre",
  ],
  worksFor: [
    { "@type": "Organization", name: "Aeon Tech" },
    { "@type": "Organization", name: "Kaizen" },
  ],
  alumniOf: { "@type": "EducationalOrganization", name: "UTFPR" },
  knowsAbout: [
    "TypeScript",
    "React",
    "Next.js",
    "NestJS",
    "Node.js",
    "PostgreSQL",
    "Tailwind CSS",
    "FastAPI",
    "tRPC",
    "n8n",
    "AI Agent Orchestration",
  ],
  nationality: { "@type": "Country", name: "Brazil" },
  speakingLanguages: ["en", "pt-BR"],
}

export default function Home() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(personSchema)}</script>
      <a href="#index" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:bg-white focus:px-4 focus:py-2 focus:font-bold focus:text-black">
        Pular para o conteúdo
      </a>
      <HomeRoute />
    </>
  )
}
