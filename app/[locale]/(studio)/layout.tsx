// The studio's pages (home, cases, studio, backstage) share the palette switcher while the palette is undecided.

import { PaletteSwitcher } from "@/components/studio/palette"

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <PaletteSwitcher />
    </>
  )
}
