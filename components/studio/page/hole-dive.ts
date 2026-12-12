// The fall into the black hole: the transition from the dot on the main page to the backstage scene.
//
// One full-screen canvas on the scene's own dithered grid (sceneRows), mounted on document.body so it lives through the
// route change; the page it covers is replaced underneath it. Three beats:
//   1. PLUNGE  the dot takes a breath, then the hole grows exponentially toward the place the scene's hole sits on its
//              first frame, while the disk spins faster and the camera rolls. A dithered ember shockwave runs ahead of
//              it and eats the page into streaking stars. The moment the shadow has swallowed the screen, a flare.
//   2. HOLD    covered, the route changes underneath. If the new page is slow, the hole just waits, filling the screen.
//   3. EMERGE  the camera pulls out of the hole: the shadow shrinks, the lensed disk sweeps across the screen, the
//              stars settle. The last frame is the scene's first (same hole position, radius, roll, swirl phase and
//              stars), so the canvas fades out onto the scene without a seam.
// Reduced motion gets a plain dark veil instead.

import { PALETTES, rgb } from "../palettes";
import { BAYER, hash, holeColours, paintHole, vnoise } from "./hole-render";
import { holeLift, sceneRows } from "./wormhole";

const BRASA = PALETTES.find((x) => x.key === "brasa") ?? PALETTES[0];
const PLUNGE = 1200; // ms
const EMERGE = 1400;
const WARP = 14; // seconds of extra swirl phase the disk accumulates over the plunge (spins up, then settles back to real time)
const ROLL = 1.5; // radians the camera rolls at the deepest point

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix3 = (a: number[], b: number[], t: number) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const len2 = (x: number, y: number) => Math.sqrt(x * x + y * y);

const onBackstage = () => location.pathname.includes("/bastidores");

export function startDive(
  from: { x: number; y: number; r: number },
  navigate: () => void,
  reduce: boolean,
) {
  const arrived = (done: () => void) => {
    const t0 = performance.now();
    const id = setInterval(() => {
      if (onBackstage() || performance.now() - t0 > 8000) {
        clearInterval(id);
        setTimeout(done, 160);
      }
    }, 50);
  };

  if (reduce) {
    const veil = document.createElement("div");
    veil.setAttribute("aria-hidden", "true");
    veil.style.cssText = `position:fixed;inset:0;z-index:1001;background:${BRASA.bg};opacity:0;transition:opacity 200ms ease`;
    document.body.appendChild(veil);
    requestAnimationFrame(() => (veil.style.opacity = "1"));
    setTimeout(navigate, 250);
    setTimeout(
      () =>
        arrived(() => {
          veil.style.opacity = "0";
          setTimeout(() => veil.remove(), 250);
        }),
      250,
    );
    return;
  }

  const cv = document.createElement("canvas");
  const H = sceneRows(),
    W = Math.max(80, Math.round((H * innerWidth) / innerHeight));
  cv.width = W;
  cv.height = H;
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;z-index:1001;image-rendering:pixelated;pointer-events:auto;touch-action:none";
  document.body.appendChild(cv);
  const g = cv.getContext("2d")!;
  const img = g.createImageData(W, H);
  const C = holeColours(BRASA);
  const cBg = rgb(BRASA.bg),
    cFg = rgb(BRASA.fg);
  const cDim = mix3(cBg, rgb(BRASA.a1), 0.2),
    cStar = mix3(cBg, cFg, 0.6);

  const k = H / innerHeight; // grid pixels per css px
  const wide = innerWidth > innerHeight * 1.1;
  const x0 = from.x * k,
    y0 = from.y * k,
    r0 = Math.max(2, from.r * k);
  // where the scene's hole sits on its first frame (see WormholeScene): the dive ends there
  const x1 = W / 2 + (wide ? 0.2 : 0) * H,
    y1 = H / 2 + holeLift() * H,
    r1 = (wide ? 0.105 : 0.088) * H;
  const farthest = Math.max(
    len2(x1, y1),
    len2(W - x1, y1),
    len2(x1, H - y1),
    len2(W - x1, H - y1),
  );
  const RMAX = farthest * 1.25; // a shadow this big covers the whole screen

  // the scene's nebula, for the emerge: it only depends on the (fixed) final centre, so it is worked out once, lazily
  let neb: Float32Array | null = null;
  const nebula = () => {
    const n = new Float32Array(W * H);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const X = (x - x1) / H,
          Y = (y - y1) / H;
        n[y * W + x] =
          vnoise(X * 3.4 + 7, Y * 3.4) *
          vnoise(X * 1.7 - 3, Y * 1.9 + 2) *
          0.55;
      }
    return n;
  };

  const start = performance.now();
  let raf = 0,
    navigated = false,
    seenAt = 0,
    bStart = 0;
  const put = (i: number, c: number[]) => {
    const d = img.data;
    d[i] = c[0];
    d[i + 1] = c[1];
    d[i + 2] = c[2];
    d[i + 3] = 255;
  };

  const frame = (now: number) => {
    const el = now - start;
    // ---- the beat we are in -------------------------------------------------------------------------------------
    const p = clamp01(el / PLUNGE);
    if (p > 0.9 && !navigated) {
      navigated = true;
      navigate();
    }
    if (p >= 1 && navigated && !bStart) {
      if (!seenAt && (onBackstage() || el > PLUNGE + 8000)) seenAt = now;
      if (seenAt && now - seenAt > 160) {
        bStart = now;
        neb = nebula();
      }
    }
    const q = bStart ? clamp01((now - bStart) / EMERGE) : 0;
    const since = Math.max(0, el - PLUNGE);

    let cx: number,
      cy: number,
      rh: number,
      roll: number,
      extra: number,
      f: number,
      Rf: number,
      band: number,
      flare: number,
      nebAmp = 0;
    if (!bStart) {
      const e = Math.pow(p, 2.2);
      const travel = smooth(0, 0.72, p);
      const breath = p < 0.16 ? 1 - 0.3 * Math.sin((Math.PI * p) / 0.16) : 1; // it draws breath before it falls
      cx = x0 + (x1 - x0) * travel;
      cy = y0 + (y1 - y0) * travel;
      rh = r0 * Math.pow(RMAX / r0, e) * breath;
      roll = ROLL * e;
      extra = WARP * Math.pow(p, 1.6);
      f = smooth(0.3, 1, p);
      Rf = p >= 1 ? Infinity : rh * 3.4 + 6; // the shockwave stays ahead of the disk
      band = rh * 0.9 + 4;
      flare =
        p < 1 ? 0.75 * smooth(0.82, 1, p) : 0.75 * Math.max(0, 1 - since / 300);
    } else {
      const e2 = 1 - Math.pow(1 - q, 3);
      cx = x1;
      cy = y1;
      rh = RMAX * Math.pow(r1 / RMAX, e2);
      roll = ROLL * (1 - e2);
      extra = WARP * (1 - smooth(0, 1, q)); // back to real time, so the swirl is in phase with the scene's at the hand-off
      f = 1 - e2;
      Rf = Infinity;
      band = 1;
      flare = 0.75 * Math.max(0, 1 - since / 300);
      nebAmp = smooth(0.35, 1, q);
    }

    paintHole(img, cx, cy, rh, now / 1000 + extra, C, 1, 0.27, roll);

    // ---- everything the hole did not paint: the page still showing, the dissolve front, or space ----------------------
    const d = img.data;
    const full = Rf === Infinity;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        if (d[i + 3]) continue;
        const th = BAYER[(y & 3) * 4 + (x & 3)];
        let cov = 1;
        if (!full) {
          const dist = len2(x + 0.5 - cx, y + 0.5 - cy);
          const ed = (dist - Rf) / 1.5;
          const edge = ed > -4 && ed < 4 ? Math.exp(-ed * ed) * 0.95 : 0;
          if (edge > th) {
            put(i, edge > 0.7 ? C.fg : C.a2);
            continue;
          }
          cov = clamp01((Rf - dist) / band);
        }
        if (cov <= th) continue; // the page shows through
        if (flare > th) {
          put(i, C.fg);
          continue;
        }
        // space: lensed stars that streak away from the hole while falling, as in the scene, plus its faint nebula
        const X = (x - cx) / H,
          Y = (y - cy) / H;
        const rr = X * X + Y * Y;
        const kk = (H * 0.014) / (rr + 0.03) + f * 6;
        const hv = hash(Math.round(x - X * kk), Math.round(y - Y * kk));
        if (hv > 0.9962 && Math.sin((now / 1000) * 2 + hv * 400) > -0.6) {
          put(i, hv > 0.9985 ? C.fg : cStar);
          continue;
        }
        put(
          i,
          nebAmp > 0 && neb && neb[y * W + x] * nebAmp > th + 0.18 ? cDim : cBg,
        );
      }
    }
    g.putImageData(img, 0, 0);

    if (q >= 1) {
      // the scene's first frame is on the canvas and the scene itself is drawing beneath it: let go
      cv.style.pointerEvents = "none";
      cv.style.transition = "opacity 450ms ease";
      cv.style.opacity = "0";
      setTimeout(() => cv.remove(), 500);
      return;
    }
    raf = requestAnimationFrame(frame);
  };
  frame(start); // paint the first frame at once, so the dot never blinks out between the click and the canvas
  if (!cv.isConnected) cancelAnimationFrame(raf);
}
