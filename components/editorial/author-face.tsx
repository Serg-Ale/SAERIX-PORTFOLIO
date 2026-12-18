import Image from "next/image"
import { faceAlt, faceFor } from "@/lib/faces"
import type { SeriesType } from "@/lib/blog/graph"

type Props = {
  series: SeriesType
  slug: string
  locale: "en" | "pt-BR"
  size?: number
  /** Em listas o rosto é decorativo (o título já diz tudo): sem texto alternativo para leitores de tela. */
  decorative?: boolean
}

/** Rosto do autor: recorte em cinza sobre 16% do acento da série, borda fina; sem sombra nem bloco de cor. */
export function AuthorFace({ series, slug, locale, size = 44, decorative = false }: Props) {
  const face = faceFor(series, slug)
  return (
    <span className="ed-face" data-series={series} style={{ width: size, height: size }}>
      <Image
        src={`/faces/${face}.webp`}
        alt={decorative ? "" : faceAlt(face, locale)}
        width={size * 2}
        height={size * 2}
        sizes={`${size}px`}
      />
    </span>
  )
}
