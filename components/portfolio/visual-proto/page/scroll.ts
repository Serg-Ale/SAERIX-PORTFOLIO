// PROTOTYPE — throwaway. Smoothed 0..1 progress of a tall (sticky) section, plus whether it is on screen.

import { useEffect, useRef } from "react"

export function useStickyProgress<T extends HTMLElement>(onProgress: (p: number, inView: boolean) => void, smooth = 0.08) {
  const ref = useRef<T>(null)
  const cb = useRef(onProgress)
  cb.current = onProgress
  useEffect(() => {
    let target = 0, cur = 0, raf = 0, inView = true
    const read = () => {
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const max = el.offsetHeight - innerHeight
      target = max > 0 ? Math.min(1, Math.max(0, -r.top / max)) : 0
      inView = r.bottom > -50 && r.top < innerHeight + 50
    }
    const tick = () => {
      cur += (target - cur) * smooth
      if (Math.abs(target - cur) < 0.0002) cur = target
      cb.current(cur, inView)
      raf = requestAnimationFrame(tick)
    }
    read()
    cur = target
    tick()
    addEventListener("scroll", read, { passive: true })
    addEventListener("resize", read)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener("scroll", read)
      removeEventListener("resize", read)
    }
  }, [smooth])
  return ref
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
