#!/usr/bin/env python3
"""Gera os icones do PWA (manifest + apple-touch-icon + favicon) no estilo do app."""
from PIL import Image, ImageDraw, ImageFont
import os

OUT = os.path.dirname(os.path.abspath(__file__))
BLUE = (47, 140, 255)      # #2F8CFF  (azul do app)
PURPLE = (124, 58, 237)    # #7C3AED  (roxo da Agenda Associação)
DARK = (11, 15, 26)        # #0b0f1a  (fundo escuro do app)
WHITE = (255, 255, 255)

def font(size):
    for p in (r"C:\Windows\Fonts\arialbd.ttf", r"C:\Windows\Fonts\seguisb.ttf",
              r"C:\Windows\Fonts\arial.ttf"):
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()

def rounded(draw, box, r, fill):
    draw.rounded_rectangle(box, radius=r, fill=fill)

def make(size):
    S = 4                      # supersampling p/ bordas limpas
    W = size * S
    img = Image.new("RGB", (W, W), DARK)
    d = ImageDraw.Draw(img)

    # --- fundo: gradiente diagonal azul -> roxo ---
    for y in range(W):
        for_x = y / W
        r = int(BLUE[0] + (PURPLE[0] - BLUE[0]) * for_x)
        g = int(BLUE[1] + (PURPLE[1] - BLUE[1]) * for_x)
        b = int(BLUE[2] + (PURPLE[2] - BLUE[2]) * for_x)
        d.line([(0, y), (W, y)], fill=(r, g, b))

    # --- calendario branco ---
    m = int(W * 0.17)                      # margem
    box = [m, m + int(W * 0.03), W - m, W - m]
    rounded(d, box, int(W * 0.11), WHITE)

    # faixa superior do calendario (roxo/azul escuro p/ contraste)
    band_h = int((box[3] - box[1]) * 0.27)
    d.rounded_rectangle([box[0], box[1], box[2], box[1] + band_h + int(W * 0.11)],
                        radius=int(W * 0.11), fill=(23, 32, 56))
    d.rectangle([box[0], box[1] + band_h, box[2], box[1] + band_h + int(W * 0.11)],
                fill=(23, 32, 56))

    # dois "pregos" do calendario
    peg_w = int(W * 0.045)
    peg_h = int(W * 0.075)
    for cx in (int(W * 0.36), int(W * 0.64)):
        d.rounded_rectangle([cx - peg_w // 2, box[1] - peg_h // 2,
                             cx + peg_w // 2, box[1] + peg_h // 2],
                            radius=peg_w // 2, fill=WHITE)

    # --- corpo: 1a linha = check azul + linha de escala; 2a linha = linha cheia ---
    bw, bh = box[2] - box[0], box[3] - box[1]
    band_bottom = box[1] + band_h + int(W * 0.11)   # fundo REAL da faixa (inclui o raio)
    body_top = band_bottom + int(bh * 0.06)
    body_h = box[3] - body_top
    pad = int(bw * 0.15)
    lx0, lx1 = box[0] + pad, box[2] - pad
    line_h = int(bh * 0.085)
    gap = int(bw * 0.07)

    cell = int(bh * 0.23)                     # quadradinho do check
    cy0 = body_top + int(body_h * 0.14)       # inteiro na area branca
    cx0 = lx0
    rounded(d, [cx0, cy0, cx0 + cell, cy0 + cell], int(cell * 0.22), BLUE)

    lw = max(2, int(cell * 0.14))
    d.line([(cx0 + int(cell * 0.25), cy0 + int(cell * 0.53)),
            (cx0 + int(cell * 0.44), cy0 + int(cell * 0.72))], fill=WHITE, width=lw)
    d.line([(cx0 + int(cell * 0.44), cy0 + int(cell * 0.72)),
            (cx0 + int(cell * 0.77), cy0 + int(cell * 0.30))], fill=WHITE, width=lw)

    # linha de escala ao lado do check
    r1_mid = cy0 + cell // 2
    d.rounded_rectangle([cx0 + cell + gap, r1_mid - line_h // 2, lx1, r1_mid + line_h // 2],
                        radius=line_h // 2, fill=(226, 232, 240))

    # 2a linha: duas barras (escalas)
    r2y = body_top + int(body_h * 0.62)
    half = (lx1 - lx0 - gap) // 2
    d.rounded_rectangle([lx0, r2y, lx0 + half, r2y + line_h],
                        radius=line_h // 2, fill=(226, 232, 240))
    d.rounded_rectangle([lx0 + half + gap, r2y, lx1, r2y + line_h],
                        radius=line_h // 2, fill=(226, 232, 240))

    return img.resize((size, size), Image.LANCZOS)

for s in (512, 192, 180):
    make(s).save(os.path.join(OUT, f"icon-{s}.png"))
    print(f"icon-{s}.png ok")

# favicon: versao pequena com mais contraste
make(48).save(os.path.join(OUT, "favicon.png"))
print("favicon.png ok")
