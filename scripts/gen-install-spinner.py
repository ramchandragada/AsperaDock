#!/usr/bin/env python3
"""Generate assets/install-spinner.gif for Squirrel Setup.exe (Aspera Hub brand).

Requires Pillow: pip install Pillow
Run from repo root: python3 scripts/gen-install-spinner.py
"""
from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
OUT = ASSETS / "install-spinner.gif"
W, H = 320, 200


def main() -> None:
    logo = (
        Image.open(ASSETS / "icon-128.png")
        .convert("RGBA")
        .resize((88, 88), Image.Resampling.LANCZOS)
    )
    frames: list[Image.Image] = []
    n = 24
    for i in range(n):
        t = i / n
        bg = Image.new("RGBA", (W, H), (248, 247, 255, 255))
        for r in range(130, 40, -10):
            alpha = int(22 * (1 - r / 130))
            overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            d = ImageDraw.Draw(overlay)
            d.ellipse(
                [W // 2 - r, H // 2 - r - 8, W // 2 + r, H // 2 + r - 8],
                fill=(99, 102, 241, alpha),
            )
            bg = Image.alpha_composite(bg, overlay)

        pulse = 0.5 + 0.5 * math.sin(t * math.pi * 2)
        scale = 0.90 + 0.10 * pulse
        size = max(1, int(88 * scale))
        frame_logo = logo.resize((size, size), Image.Resampling.LANCZOS)
        if pulse < 0.9:
            a = frame_logo.split()[-1].point(
                lambda p, pulse=pulse: int(p * (0.78 + 0.22 * pulse))
            )
            frame_logo.putalpha(a)
        bg.alpha_composite(frame_logo, ((W - size) // 2, (H - size) // 2 - 10))

        draw = ImageDraw.Draw(bg)
        for d in range(3):
            phase = (t + d / 3.0) % 1.0
            bright = 0.5 + 0.5 * math.sin(phase * math.pi * 2)
            r = 4
            cx = W // 2 + (d - 1) * 18
            color = (79, 70, 229) if bright > 0.45 else (165, 180, 252)
            draw.ellipse([cx - r, H - 36 - r, cx + r, H - 36 + r], fill=color)

        frames.append(bg.convert("P", palette=Image.Palette.ADAPTIVE, colors=64))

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
