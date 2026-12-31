"""Create a downloadable For Yel QR gift card."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
QR_PATH = ROOT / "assets" / "heart-qr.png"
OUTPUT = ROOT / "assets" / "send-to-yel.png"

WIDTH, HEIGHT = 900, 1200
NAVY = (7, 20, 40)
CREAM = (244, 249, 255)
INK = (22, 49, 84)
BLUE = (61, 143, 224)
PINKISH = (90, 140, 196)


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(Path(r"C:\Windows\Fonts") / name), size)


def center_text(draw: ImageDraw.ImageDraw, text: str, y: int, typeface, fill) -> None:
    bbox = draw.textbbox((0, 0), text, font=typeface)
    x = (WIDTH - (bbox[2] - bbox[0])) / 2
    draw.text((x, y), text, font=typeface, fill=fill)


def main() -> None:
    card = Image.new("RGB", (WIDTH, HEIGHT), NAVY)
    draw = ImageDraw.Draw(card)
    draw.rounded_rectangle((70, 70, WIDTH - 70, HEIGHT - 70), radius=48, fill=CREAM)

    center_text(draw, "NEW YEAR 2027", 130, font("arial.ttf", 28), BLUE)
    center_text(draw, "For Yel", 180, font("georgiab.ttf", 92), INK)
    center_text(draw, "Scan me with your phone camera", 300, font("arial.ttf", 32), INK)

    qr = Image.open(QR_PATH).convert("RGB").resize((520, 520), Image.Resampling.NEAREST)
    qr_box = Image.new("RGB", (560, 560), "white")
    qr_box.paste(qr, (20, 20))
    card.paste(qr_box, ((WIDTH - 560) // 2, 370))

    center_text(draw, "Open me, love.", 980, font("georgiab.ttf", 64), INK)
    center_text(draw, "A little capsule is waiting inside.", 1060, font("arial.ttf", 28), PINKISH)

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    card.save(OUTPUT, "PNG")
    print(OUTPUT)


if __name__ == "__main__":
    main()
