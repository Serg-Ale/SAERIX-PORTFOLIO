// Parede de rostos da landing: o mesmo autor tratado com a gramática visual do canal e dos posts (foto em cinza,
// dither Bayer, meio-tom a 45°, rampa ASCII do hero, fatias de glitch assadas no arquivo). Sem legendas.
// Os tratamentos são máscaras brancas com alfa (scripts/faces/build-faces.py), pintadas aqui com a cor da paleta ativa,
// então a parede acompanha o seletor. Quatro colunas descompassadas; as duas da esquerda olham para a direita e as
// da direita para a esquerda, todas para o centro. Uma só entrada ao rolar (Reveal respeita reduced motion).

"use client"

import Image from "next/image"
import { useState } from "react"
import { WALL } from "@/lib/faces"
import type { Palette } from "../palettes"
import { Reveal } from "./reveal"
import { display, label } from "./studio"

// altura relativa de cada quadro por coluna (todas somam 4,2: topo e pé alinhados)
const HEIGHTS = [
  [1, 1.3, 0.8, 1.1],
  [1.3, 0.8, 1.1, 1],
  [0.8, 1.1, 1, 1.3],
  [1.1, 1, 1.3, 0.8],
]
const OFFSET = ["0", "2.5rem", "0.75rem", "3.25rem"] // cada coluna começa numa altura (md+)
const SCAN = "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0 1px, transparent 1px 3px)"

export function FacesWall({ pal, en, id = "quem" }: { pal: Palette; en: boolean; id?: string }) {
  const [on, setOn] = useState<number | null>(null) // quadro em foco (passa o mouse ou toca): os outros recuam
  const ink = { dither: pal.a1, halftone: pal.fg, ascii: pal.a2 }
  const ground = (n: number) => `color-mix(in srgb, ${n % 2 ? pal.a2 : pal.a1} ${n % 3 === 2 ? 9 : 16}%, ${pal.bg})`
  return (
    <section
      id={id}
      aria-label={en ? "Sérgio Alexandre, in sixteen portraits" : "Sérgio Alexandre, em dezesseis retratos"}
      className="relative overflow-hidden py-24 md:py-32"
      style={{ background: pal.bg, color: pal.fg, borderTop: `1px solid ${pal.fg}1f` }}
    >
      <Reveal className="px-5 md:px-12">
        <p className={label} style={{ color: pal.a2 }}>{en ? "Behind the code" : "Por trás do código"}</p>
        {/* DRAFT */}
        <h2 className="mt-3 max-w-4xl text-[clamp(2.8rem,6vw,5.5rem)] leading-[0.86]" style={display}>
          {en ? "ONE PERSON, MANY RESPONSIBILITIES." : "UMA PESSOA, MUITAS RESPONSABILIDADES."}
        </h2>
      </Reveal>
      <div className="mt-12 grid grid-cols-2 gap-1 md:grid-cols-4 md:gap-1.5" aria-hidden onPointerLeave={() => setOn(null)}>
        {HEIGHTS.map((col, c) => (
          <div key={c} className="flex flex-col gap-1 md:gap-1.5" style={{ marginTop: OFFSET[c] }}>
            {col.map((h, r) => {
              const i = c * 4 + r
              const f = WALL[i]
              const flip = c < 2 ? "scaleX(-1)" : undefined // olha para o centro
              const url = `/faces/wall/${f.id}.webp`
              return (
                <Reveal key={f.id} delay={i * 45} className="relative overflow-hidden" style={{ background: ground(i), aspectRatio: `1 / ${h}` }}>
                  <div className="group h-full w-full cursor-crosshair transition-opacity duration-300" style={{ opacity: on === null || on === i ? 1 : 0.38 }} onPointerEnter={() => setOn(i)} onPointerDown={() => setOn(on === i ? null : i)}>
                  {f.kind === "photo" ? (
                    <Image
                      src={url}
                      alt=""
                      width={480}
                      height={576}
                      sizes="(min-width: 768px) 24vw, 48vw"
                      className="block h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.08]"
                      style={{ transform: flip, objectPosition: "50% 100%" }}
                    />
                  ) : (
                    <div
                      className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.08]"
                      style={{
                        transform: flip,
                        backgroundColor: ink[f.kind],
                        WebkitMaskImage: `url(${url})`,
                        maskImage: `url(${url})`,
                        WebkitMaskSize: "cover",
                        maskSize: "cover",
                        WebkitMaskPosition: "50% 100%",
                        maskPosition: "50% 100%",
                        WebkitMaskRepeat: "no-repeat",
                        maskRepeat: "no-repeat",
                      }}
                    />
                  )}
                  </div>
                  <span className="pointer-events-none absolute inset-0" style={{ backgroundImage: SCAN }} />
                </Reveal>
              )
            })}
          </div>
        ))}
      </div>
    </section>
  )
}
