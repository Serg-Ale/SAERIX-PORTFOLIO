// "idle" on the server and before the page wakes up, so everything is readable without script; "armed" once mounted
// (the element waits, hidden by CSS); "seen" the first time it is mostly on screen, which is when its entrance plays.

"use client"

import { useEffect, useRef, useState } from "react"

export function useReveal<T extends HTMLElement>(threshold = 0.3) {
  const ref = useRef<T>(null)
  const [state, setState] = useState<"idle" | "armed" | "seen">("idle")
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!("IntersectionObserver" in window)) return setState("seen")
    setState("armed")
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setState("seen")
      watch.disconnect()
    }, { threshold })
    watch.observe(el)
    return () => watch.disconnect()
  }, [threshold])
  return [ref, state] as const
}
