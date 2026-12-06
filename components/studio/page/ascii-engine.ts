// PROTOTYPE — throwaway. Pixel-art ASCII renderer shared by the ASCII scenes.
//
// Why it is cheap enough for a phone:
// - the canvas is drawn at "atlas resolution" (a few px per glyph) and the browser scales it up with
//   `image-rendering: pixelated`, so each frame touches ~1/4 of the pixels a full-res canvas would;
// - glyphs are pre-rendered once into an atlas (per colour and per brightness step), binarised so they keep
//   hard pixel edges and already blended over the background; a frame copies each cell's pixels from the atlas into
//   one buffer in plain JS and puts it on the canvas once (thousands of drawImage calls a frame were the scenes'
//   biggest cost);
// - brightness has 4 steps only, which is also what gives the stepped, pixel-art look.

export const RAMP = " .:-=+*#%@"
export const BLOCKS = "░▒▓█"
export const NOISE = "01<>/\\#$%&"
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZÁÀÍÉÓÚÇÃÕÊ0123456789"
const EXTRA = "_~^|[]·▸↗?!@:;,'\"()+-*/=<>{}."
export const GLYPHS = [...new Set([...RAMP, ...BLOCKS, ...NOISE, ...LETTERS, ...EXTRA])]
const INDEX = new Map(GLYPHS.map((g, i) => [g, i]))
export const glyph = (ch: string) => INDEX.get(ch) ?? 0

export const LEVELS = [0.3, 0.55, 0.8, 1]
// ordered-dither thresholds for the block glyphs
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)
const BLOCK_FILL: Record<string, number> = { "░": 0.25, "▒": 0.5, "▓": 0.75, "█": 1 }

export type GridSpec = { cw: number; ch: number; px: number }

/** Phones get fewer, chunkier cells; desktop gets more detail. Both stay pixel-art (px = upscale factor). */
export function gridSpec(width: number, coarse: boolean): GridSpec {
  if (coarse || width < 768) return { cw: 5, ch: 8, px: 2 }
  return { cw: 6, ch: 9, px: 2 }
}

export class AsciiCanvas {
  cols = 0
  rows = 0
  chars = new Uint16Array(0)
  tone = new Uint8Array(0) // 0 = empty, 1.. = colour index + 1
  level = new Uint8Array(0) // index into LEVELS
  private atlas: Uint32Array | null = null // atlas pixels, 0 where the glyph is off
  private atlasW = 0
  private frame: ImageData | null = null
  private buf = new Uint32Array(0)
  private bg32 = 0
  private ctx: CanvasRenderingContext2D
  constructor(private canvas: HTMLCanvasElement, public spec: GridSpec, private colors: string[], private bg: string) {
    this.ctx = canvas.getContext("2d", { alpha: false })!
  }

  /** Fit the grid to a CSS-pixel viewport. The canvas element is scaled up by CSS, pixelated. */
  resize(w: number, h: number) {
    const { cw, ch, px } = this.spec
    this.cols = Math.ceil(w / (cw * px))
    this.rows = Math.ceil(h / (ch * px))
    this.canvas.width = this.cols * cw
    this.canvas.height = this.rows * ch
    this.canvas.style.width = `${this.cols * cw * px}px`
    this.canvas.style.height = `${this.rows * ch * px}px`
    this.ctx.imageSmoothingEnabled = false
    const n = this.cols * this.rows
    this.chars = new Uint16Array(n)
    this.tone = new Uint8Array(n)
    this.level = new Uint8Array(n)
    this.frame = this.ctx.createImageData(this.canvas.width, this.canvas.height)
    this.buf = new Uint32Array(this.frame.data.buffer)
    if (!this.atlas) {
      const bg = hexRgb(this.bg)
      this.bg32 = pack(bg[0], bg[1], bg[2])
      const a = buildAtlas(this.spec, this.colors)
      this.atlasW = a.width
      this.atlas = blend(a, bg)
    }
  }

  clear() {
    this.tone.fill(0)
  }

  put(x: number, y: number, ch: number, tone: number, level: number) {
    if (x < 0 || y < 0 || x >= this.cols || y >= this.rows) return
    const i = y * this.cols + x
    this.chars[i] = ch
    this.tone[i] = tone
    this.level[i] = level
  }

  text(x: number, y: number, s: string, tone: number, level = 3) {
    let cx = x
    for (const c of s) this.put(cx++, y, glyph(c), tone, level)
  }

  /** rowShift: optional per-row horizontal offset in cells (glitch). */
  flush(rowShift?: Int8Array) {
    const { cw, ch } = this.spec
    const atlas = this.atlas!, aw = this.atlasW
    const out = this.buf, W = this.canvas.width, Wc = this.cols * cw
    out.fill(this.bg32)
    const L = LEVELS.length
    for (let y = 0; y < this.rows; y++) {
      const shift = rowShift ? rowShift[y] * cw : 0
      const row = y * this.cols
      const oy = y * ch
      for (let x = 0; x < this.cols; x++) {
        const t = this.tone[row + x]
        if (!t) continue
        const i = row + x
        const sx = this.chars[i] * cw, sy = ((t - 1) * L + this.level[i]) * ch
        const ox = x * cw + shift
        if (ox <= -cw || ox >= Wc) continue
        const x0 = Math.max(0, -ox), x1 = Math.min(cw, Wc - ox)
        for (let gy = 0; gy < ch; gy++) {
          const src = (sy + gy) * aw + sx
          const dst = (oy + gy) * W + ox
          for (let gx = x0; gx < x1; gx++) {
            const v = atlas[src + gx]
            if (v) out[dst + gx] = v
          }
        }
      }
    }
    this.ctx.putImageData(this.frame!, 0, 0)
  }
}

// little-endian RGBA packed as one 32-bit pixel
const pack = (r: number, g: number, b: number) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0
function hexRgb(h: string): [number, number, number] {
  let x = h.replace("#", "")
  if (x.length === 3) x = [...x].map((c) => c + c).join("")
  return [parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16)]
}
// the atlas as packed pixels already blended over the background (cells never overlap, so blending once is enough)
function blend(atlas: HTMLCanvasElement, bg: [number, number, number]) {
  const d = atlas.getContext("2d")!.getImageData(0, 0, atlas.width, atlas.height).data
  const out = new Uint32Array(atlas.width * atlas.height)
  for (let i = 0; i < out.length; i++) {
    const a = d[i * 4 + 3] / 255
    if (a < 0.02) continue
    // the atlas holds premultiplied-free colour with alpha; mix it over the background
    out[i] = pack(Math.round(bg[0] + (d[i * 4] - bg[0]) * a), Math.round(bg[1] + (d[i * 4 + 1] - bg[1]) * a), Math.round(bg[2] + (d[i * 4 + 2] - bg[2]) * a))
  }
  return out
}

function buildAtlas({ cw, ch }: GridSpec, colors: string[]) {
  // 1) white mask of every glyph, binarised so edges stay hard
  const mask = document.createElement("canvas")
  mask.width = cw * GLYPHS.length
  mask.height = ch
  const m = mask.getContext("2d")!
  m.fillStyle = "#fff"
  m.textAlign = "center"
  m.textBaseline = "middle"
  // canvas fonts cannot read CSS variables, so resolve the next/font family by hand
  const mono = getComputedStyle(document.body).getPropertyValue("--font-geist-mono").trim()
  m.font = `700 ${ch}px ${mono ? `${mono}, ` : ""}ui-monospace, "DejaVu Sans Mono", monospace`
  GLYPHS.forEach((g, i) => {
    if (g in BLOCK_FILL) return
    m.fillText(g, i * cw + cw / 2, ch / 2 + 0.5, cw)
  })
  const img = m.getImageData(0, 0, mask.width, ch)
  const d = img.data
  for (let p = 0; p < d.length; p += 4) d[p + 3] = d[p + 3] > 110 ? 255 : 0
  // block glyphs are drawn as ordered dither, so they read as pixel shading
  GLYPHS.forEach((g, i) => {
    const fill = BLOCK_FILL[g]
    if (fill === undefined) return
    for (let y = 0; y < ch; y++)
      for (let x = 0; x < cw; x++) {
        const on = fill >= 1 || BAYER4[(y % 4) * 4 + (x % 4)] < fill
        const p = (y * mask.width + i * cw + x) * 4
        d[p] = d[p + 1] = d[p + 2] = 255
        d[p + 3] = on ? 255 : 0
      }
  })
  m.putImageData(img, 0, 0)

  // 2) one strip per colour and brightness step
  const atlas = document.createElement("canvas")
  atlas.width = mask.width
  atlas.height = ch * colors.length * LEVELS.length
  const a = atlas.getContext("2d")!
  const tint = document.createElement("canvas")
  tint.width = mask.width
  tint.height = ch
  const t = tint.getContext("2d")!
  colors.forEach((c, ci) => {
    t.globalCompositeOperation = "source-over"
    t.clearRect(0, 0, tint.width, ch)
    t.drawImage(mask, 0, 0)
    t.globalCompositeOperation = "source-in"
    t.fillStyle = c
    t.fillRect(0, 0, tint.width, ch)
    LEVELS.forEach((lv, li) => {
      a.globalAlpha = lv
      a.drawImage(tint, 0, (ci * LEVELS.length + li) * ch)
    })
  })
  a.globalAlpha = 1
  return atlas
}

/** Frame limiter + rolling cost, so the scene can drop detail on slow phones instead of dropping frames. */
export class FrameBudget {
  private last = 0
  private ema = 0
  constructor(public fps: number) {}
  due(now: number) {
    if (now - this.last < 1000 / this.fps - 1) return false
    this.last = now
    return true
  }
  record(ms: number) {
    this.ema = this.ema ? this.ema * 0.92 + ms * 0.08 : ms
    return this.ema
  }
}
