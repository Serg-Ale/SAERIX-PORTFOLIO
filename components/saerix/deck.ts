// The page's sound: one track, a low-pass filter the scroll can close, and the levels every visual reads each frame.
// With the sound off, a soft 140 BPM pulse stands in so the page still moves.

export const BPM = 140
export const START_AT = 84 // 1:24, where the page begins
export const DROP_AT = 150.55 // the bass comes back here

export type Levels = { bass: number; mid: number; high: number; kick: number; bins: Uint8Array<ArrayBuffer> }

const clamp = (v: number) => Math.max(0, Math.min(1, v))

export class Deck {
  readonly el: HTMLAudioElement
  readonly levels: Levels = { bass: 0, mid: 0, high: 0, kick: 0, bins: new Uint8Array(256) }
  private ctx: AudioContext | null = null
  private filter: BiquadFilterNode | null = null
  private analyser: AnalyserNode | null = null
  private floor = 0

  constructor(src: string) {
    this.el = new Audio()
    this.el.preload = "metadata"
    this.el.loop = true
    this.el.src = src
  }

  get playing() {
    return !this.el.paused
  }

  private wire() {
    if (this.ctx) return this.ctx
    const ctx = new AudioContext()
    this.filter = ctx.createBiquadFilter()
    this.filter.type = "lowpass"
    this.filter.frequency.value = 20000
    this.analyser = ctx.createAnalyser()
    this.analyser.fftSize = 512
    this.analyser.smoothingTimeConstant = 0.72
    ctx.createMediaElementSource(this.el).connect(this.filter).connect(this.analyser).connect(ctx.destination)
    this.ctx = ctx
    return ctx
  }

  /** Must be called from a click or a key press: browsers do not let a page start sound on its own. */
  async play(from?: number) {
    const ctx = this.wire()
    if (from !== undefined) this.el.currentTime = from
    const started = this.el.play()
    await ctx.resume()
    await started
  }

  pause() {
    this.el.pause()
  }

  /** 0 = open, 1 = as if heard from outside the club. */
  muffle(k: number) {
    if (!this.filter || !this.ctx) return
    this.filter.frequency.setTargetAtTime(20000 * (260 / 20000) ** clamp(k), this.ctx.currentTime, 0.08)
  }

  /** One piano-ish note, for the keys in the story. */
  note(freq: number) {
    const ctx = this.wire()
    void ctx.resume()
    const now = ctx.currentTime
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.28, now + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4)
    gain.connect(ctx.destination)
    for (const [mult, type] of [[1, "triangle"], [2, "sine"]] as const) {
      const osc = ctx.createOscillator()
      osc.type = type
      osc.frequency.value = freq * mult
      osc.connect(gain)
      osc.start(now)
      osc.stop(now + 1.5)
    }
  }

  /** One hit of the little sequencer: 0 kick, 1 snare, 2 hat, 3 sub. */
  hit(row: number) {
    const ctx = this.wire()
    void ctx.resume()
    const now = ctx.currentTime
    const length = [0.35, 0.18, 0.06, 0.6][row]
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.5, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + length)
    gain.connect(ctx.destination)
    if (row === 0 || row === 3) {
      const osc = ctx.createOscillator()
      osc.frequency.setValueAtTime(row === 0 ? 150 : 55, now)
      osc.frequency.exponentialRampToValueAtTime(row === 0 ? 45 : 41, now + length)
      osc.connect(gain)
      osc.start(now)
      osc.stop(now + length)
      return
    }
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const noise = ctx.createBufferSource()
    noise.buffer = buffer
    const band = ctx.createBiquadFilter()
    band.type = "highpass"
    band.frequency.value = row === 1 ? 1500 : 7000
    noise.connect(band).connect(gain)
    noise.start(now)
  }

  read(now: number) {
    const L = this.levels
    if (this.analyser && this.playing) this.analyser.getByteFrequencyData(L.bins)
    else {
      const beat = Math.exp(-(((now / 1000) * (BPM / 60)) % 1) * 5)
      for (let i = 0; i < L.bins.length; i++) L.bins[i] = 150 * beat * Math.exp(-i / 16) + 70 * Math.abs(Math.sin(i * 0.23 + now / 520)) * Math.exp(-i / 70)
    }
    const band = (a: number, b: number) => {
      let s = 0
      for (let i = a; i < b; i++) s += L.bins[i]
      return s / ((b - a) * 255)
    }
    L.bass = band(1, 7)
    L.mid = band(10, 60)
    L.high = band(70, 200)
    this.floor += (L.bass - this.floor) * 0.08
    L.kick = Math.max(L.kick * 0.86, clamp((L.bass - this.floor) * 5))
  }
}
