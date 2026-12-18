"""Gera os rostos do autor a partir dos recortes do thumb-shoot (PNG transparente `<id>-dir.png`, melhor lado).

    uv run --with pillow --with numpy python scripts/faces/build-faces.py [pasta-dos-recortes]

Saída:
  public/faces/<id>.webp       256 px, enquadramento fechado, cinza, ESPELHADO (assinatura dos textos: FACES em lib/faces.ts)
  public/faces/wall/<id>.webp  480x576, enquadramento aberto, tratamento de WALL em lib/faces.ts (a lista é lida de lá):
      photo    cinza com alfa
      dither   máscara Bayer 8x8 em células de 3 px (mesma gramática das thumbnails)
      halftone máscara de pontos a 45°
      ascii    máscara com a rampa " .:-=+*#%@" do ASCII do site, em glifos de 6x10 px
  As máscaras são brancas com alfa: o CSS pinta com a cor da paleta ativa, então a parede segue o seletor de cores.
  Alguns rostos levam glitch de fatias horizontais (GLITCH), assado antes do tratamento.
"""

import glob
import os
import re
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..")
OUT = os.path.join(ROOT, "public", "faces")
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser("~/Pictures/engineer-army/channel/cutouts/gravacao")
SIGNATURE = ("seco", "sorriso-torto", "pensando", "olhar-lado", "sobrancelha", "apontando", "confuso", "joinha")
GLITCH = {"sobrancelha", "facepalm", "deboche", "grito", "olhar-lado"}
W, H = 480, 576
FONT = "/usr/share/fonts/TTF/JetBrainsMonoNerdFont-Bold.ttf"
RAMP = " .:-=+*#%@"
BAYER8 = (
    np.array(
        [
            [0, 32, 8, 40, 2, 34, 10, 42],
            [48, 16, 56, 24, 50, 18, 58, 26],
            [12, 44, 4, 36, 14, 46, 6, 38],
            [60, 28, 52, 20, 62, 30, 54, 22],
            [3, 35, 11, 43, 1, 33, 9, 41],
            [51, 19, 59, 27, 49, 17, 57, 25],
            [15, 47, 7, 39, 13, 45, 5, 37],
            [63, 31, 55, 23, 61, 29, 53, 21],
        ]
    )
    + 0.5
) / 64.0


def wall_list():
    """[(id, kind)] lido de lib/faces.ts, a fonte única da ordem e dos tratamentos."""
    src = open(os.path.join(ROOT, "lib", "faces.ts")).read()
    return re.findall(r'\{ id: "([a-z-]+)", kind: "(photo|dither|halftone|ascii)" \}', src)


def head_x(im):
    a = np.array(im.getchannel("A"))
    cols = np.where(a[: int(a.shape[0] * 0.2)].max(axis=0) > 128)[0]
    return int(cols.mean()) if len(cols) else im.width // 2


def framed(im):
    """Quadro aberto: largura = altura do recorte, 1,2x mais alto, ancorado embaixo (ombros) com ar acima da cabeça."""
    cw = min(im.height, im.width)
    ch = int(cw * 1.2)
    x0 = min(max(head_x(im) - cw // 2, 0), im.width - cw)
    y0 = im.height - ch
    canvas = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    canvas.paste(im.crop((x0, max(0, y0), x0 + cw, im.height)), (0, max(0, -y0)))
    return canvas.resize((W, H), Image.LANCZOS)


def glitch(im, seed):
    """Desloca faixas horizontais (o 'slice glitch' das thumbnails), sem mexer na cabeça inteira."""
    rng = np.random.default_rng(seed)
    a = np.array(im)
    y = int(H * 0.28)
    for _ in range(int(rng.integers(3, 6))):
        h = int(rng.integers(10, 38))
        dx = int(rng.integers(12, 34)) * int(rng.choice([-1, 1]))
        a[y : y + h] = np.roll(a[y : y + h], dx, axis=1)
        y += h + int(rng.integers(30, 90))
        if y > H * 0.9:
            break
    return Image.fromarray(a)


def gray_of(im):
    return ImageOps.autocontrast(im.convert("L"), cutoff=1)


def white_mask(mask, alpha):
    """Branco com alfa = máscara x silhueta."""
    m = np.minimum(np.array(mask), np.array(alpha))
    out = np.full((H, W, 4), 255, np.uint8)
    out[..., 3] = m
    return Image.fromarray(out)


def treat_dither(im, cell=3):
    g = np.array(gray_of(im).resize((W // cell, H // cell), Image.LANCZOS)).astype(float) / 255
    g = np.clip((g - 0.12) * 1.25, 0, 1)
    th = np.tile(BAYER8, (g.shape[0] // 8 + 1, g.shape[1] // 8 + 1))[: g.shape[0], : g.shape[1]]
    bits = Image.fromarray(((g > th) * 255).astype(np.uint8)).resize((W, H), Image.NEAREST)
    return white_mask(bits, im.getchannel("A").point(lambda v: 255 if v > 90 else 0))


def treat_halftone(im, step=9):
    s = 2
    g = np.array(gray_of(im)).astype(float) / 255
    big = Image.new("L", (W * s, H * s), 0)
    d = ImageDraw.Draw(big)
    c, sn = np.cos(np.pi / 4), np.sin(np.pi / 4)
    n = int((W + H) / step) + 4
    for i in range(-n, n):
        for j in range(-n, n):
            x, y = (i * c - j * sn) * step + W / 2, (i * sn + j * c) * step + H / 2
            if -step < x < W + step and -step < y < H + step:
                lum = g[int(min(max(y, 0), H - 1)), int(min(max(x, 0), W - 1))]
                r = 0.62 * step * np.sqrt(max(lum - 0.05, 0))
                if r > 0.4:
                    d.ellipse(((x - r) * s, (y - r) * s, (x + r) * s, (y + r) * s), fill=255)
    return white_mask(big.resize((W, H), Image.LANCZOS), im.getchannel("A").point(lambda v: 255 if v > 90 else 0))


def treat_ascii(im, cw=6, ch=10):
    cols, rows = W // cw, H // ch
    g = np.array(gray_of(im).resize((cols, rows), Image.BOX)).astype(float) / 255
    al = np.array(im.getchannel("A").resize((cols, rows), Image.BOX)).astype(float) / 255
    mask = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(mask)
    font = ImageFont.truetype(FONT, 11)
    for y in range(rows):
        for x in range(cols):
            if al[y, x] < 0.5:
                continue
            k = int(min(max((g[y, x] - 0.06) / 0.9, 0), 0.999) ** 0.85 * len(RAMP))
            if RAMP[k] != " ":
                d.text((x * cw, y * ch - 1), RAMP[k], font=font, fill=255)
    return white_mask(mask, im.getchannel("A").point(lambda v: 255 if v > 90 else 0))


def save(im, dest, **kw):
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    im.save(dest, "WEBP", method=6, **kw)
    return os.path.getsize(dest) / 1024


def main():
    order = wall_list()
    if len(order) != 16:
        sys.exit(f"WALL em lib/faces.ts tem {len(order)} itens, esperava 16")
    for fid, kind in order:
        path = os.path.join(SRC, f"{fid}-dir.png")
        if not os.path.exists(path):
            sys.exit(f"faltando {path}")
        im = framed(Image.open(path).convert("RGBA"))
        if fid in GLITCH:
            im = glitch(im, seed=sum(map(ord, fid)))
        if kind == "photo":
            g = gray_of(im)
            out, kw = Image.merge("LA", (g, im.getchannel("A"))).convert("RGBA"), {"quality": 76}
        else:
            out, kw = {"dither": treat_dither, "halftone": treat_halftone, "ascii": treat_ascii}[kind](im), {"lossless": True}
        kb = save(out, os.path.join(OUT, "wall", f"{fid}.webp"), **kw)
        print(f"{fid:18s} {kind:9s} {kb:5.1f} KB")
    # assinatura dos textos: enquadramento fechado e espelhado (olha para a direita)
    for fid in SIGNATURE:
        im = Image.open(os.path.join(SRC, f"{fid}-dir.png")).convert("RGBA")
        s = int(im.height * 0.58)
        cx = head_x(im)
        sq = im.crop((cx - s // 2, 0, cx + s // 2, s)).resize((256, 256), Image.LANCZOS)
        out = ImageOps.mirror(Image.merge("LA", (gray_of(sq), sq.getchannel("A"))).convert("RGBA"))
        save(out, os.path.join(OUT, f"{fid}.webp"), quality=72)


if __name__ == "__main__":
    main()
