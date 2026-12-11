import type { Metadata } from "next"

import { SaerixExperience } from "@/components/saerix/experience"

export const metadata: Metadata = {
  title: "SAERIX — DJ / Deep Dubstep & Bass House / Londrina",
  description: "SAERIX é um DJ e produtor de Londrina em começo de carreira: deep dubstep, bass house e dark club.",
}

export default function SaerixPage() {
  return <SaerixExperience />
}
