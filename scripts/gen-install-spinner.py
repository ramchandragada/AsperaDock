#!/usr/bin/env python3
"""Generate assets/install-spinner.gif for Squirrel Setup.exe (Aspera Hub brand).

Requires Pillow: pip install Pillow
Run from repo root: python3 scripts/gen-install-spinner.py

The Electron-winstaller default spinner is a green Atom IDE animation that
looks broken / WhatsApp-like. Always ship this branded GIF instead.
"""
from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
OUT = ASSETS / "install-spinner.gif"
W, H = 400, 260


def load_fonts():
    for cand in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        "/usr/share/fonts/truetype/freefont/FreeSansBold.ttf",
    ):
        p = Path(cand)
        if p.exists():
            return ImageFont.truetype(str(p), 22), ImageFont.truetype(str(p), 14)
    fallback = ImageFont.load_default()
    return fallback, fallback


def main() -> None:
    logo = (
        Image.open(ASSETS / "icon-128.png")
        .convert("RGBA")
        .resize((96, 96), Image.Resampling.LANCZOS)
    )
    font_large, font_small = load_fonts()
    frames: list[Image.Image] = []
    n = 30
    for i in range(n):
        t = i / n
        bg = Image.new("RGBA", (W, H), (248, 247, 255, 255))
        for r in range(150, 50, -12):
            alpha = int(20 * (1 - r / 150))
            overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            d = ImageDraw.Draw(overlay)
            d.ellipse(
                [W // 2 - r, H // 2 - r - 28, W // 2 + r, H // 2 + r - 28],
                fill=(99, 102, 241, alpha),
            )
            bg = Image.alpha_composite(bg, overlay)

        pulse = 0.5 + 0.5 * math.sin(t * math.pi * 2)
        scale = 0.92 + 0.08 * pulse
        size = max(1, int(96 * scale))
        frame_logo = logo.resize((size, size), Image.Resampling.LANCZOS)
        bg.alpha_composite(frame_logo, ((W - size) // 2, 36 + (96 - size) // 2))

        draw = ImageDraw.Draw(bg)

        def center_text(text: str, y: int, font, fill) -> None:
            bbox = draw.textbbox((0, 0), text, font=font)
            tw = bbox[2] - bbox[0]
            draw.text(((W - tw) // 2, y), text, font=font, fill=fill)

        center_text("Aspera Hub", 150, font_large, (15, 23, 42, 255))
        center_text("Installing…", 182, font_small, (79, 70, 229, 255))

        bar_w, bar_h = 220, 6
        bx, by = (W - bar_w) // 2, 218
        draw.rounded_rectangle(
            [bx, by, bx + bar_w, by + bar_h], radius=3, fill=(226, 232, 240, 255)
        )
        fill_w = int(
            bar_w
            * (
                0.15
                + 0.7
                * ((math.sin(t * math.pi * 2 - math.pi / 2) + 1) / 2)
            )
        )
        if fill_w > 0:
            draw.rounded_rectangle(
                [bx, by, bx + fill_w, by + bar_h],
                radius=3,
                fill=(79, 70, 229, 255),
            )

        frames.append(bg.convert("P", palette=Image.Palette.ADAPTIVE, colors=96))

    frames[0].save(
        OUT,
        save_all=True,
        append_images=frames[1:],
        duration=50,
        loop=0,
        optimize=True,
        disposal=2,
    )
    print(f"wrote {OUT} ({OUT.stat().st_size} bytes, {n} frames)")


if __name__ == "__main__":
    main()
