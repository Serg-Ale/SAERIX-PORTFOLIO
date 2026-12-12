// PROTOTYPE — throwaway. Scroll-triggered entrance: fires once when the element is about 25% in view, with a stagger.

"use client"

import { useEffect, useRef, useState } from "react"
import { isStill } from "@/lib/motion"

export function useOnView<T extends HTMLElement>(threshold = 0.25) {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (isStill()) { setSeen(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return [ref, seen] as const
}

export function Reveal({ children, delay = 0, y = 28, className, style, as: Tag = "div" }: { children: React.ReactNode; delay?: number; y?: number; className?: string; style?: React.CSSProperties; as?: "div" | "li" }) {
  const [ref, seen] = useOnView<HTMLDivElement>(0.15)
  return (
    <Tag ref={ref as React.Ref<never>} className={className} style={{ ...style, opacity: seen ? 1 : 0, transform: seen ? "none" : `translateY(${y}px)`, transition: `opacity 700ms ${delay}ms cubic-bezier(.2,.7,.2,1), transform 700ms ${delay}ms cubic-bezier(.2,.7,.2,1)` }}>
      {children}
    </Tag>
  )
}
