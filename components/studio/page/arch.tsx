// The engineering view behind each case, drawn as an architecture diagram in the grammar of archify
// (github.com/tt-a1i/archify): typed components with a label and a technical detail, dashed boundaries (tenant,
// self-hosted, cluster), labelled connections, and the critical path in the accent colour with requests travelling
// along it. Our own renderer, in the studio's palette, so it can live inside the eye's doorways and the case pages.
// Every component and label is a fact from CASES (sections.tsx). Layout is hand-placed on a 640×400 board.
// Motion: packets move with SVG animateMotion (a transform); none with reduced motion.

"use client"

import { useEffect, useState } from "react"
import type { Palette } from "../palettes"
import { ARCH_EN } from "./arch-en"
import { useLang } from "./studio"

type Kind = "entry" | "core" | "service" | "data" | "external" | "device" | "decision" | "result" | "ops" | "security" | "org"
type Node = { id: string; kind: Kind; label: string; sub?: string; tag?: string; x: number; y: number; w: number; h: number }
type Edge = { pts: [number, number][]; label?: string; v?: "hot" | "dashed"; lx?: number; ly?: number; f?: string; t?: string }
type Bound = { label: string; x: number; y: number; w: number; h: number; at?: "bottom" | "end" }
type Lane = { label: string; y: number; h: number }
type Marker = { n: number; x: number; y: number }
export type Arch = { nodes: Node[]; edges: Edge[]; bounds: Bound[]; flow: [number, number][][]; path: string; w?: number; h?: number; lanes?: Lane[]; markers?: Marker[] }

const KIND: Record<Kind, string> = {
  entry: "ENTRADA", core: "NÚCLEO", service: "SERVIÇO", data: "DADOS", external: "EXTERNO",
  device: "DISPOSITIVO", decision: "DECISÃO", result: "RESULTADO", ops: "ENTREGA", security: "ACESSO", org: "TIME",
}

export const ARCHS: Arch[] = [
  // CORTA-AÍ
  {
    nodes: [
      { id: "web", kind: "entry", label: "PAINEL WEB", sub: "Next.js · admin", x: 30, y: 24, w: 170, h: 54 },
      { id: "wa", kind: "external", label: "WHATSAPP", sub: "cliente · barbeiro", x: 460, y: 24, w: 160, h: 54 },
      { id: "n8n", kind: "service", label: "N8N · EVOLUTION", sub: "fluxos fixos · transbordo", x: 460, y: 124, w: 160, h: 54 },
      { id: "bff", kind: "service", label: "BFF", sub: "dois pontos de entrada", x: 230, y: 124, w: 170, h: 54 },
      { id: "api", kind: "core", label: "API NESTJS", sub: "OTP · RBAC · regras de negócio", tag: "e2e: dupla reserva", x: 190, y: 218, w: 250, h: 62 },
      { id: "db", kind: "data", label: "POSTGRESQL", sub: "TypeORM · migrations", x: 150, y: 326, w: 170, h: 54 },
      { id: "pix", kind: "external", label: "ASAAS · PIX", sub: "webhooks idempotentes", tag: "cobrança diária", x: 460, y: 326, w: 160, h: 54 },
    ],
    bounds: [
      { label: "SELF-HOSTED", x: 448, y: 108, w: 184, h: 82, at: "bottom" },
      { label: "MULTI-TENANT · POR BARBEARIA", x: 138, y: 104, w: 300 + 14, h: 288 },
    ],
    edges: [
      { pts: [[115, 78], [115, 151], [230, 151]], label: "HTTPS", lx: 158, ly: 151 },
      { pts: [[540, 78], [540, 124]], label: "mensagem", v: "hot" },
      { pts: [[460, 151], [400, 151]], v: "hot" },
      { pts: [[315, 178], [315, 218]], v: "hot" },
      { pts: [[235, 280], [235, 326]], label: "SQL", v: "hot" },
      { pts: [[400, 280], [400, 300], [540, 300], [540, 326]], label: "Pix · webhook", v: "dashed", lx: 470, ly: 300 },
    ],
    flow: [[[540, 78], [540, 151], [315, 151], [315, 249], [235, 249], [235, 326]]],
    path: "mensagem no WhatsApp → horário reservado, sem dupla reserva",
  },
  // ATRIUM
  {
    nodes: [
      { id: "mor", kind: "entry", label: "MORADOR · WHATSAPP", sub: "autoatendimento", x: 30, y: 24, w: 190, h: 54 },
      { id: "bo", kind: "entry", label: "BACKOFFICE", sub: "Next.js", x: 430, y: 24, w: 180, h: 54 },
      { id: "api", kind: "core", label: "API NESTJS · PRISMA", sub: "acesso temporário · eventos automáticos", x: 160, y: 130, w: 300, h: 62 },
      { id: "leit", kind: "device", label: "LEITORES FACIAIS", sub: "Hikvision · Control iD", x: 40, y: 250, w: 200, h: 54 },
      { id: "door", kind: "result", label: "A PORTA ABRE", x: 40, y: 340, w: 200, h: 42 },
      { id: "adr", kind: "decision", label: "ADRs", sub: "decisões registradas", x: 410, y: 250, w: 190, h: 54 },
      { id: "ci", kind: "ops", label: "GITLAB CI", sub: "entrega contínua", x: 410, y: 340, w: 190, h: 42 },
    ],
    bounds: [
      { label: "KUBERNETES", x: 146, y: 114, w: 328, h: 92, at: "end" },
      { label: "CONDOMÍNIO", x: 28, y: 234, w: 224, h: 160 },
    ],
    edges: [
      { pts: [[125, 78], [125, 104], [250, 104], [250, 130]], label: "cadastro", v: "hot", lx: 182, ly: 104 },
      { pts: [[520, 78], [520, 104], [380, 104], [380, 130]], label: "gestão", lx: 520, ly: 91 },
      { pts: [[250, 192], [250, 220], [140, 220], [140, 250]], label: "rosto + janela de acesso", v: "hot", lx: 330, ly: 220 },
      { pts: [[140, 304], [140, 340]], v: "hot" },
      { pts: [[505, 250], [505, 228], [430, 228], [430, 192]], label: "guiam", v: "dashed", lx: 505, ly: 240 },
      { pts: [[600, 361], [624, 361], [624, 161], [474, 161]], label: "deploy", v: "dashed", lx: 549, ly: 161 },
    ],
    flow: [[[125, 78], [125, 104], [250, 104], [250, 220], [140, 220], [140, 340]]],
    path: "cadastro pelo WhatsApp → rosto reconhecido → porta abre",
  },
  // AEON AUDIO
  {
    nodes: [
      { id: "user", kind: "entry", label: "USUÁRIO", sub: "web · celular", x: 250, y: 18, w: 140, h: 48 },
      { id: "otp", kind: "security", label: "LOGIN OTP", sub: "por telefone", x: 30, y: 108, w: 160, h: 54 },
      { id: "app", kind: "core", label: "PRODUTO", sub: "Next.js · React · TS · Tailwind", x: 220, y: 108, w: 210, h: 54 },
      { id: "land", kind: "entry", label: "LANDING", sub: "GSAP · texto cinético", tag: "aeonaudio.com.br", x: 460, y: 108, w: 160, h: 54 },
      { id: "perfil", kind: "service", label: "PERFIL", sub: "página do artista", x: 220, y: 230, w: 150, h: 54 },
      { id: "fb", kind: "service", label: "FEEDBACK", sub: "comentários no tempo", tag: "testes automatizados", x: 400, y: 230, w: 200, h: 54 },
      { id: "sc", kind: "external", label: "SOUNDCLOUD", sub: "player embutido", x: 400, y: 336, w: 200, h: 46 },
      { id: "n8n", kind: "service", label: "N8N · EVOLUTION", sub: "OTP pelo WhatsApp", x: 30, y: 330, w: 170, h: 52 },
    ],
    bounds: [
      { label: "FRONT-END · RECONSTRUÇÃO", x: 206, y: 94, w: 408, h: 204, at: "bottom" },
      { label: "SELF-HOSTED", x: 18, y: 314, w: 194, h: 80 },
    ],
    edges: [
      { pts: [[320, 66], [320, 108]], v: "hot" },
      { pts: [[390, 42], [540, 42], [540, 108]], label: "visita", lx: 470, ly: 42 },
      { pts: [[220, 135], [190, 135]], label: "OTP", ly: 125 },
      { pts: [[110, 162], [110, 330]], label: "código", v: "dashed", ly: 250 },
      { pts: [[295, 162], [295, 230]] },
      { pts: [[380, 162], [380, 200], [500, 200], [500, 230]], v: "hot" },
      { pts: [[500, 284], [500, 336]], label: "player", v: "hot" },
    ],
    flow: [[[320, 66], [320, 135], [380, 135], [380, 200], [500, 200], [500, 336]]],
    path: "usuário → faixa no player → feedback no tempo exato",
  },
]

const d = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ")
const lenOf = (pts: [number, number][]) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0)
// a label sits in the middle of the longest segment unless placed by hand
const mid = (e: Edge): [number, number] => {
  if (e.lx !== undefined || e.ly !== undefined) {
    const [a, b] = e.pts.length > 1 ? [e.pts[0], e.pts[1]] : [e.pts[0], e.pts[0]]
    return [e.lx ?? (a[0] + b[0]) / 2, e.ly ?? (a[1] + b[1]) / 2]
  }
  let best = 0, at: [number, number] = e.pts[0]
  e.pts.slice(1).forEach((p, i) => {
    const q = e.pts[i], l = Math.hypot(p[0] - q[0], p[1] - q[1])
    if (l > best) { best = l; at = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] }
  })
  return at
}

// focus: ids of the components a view is about (null = everything); markers: numbered decisions, shown on demand
export function ArchDiagram({ pal, arch, className, label: aria, legend = true, focus = null, markers = false, onMarker, active }:
  { pal: Palette; arch: Arch; className?: string; label: string; legend?: boolean; focus?: Set<string> | null; markers?: boolean; onMarker?: (n: number) => void; active?: number }) {
  const W = arch.w ?? 640, H = arch.h ?? 400
  const en = useLang() === "en"
  const L = (x?: string) => (x && en ? ARCH_EN[x] ?? x : x ?? "")
  const lit = (id?: string) => !focus || (id !== undefined && focus.has(id))
  const fade = { transition: "opacity .45s ease" }
  const [motion, setMotion] = useState(false)
  useEffect(() => setMotion(!matchMedia("(prefers-reduced-motion: reduce)").matches), [])
  const mono = { fontFamily: "var(--font-geist-mono), ui-monospace, monospace" }
  const stroke = (k: Kind) => (k === "core" ? pal.a2 : k === "result" ? pal.a1 : k === "external" || k === "decision" ? `${pal.fg}55` : `${pal.fg}8c`)
  const id = aria.replace(/\W+/g, "")
  return (
    <svg viewBox={`0 0 ${W} ${legend ? H + 24 : H}`} className={className} role="img" aria-label={aria} style={mono}>
      <defs>
        <marker id={`ah-${id}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L8,4 L0,8 z" fill={`${pal.fg}8c`} />
        </marker>
        <marker id={`ahh-${id}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L8,4 L0,8 z" fill={pal.a1} />
        </marker>
        <pattern id={`grid-${id}`} width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.7" fill={`${pal.fg}22`} />
        </pattern>
        <filter id={`glow-${id}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <rect width={W} height={H + 24} fill={`url(#grid-${id})`} />

      {/* layers, as in an architecture document */}
      {arch.lanes?.map((l, i) => (
        <g key={l.label}>
          <rect x="4" y={l.y} width={W - 8} height={l.h} fill={i % 2 ? `${pal.fg}05` : "transparent"} />
          <line x1="4" x2={W - 4} y1={l.y} y2={l.y} stroke={`${pal.fg}14`} />
          {L(l.label).split("\n").map((t, k) => <text key={k} x="14" y={l.y + 16 + k * 11} fontSize="8" letterSpacing="1.4" fill={pal.mute}>{t}</text>)}
        </g>
      ))}

      {/* boundaries */}
      {arch.bounds.map((b) => (
        <g key={b.label}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="6" fill={`${pal.a2}08`} stroke={`${pal.a2}66`} strokeDasharray="5 4" />
          <text x={b.at === "end" ? b.x + b.w - 8 : b.x + 8} y={b.at === "bottom" ? b.y + b.h + 11 : b.y - 4} textAnchor={b.at === "end" ? "end" : "start"} fontSize="8.5" letterSpacing="1.6" fill={pal.a2}>{L(b.label)}</text>
        </g>
      ))}

      {/* connections */}
      {arch.edges.map((e, i) => {
        const hot = e.v === "hot"
        const [mx, my] = mid(e)
        const on = !focus || (lit(e.f) && lit(e.t))
        return (
          <g key={i} style={{ ...fade, opacity: on ? 1 : 0.12 }}>
            <path d={d(e.pts)} fill="none" stroke={hot ? pal.a1 : `${pal.fg}66`} strokeWidth={hot ? 1.6 : 1} strokeDasharray={e.v === "dashed" ? "4 4" : undefined}
              markerEnd={`url(#${hot ? "ahh" : "ah"}-${id})`} />
            {e.label && (
              <g>
                <rect x={mx - L(e.label).length * 2.9 - 5} y={my - 8} width={L(e.label).length * 5.8 + 10} height="15" rx="3" fill={pal.bg} stroke={hot ? `${pal.a1}88` : `${pal.fg}33`} />
                <text x={mx} y={my + 3} textAnchor="middle" fontSize="9" fill={hot ? pal.a1 : pal.mute}>{L(e.label)}</text>
              </g>
            )}
          </g>
        )
      })}

      {/* components */}
      {arch.nodes.map((n) => {
        const core = n.kind === "core"
        return (
          <g key={n.id} style={{ ...fade, opacity: lit(n.id) ? 1 : 0.16 }}>
            {core && <rect x={n.x} y={n.y} width={n.w} height={n.h} rx="5" fill={pal.a2} opacity="0.28" filter={`url(#glow-${id})`} />}
            <rect x={n.x} y={n.y} width={n.w} height={n.h} rx="5" fill={core ? `${pal.a2}1a` : pal.bg} stroke={stroke(n.kind)} strokeWidth={core ? 1.5 : 1}
              strokeDasharray={n.kind === "external" ? "3 3" : undefined} />
            {n.kind === "data" && <path d={`M${n.x + 8},${n.y + 9} h${n.w - 16} M${n.x + 8},${n.y + 13} h${n.w - 16}`} stroke={`${pal.fg}22`} />}
            <rect x={n.x} y={n.y + 8} width="2.5" height={n.h - 16} fill={core ? pal.a2 : n.kind === "result" ? pal.a1 : `${pal.fg}55`} />
            <text x={n.x + n.w - 8} y={n.y + 12} textAnchor="end" fontSize="7" letterSpacing="1.2" fill={pal.mute}>{L(KIND[n.kind])}</text>
            <text x={n.x + 12} y={n.y + (n.sub ? n.h / 2 + 1 : n.h / 2 + 4)} fontSize="11.5" fontWeight="700" letterSpacing="0.6" fill={n.kind === "result" ? pal.a1 : pal.fg}>{L(n.label)}</text>
            {n.sub && <text x={n.x + 12} y={n.y + n.h / 2 + 15} fontSize="9" fill={core ? pal.fg : pal.mute} opacity={core ? 0.78 : 1}>{L(n.sub)}</text>}
            {n.tag && (
              <g>
                <rect x={n.x + n.w - n.tag.length * 5.2 - 14} y={n.y + n.h - 7} width={n.tag.length * 5.2 + 10} height="14" rx="7" fill={pal.bg} stroke={`${pal.a1}99`} />
                <text x={n.x + n.w - n.tag.length * 2.6 - 9} y={n.y + n.h + 3} textAnchor="middle" fontSize="8" fill={pal.a1}>{n.tag}</text>
              </g>
            )}
          </g>
        )
      })}

      {/* numbered decisions */}
      {markers && arch.markers?.map((m) => (
        <g key={m.n} onClick={() => onMarker?.(m.n)} data-cursor={onMarker ? (en ? "read" : "ler") : undefined} style={{ cursor: onMarker ? "pointer" : undefined }}>
          <circle cx={m.x} cy={m.y} r={active === m.n ? 12 : 10} fill={active === m.n ? pal.a1 : pal.bg} stroke={pal.a1} strokeWidth="1.5" />
          <text x={m.x} y={m.y + 4} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={active === m.n ? pal.bg : pal.a1}>{m.n}</text>
        </g>
      ))}

      {/* requests travelling the critical path */}
      {motion && (!focus || focus.has("__flow")) && arch.flow.map((f, i) => {
        const dur = (lenOf(f) / 150).toFixed(2)
        return [0, 1, 2].map((k) => (
          <circle key={`${i}-${k}`} r="3.2" fill={pal.a1} opacity="0" style={{ filter: `drop-shadow(0 0 4px ${pal.a1})` }}>
            <animateMotion dur={`${dur}s`} begin={`${(k * Number(dur)) / 3}s`} repeatCount="indefinite" path={d(f)} />
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.06;0.92;1" dur={`${dur}s`} begin={`${(k * Number(dur)) / 3}s`} repeatCount="indefinite" />
          </circle>
        ))
      })}

      {legend && (
        <g>
          <line x1="30" y1={H + 12} x2="52" y2={H + 12} stroke={pal.a1} strokeWidth="1.6" />
          <text x="60" y={H + 15} fontSize="9" fill={pal.mute}>{L("caminho crítico:")} <tspan fill={pal.fg}>{L(arch.path)}</tspan></text>
        </g>
      )}
    </svg>
  )
}

// The same architecture for a phone: the board's components stacked top to bottom in the order they sit on it (rows,
// then left to right), each with its kind, name and detail at a size a phone can read, joined by a line, and the
// critical path written out at the end. The landscape board shrunk to a phone's width is unreadable.
export function ArchStack({ pal, arch, className }: { pal: Palette; arch: Arch; className?: string }) {
  const en = useLang() === "en"
  const L = (x?: string) => (x && en ? ARCH_EN[x] ?? x : x ?? "")
  const nodes = [...arch.nodes].sort((a, b) => (Math.abs(a.y - b.y) < 30 ? a.x - b.x : a.y - b.y))
  const mono = { fontFamily: "var(--font-geist-mono), ui-monospace, monospace" }
  return (
    <div className={`flex flex-col ${className ?? ""}`} style={mono}>
      <ol className="flex min-h-0 flex-1 flex-col justify-between">
        {nodes.map((n, i) => {
          const core = n.kind === "core"
          return (
            <li key={n.id} className="relative flex items-stretch gap-2">
              {/* the spine joining one component to the next */}
              <span aria-hidden className="relative w-3 shrink-0">
                <span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: core ? pal.a2 : pal.fg }} />
                {i < nodes.length - 1 && <span className="absolute left-1/2 top-1/2 h-[calc(100%+0.5rem)] w-px -translate-x-1/2" style={{ background: `${pal.fg}40` }} />}
              </span>
              <span className="min-w-0 flex-1 border px-2 py-1" style={{ borderColor: core ? pal.a2 : `${pal.fg}40`, background: core ? `${pal.a2}1a` : "transparent" }}>
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-[12px] font-bold leading-tight" style={{ color: pal.fg }}>{L(n.label)}</span>
                  <span className="shrink-0 text-[8px] uppercase tracking-[0.14em]" style={{ color: pal.mute }}>{L(KIND[n.kind])}</span>
                </span>
                {n.sub && <span className="block truncate text-[10px] leading-snug" style={{ color: pal.mute }}>{L(n.sub)}</span>}
              </span>
            </li>
          )
        })}
      </ol>
      <p className="mt-2 text-[10px] leading-snug" style={{ color: pal.a1 }}>
        <span style={{ color: pal.mute }}>{L("caminho crítico:")}</span> {L(arch.path)}
      </p>
    </div>
  )
}
