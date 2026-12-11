import type { Metadata } from "next"

import { PressKit } from "@/components/saerix/press-kit"

export const metadata: Metadata = {
  title: "SAERIX — Press kit",
  description: "Release, ficha, faixas, foto e contato de SAERIX, DJ e produtor de Londrina.",
}

export default function PressKitPage() {
  return <PressKit />
}
