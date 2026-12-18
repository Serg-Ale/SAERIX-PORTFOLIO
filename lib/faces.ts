import type { SeriesType } from "@/lib/blog/graph"

/** Rostos do autor (public/faces/<id>.webp, gerados por scripts/faces/build-faces.py). */
export const FACES = ["seco", "sorriso-torto", "pensando", "olhar-lado", "sobrancelha", "apontando", "confuso", "joinha"] as const
export type FaceId = (typeof FACES)[number]

const ALT: Record<FaceId, { en: string; "pt-BR": string }> = {
  seco: { en: "Sérgio Alexandre, neutral and focused", "pt-BR": "Sérgio Alexandre, sério e concentrado" },
  "sorriso-torto": { en: "Sérgio Alexandre, with a half smile", "pt-BR": "Sérgio Alexandre, com meio sorriso" },
  pensando: { en: "Sérgio Alexandre, thinking with a hand on his chin", "pt-BR": "Sérgio Alexandre, pensando com a mão no queixo" },
  "olhar-lado": { en: "Sérgio Alexandre, glancing sideways", "pt-BR": "Sérgio Alexandre, olhando de lado" },
  sobrancelha: { en: "Sérgio Alexandre, with a raised eyebrow", "pt-BR": "Sérgio Alexandre, com a sobrancelha levantada" },
  apontando: { en: "Sérgio Alexandre, pointing at the camera", "pt-BR": "Sérgio Alexandre, apontando para a câmera" },
  confuso: { en: "Sérgio Alexandre, puzzled, adjusting his glasses", "pt-BR": "Sérgio Alexandre, confuso, ajeitando os óculos" },
  joinha: { en: "Sérgio Alexandre, giving a thumbs up", "pt-BR": "Sérgio Alexandre, fazendo joinha" },
}

/** Um rosto por texto, escolhido pelo tom: ensaios reflexivos, laboratório técnico. */
const BY_SLUG: Record<string, FaceId> = {
  "a-captura-imaginacao": "olhar-lado",
  "a-guerra-tela-azul-politica": "sobrancelha",
  "chip-pc-lan-house": "sorriso-torto",
  "do-celular-ao-feed": "pensando",
  "do-jornal-a-tv": "sobrancelha",
  "heroi-dragao-abismo-ruido-humano": "olhar-lado",
  "tres-revolucoes-antes-da-nossa": "pensando",
  "vida-nao-tem-pause": "sorriso-torto",
  "como-trabalho-com-claude-code": "apontando",
  "generalizar-cedo-demais": "confuso",
  "matrix-rain-terminal-animation": "joinha",
  "mneme-segundo-cerebro": "seco",
  "nada-fica-do-jeito-que-veio": "confuso",
  "o-codigo-virou-a-parte-que-menos-importa": "apontando",
  "sistema-ao-redor-do-modelo": "seco",
}

const POOL: Record<SeriesType, readonly FaceId[]> = {
  essay: ["pensando", "sorriso-torto", "olhar-lado", "sobrancelha"],
  lab: ["apontando", "confuso", "joinha", "seco"],
}

/** Rosto de um texto: o mapeado à mão ou, para textos novos, um do conjunto da série (estável pelo slug). */
export function faceFor(series: SeriesType, slug: string): FaceId {
  if (BY_SLUG[slug]) return BY_SLUG[slug]
  const sum = [...slug].reduce((n, ch) => n + ch.charCodeAt(0), 0)
  return POOL[series][sum % POOL[series].length]
}

export function faceAlt(face: FaceId, locale: "en" | "pt-BR") {
  return ALT[face][locale]
}

/**
 * Parede de rostos da landing (components/studio/page/faces-wall.tsx). A ordem é coluna a coluna (4 por coluna) e `kind`
 * é o tratamento de cada quadro, em quadrado latino: nenhum vizinho repete. scripts/faces/build-faces.py lê esta lista
 * para gerar public/faces/wall/<id>.webp; edite aqui e rode o script de novo.
 *   photo = foto em cinza | dither = Bayer (como as thumbnails) | halftone = pontos a 45° | ascii = rampa do ASCII do site
 */
export const WALL: readonly { id: string; kind: "photo" | "dither" | "halftone" | "ascii" }[] = [
  { id: "seco", kind: "photo" },
  { id: "sobrancelha", kind: "ascii" },
  { id: "surpresa", kind: "dither" },
  { id: "surpresa-fechada", kind: "halftone" },
  { id: "choque", kind: "dither" },
  { id: "facepalm", kind: "photo" },
  { id: "deboche", kind: "halftone" },
  { id: "sorriso-torto", kind: "ascii" },
  { id: "pensando", kind: "halftone" },
  { id: "apontando", kind: "dither" },
  { id: "confuso", kind: "ascii" },
  { id: "grito", kind: "photo" },
  { id: "desconforto", kind: "ascii" },
  { id: "ombros", kind: "halftone" },
  { id: "joinha", kind: "photo" },
  { id: "olhar-lado", kind: "dither" },
]
