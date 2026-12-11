// The cover art, drawn from the sound: white waves in 3D coming toward you, the track building a staircase in the
// middle of them, and the portrait on the right. The artwork is black and white until the music is on.

import type { Levels } from "./deck"

const INK = "#0b0a0f"
const WHITE = "#f4f1ea"
const ROWS = 34
const COLS = 150
const NEAR = 11 // depth of the closest wave
const GAP = 2.1 // depth between waves
const STAIR = 15 // half-width of the staircase, in world units
const STEPS = 7

const clamp = (v: number) => Math.max(0, Math.min(1, v))
const swell = (x: number, z: number, t: number) =>
  Math.sin(x * 0.21 + z * 0.13 + t * 0.7) * 0.8 + Math.sin(x * 0.47 - z * 0.31 - t * 0.5) * 0.45 + Math.sin(x * 0.09 + z * 0.4 + t * 0.3) * 0.6

// the photo rebuilt out of characters, drawn once
function toGlyphs(img: HTMLImageElement, brand: string, SIZE = 720) {
  const CW = SIZE / 80, CH = (SIZE * 11) / 720
  const cols = Math.floor(SIZE / CW), rows = Math.floor(SIZE / CH)
  const small = document.createElement("canvas")
  small.width = cols
  small.height = rows
  const s = small.getContext("2d")!
  s.drawImage(img, 0, 0, cols, rows)
  const d = s.getImageData(0, 0, cols, rows).data
  const out = document.createElement("canvas")
  out.width = out.height = SIZE
  const o = out.getContext("2d")!
  o.font = `700 ${CH}px ui-monospace, "DejaVu Sans Mono", monospace`
  const ramp = ".:-=+*#%@"
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4
      const v = (d[i] + d[i + 1] + d[i + 2]) / 765
      if (v < 0.1) continue
      const colourful = Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) > 60
      o.fillStyle = colourful ? `rgb(${d[i]},${d[i + 1]},${d[i + 2]})` : v > 0.6 ? "#f4f0ff" : v > 0.33 ? "#b9b2c6" : brand
      o.fillText(ramp[Math.min(ramp.length - 1, Math.floor(v * ramp.length))], x * CW, y * CH + CH)
    }
  return out
}

// fades the square edges of the artwork into the dark, so only its own round composition is left
function feather(source: CanvasImageSource, size: number) {
  const out = document.createElement("canvas")
  out.width = out.height = size
  const o = out.getContext("2d")!
  o.drawImage(source, 0, 0, size, size)
  const edge = o.createRadialGradient(size / 2, size / 2, size * 0.47, size / 2, size / 2, size * 0.53)
  edge.addColorStop(0, "#000")
  edge.addColorStop(1, "transparent")
  o.globalCompositeOperation = "destination-in"
  o.fillStyle = edge
  o.fillRect(0, 0, size, size)
  return out
}

function toGray(source: HTMLCanvasElement) {
  const out = document.createElement("canvas")
  out.width = source.width
  out.height = source.height
  const o = out.getContext("2d")!
  o.drawImage(source, 0, 0)
  const image = o.getImageData(0, 0, out.width, out.height)
  const d = image.data
  for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11
  o.putImageData(image, 0, 0)
  return out
}

// the portrait as a still, for paper: photo on one side of the scan line, characters on the other
export function drawPortrait(canvas: HTMLCanvasElement, portraitSrc: string) {
  const brand = getComputedStyle(canvas).getPropertyValue("--brand").trim() || "#8250ff"
  const img = new Image()
  img.onload = () => {
    const S = 1600, R = S / 2, at = S * 0.57
    canvas.width = canvas.height = S
    const g = canvas.getContext("2d")!
    const gray = toGray(feather(img, S))
    g.drawImage(gray, 0, 0)
    g.save()
    g.beginPath()
    g.arc(R, R, R * 0.96, 0, Math.PI * 2)
    g.clip()
    g.fillStyle = INK
    g.fillRect(at, 0, S - at, S)
    g.beginPath()
    g.rect(at, 0, S - at, S)
    g.clip()
    // a shadow of the photo stays under the characters, so the face is still whole on paper
    g.globalAlpha = 0.34
    g.drawImage(gray, 0, 0)
    g.globalAlpha = 1
    const glyphs = feather(toGlyphs(img, brand, S), S)
    g.drawImage(glyphs, 0, 0)
    g.drawImage(glyphs, 0, 0) // twice: thin characters wash out in print
    g.restore()
    const half = Math.sqrt((R * 0.96) ** 2 - (at - R) ** 2)
    g.fillStyle = brand
    g.fillRect(at - 4, R - half, 8, half * 2)
  }
  img.src = portraitSrc
  return () => { img.onload = null }
}

export function createStage(canvas: HTMLCanvasElement, portraitSrc: string, reduced: boolean) {
  const g = canvas.getContext("2d")!
  const brand = getComputedStyle(canvas).getPropertyValue("--brand").trim() || "#8250ff" // the palette on screen
  const img = new Image()
  let photo: HTMLCanvasElement | null = null
  let gray: HTMLCanvasElement | null = null
  let colour = 0 // how much of the artwork's colour the music has brought in
  let glyphs: HTMLCanvasElement | null = null
  img.onload = () => {
    photo = feather(img, 1440)
    gray = toGray(photo)
    glyphs = feather(toGlyphs(img, brand), 720)
  }
  img.src = portraitSrc

  let w = 0, h = 0, travel = 0, last = 0, pushed = 0
  const history: Uint8Array[] = []
  let pointerX: number | null = null
  let pointerY = 0
  const move = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect()
    pointerX = e.clientX - box.left
    pointerY = e.clientY - box.top
  }
  const leave = () => { pointerX = null }
  const area = canvas.parentElement!
  area.addEventListener("pointermove", move)
  area.addEventListener("pointerleave", leave)

  const resize = () => {
    const dpr = Math.min(devicePixelRatio, 1.5)
    w = canvas.clientWidth
    h = canvas.clientHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.fillStyle = INK
    g.fillRect(0, 0, w, h)
  }
  const sized = new ResizeObserver(resize)
  sized.observe(canvas)
  resize()

  function draw(L: Levels, now: number, playing: boolean) {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if (!reduced) travel += dt * (2.5 + L.bass * 9)
    const time = reduced ? 0 : now / 1000
    const kick = reduced ? 0 : L.kick
    const wide = w > h
    // large and off to the right on a wide screen, across the top of a phone
    const S = (wide ? h * 1.1 : Math.min(w * 1.2, h * 0.62)) * (1 + kick * 0.015)
    const cx = w * (wide ? 0.7 : 0.5), cy = wide ? h * 0.5 : h * 0.34
    const R = S / 2

    g.fillStyle = INK
    g.fillRect(0, 0, w, h)

    // each new slice of sound starts at the horizon and walks forward, one wave at a time
    if (now - pushed > 70) {
      history.unshift(L.bins.slice(0, 64))
      if (history.length > ROWS) history.pop()
      pushed = now
    }
    const horizon = h * (wide ? 0.36 : 0.4)
    const f = h * 0.95
    const camY = 10
    const far = NEAR + ROWS * GAP
    const half = Math.max(24, ((w / 2) * far) / f + 4)
    const camX = pointerX === null || reduced ? 0 : (pointerX / w - 0.5) * 7
    const phase = travel % GAP
    g.lineJoin = "round"
    for (let r = ROWS - 1; r >= 0; r--) {
      const dz = NEAR + r * GAP - phase
      const k = f / dz
      const heard = history[ROWS - 1 - r]
      const xs: number[] = [], ys: number[] = [], lifts: number[] = []
      for (let c = 0; c <= COLS; c++) {
        const x = -half + (c / COLS) * half * 2
        const side = Math.abs(x) / STAIR
        let lift = 0
        if (side < 1 && heard) {
          const step = Math.floor(side * STEPS)
          lift = (heard[2 + step * 7] / 255) ** 3 * (1 - step / STEPS) * 7
        }
        xs.push(w / 2 + (x - camX) * k)
        ys.push(horizon + (camY - swell(x, dz + travel, time) - lift) * k)
        lifts.push(lift)
      }
      g.beginPath()
      g.moveTo(xs[0], h + 4)
      for (let c = 0; c <= COLS; c++) g.lineTo(xs[c], ys[c])
      g.lineTo(xs[COLS], h + 4)
      g.fillStyle = INK
      g.fill() // hides the waves behind this one

      const depth = clamp((dz - NEAR) / (far - NEAR))
      g.globalAlpha = (1 - depth * 0.68) * clamp((dz - NEAR + GAP) / GAP) * 0.45
      g.lineWidth = 1.2 + (1 - clamp((dz - NEAR) / 28)) * 1.8
      g.strokeStyle = WHITE
      g.beginPath()
      for (let c = 0; c <= COLS; c++) c ? g.lineTo(xs[c], ys[c]) : g.moveTo(xs[c], ys[c])
      g.stroke()
      // the top of the staircase catches the accent colour
      g.strokeStyle = brand
      g.lineWidth += 0.8
      g.beginPath()
      for (let c = 1; c <= COLS; c++) {
        if (lifts[c] > 4 && lifts[c - 1] > 4) {
          g.moveTo(xs[c - 1], ys[c - 1])
          g.lineTo(xs[c], ys[c])
        }
      }
      g.stroke()
      g.globalAlpha = 1
    }

    // the portrait, with a scan line that swaps photo for characters at its edge
    colour += ((playing ? 1 : 0) - colour) * (reduced ? 1 : 0.04)
    if (gray && photo) {
      g.drawImage(gray, cx - R, cy - R, S, S)
      g.globalAlpha = colour
      g.drawImage(photo, cx - R, cy - R, S, S)
      g.globalAlpha = 1
    }
    if (glyphs) {
      // the photo, whole; run the pointer over the face and that side turns into characters
      const over = pointerX !== null && Math.hypot(pointerX - cx, pointerY - cy) < R * 0.7
      const at = over ? clamp((pointerX! - (cx - R)) / S) : 1
      const sx = cx - R + S * at
      const half = Math.sqrt(Math.max(0, (R * 0.96) ** 2 - (sx - cx) ** 2))
      g.save()
      g.beginPath()
      g.arc(cx, cy, R * 0.96, 0, Math.PI * 2)
      g.clip()
      g.beginPath()
      g.rect(sx, cy - R, cx + R - sx, S)
      g.clip()
      g.fillStyle = INK
      g.fillRect(sx, cy - R, S, S)
      g.drawImage(glyphs, cx - R, cy - R, S, S)
      g.restore()
      g.fillStyle = brand
      g.fillRect(sx - 1.5, cy - half, 3, half * 2)
    }
    // on the hit, thin slices of the picture slip sideways: only with the music on, so the silent poster stays clean
    if (playing && kick > 0.5 && photo) {
      g.save()
      g.beginPath()
      g.arc(cx, cy, R * 0.96, 0, Math.PI * 2)
      g.clip()
      for (let k = 0; k < 2; k++) {
        const y = 0.1 + Math.random() * 0.75
        const dx = (Math.random() - 0.5) * R * 0.16 * kick
        g.drawImage(photo, 0, y * photo.height, photo.width, photo.height * 0.018, cx - R + dx, cy - R + y * S, S, S * 0.018)
      }
      g.restore()
    }
  }

  return {
    draw,
    stop() {
      sized.disconnect()
      area.removeEventListener("pointermove", move)
      area.removeEventListener("pointerleave", leave)
    },
  }
}
