// PROTOTYPE — throwaway. Palettes to explore live; cycle with the "C" key or the bar.

export type Palette = { key: string; name: string; bg: string; fg: string; mute: string; a1: string; a2: string }

export const PALETTES: Palette[] = [
  { key: "brasa", name: "brasa", bg: "#0a0a0a", fg: "#EDEAE0", mute: "#8a8780", a1: "#FF3B1F", a2: "#FF9A3D" },
  { key: "sinal", name: "sinal", bg: "#07070a", fg: "#EDEDED", mute: "#8A8A8A", a1: "#FF6B35", a2: "#2EC4B6" },
  { key: "papel", name: "papel", bg: "#ECE7DC", fg: "#121212", mute: "#6b675f", a1: "#FF3B1F", a2: "#1F3BFF" },
  { key: "acido", name: "ácido", bg: "#050705", fg: "#E8FFE0", mute: "#7d8a78", a1: "#C6FF3D", a2: "#5CF2C0" },
]

export const DEFAULT_PALETTE = "acido"
export const PALETTE_KEY = "studio-palette"

// runs before the first paint, on the pages that read the palette (not the backstage nor the old pages)
export const paletteScript = `try{var k=localStorage.getItem(${JSON.stringify(PALETTE_KEY)}),P=${JSON.stringify(Object.fromEntries(PALETTES.map((p) => [p.key, p.bg])))};
if(k&&k!==${JSON.stringify(DEFAULT_PALETTE)}&&P[k]&&/^\\/(en|pt-BR)(\\/(casos|estudio|laboratorio|ensaios)(\\/|$)|\\/?$)/.test(location.pathname)){
var d=document.documentElement;d.style.background=P[k];d.setAttribute("data-pal-wait","");setTimeout(function(){d.removeAttribute("data-pal-wait")},2500)}}catch(e){}`

export const rgb = (h: string): [number, number, number] => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
]
