// PROTOTYPE — throwaway. Three hero directions (tunnel / ascii / dither) on one route.
// Switch with ?v=1|2|3 or the arrow keys. Delete this folder and components/portfolio/visual-proto when decided.

import { Suspense } from "react"
import { VisualProtoHost } from "@/components/portfolio/visual-proto/host"

export const metadata = { title: "PROTOTYPE — visual direction", robots: { index: false } }

export default function ProtoVisualPage() {
  return (
    <Suspense>
      <VisualProtoHost />
    </Suspense>
  )
}
