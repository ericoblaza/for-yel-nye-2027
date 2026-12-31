"""Generate a heart-accent QR code for Yel's surprise page."""

from __future__ import annotations

import argparse
import math
from pathlib import Path

import qrcode
from PIL import Image, ImageDraw
from qrcode.constants import ERROR_CORRECT_H


ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "assets" / "heart-qr.png"


def heart_points(cx: float, cy: float, size: float) -> list[tuple[float, float]]:
    points = []
    for i in range(90):
        t = i / 90 * math.pi * 2
        x = 16 * math.sin(t) ** 3
        y = -(
            13 * math.cos(t)
            - 5 * math.cos(2 * t)
            - 2 * math.cos(3 * t)
            - math.cos(4 * t)
        )
        points.append((cx + x * size / 16, cy + y * size / 16))
    return points


def make_qr(url: str) -> Path:
    qr = qrcode.QRCode(
        version=None,
        error_correction=ERROR_CORRECT_H,
        box_size=12,
        border=2,
    )
    qr.add_data(url)
    qr.make(fit=True)
    image = qr.make_image(fill_color="#0b2244", back_color="white").convert("RGBA")

    overlay = Image.new("RGBA", image.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    cx, cy = image.size[0] / 2, image.size[1] / 2
    radius = min(image.size) * 0.11
    draw.ellipse(
        (cx - radius, cy - radius, cx + radius, cy + radius),
        fill=(255, 255, 255, 255),
    )
    draw.polygon(heart_points(cx, cy + 2, radius * 0.72), fill=(61, 143, 224, 255))
    image = Image.alpha_composite(image, overlay)
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    image.save(OUTPUT)
    return OUTPUT


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("url", help="Public or local URL Yel should open")
    args = parser.parse_args()
    path = make_qr(args.url)
    print(path)


if __name__ == "__main__":
    main()
