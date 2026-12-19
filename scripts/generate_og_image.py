from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import math
import random

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "app" / "public" / "og-image.png"
W, H = 1200, 630
GOLD = (217, 179, 108)
TEXT = (239, 233, 223)
MUTED = (177, 173, 171)


def font(name: str, size: int):
    candidates = {
        "display": ["georgia.ttf", "times.ttf"],
        "body": ["arial.ttf", "calibri.ttf"],
    }[name]
    for candidate in candidates:
        path = Path("C:/Windows/Fonts") / candidate
        if path.exists():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default(size=size)


img = Image.new("RGB", (W, H))
pixels = img.load()
for y in range(H):
    for x in range(W):
        glow = max(0.0, 1.0 - math.hypot(x - 930, y - 300) / 650)
        pixels[x, y] = (
            int(9 + 8 * glow + 3 * y / H),
            int(10 + 7 * glow + 2 * y / H),
            int(19 + 12 * glow + 5 * y / H),
        )

draw = ImageDraw.Draw(img, "RGBA")
random.seed(27)
for _ in range(105):
    x = random.randint(30, W - 30)
    y = random.randint(25, H - 25)
    if x < 700 and 60 < y < 560:
        continue
    r = random.choice([1, 1, 1, 2])
    alpha = random.randint(55, 150)
    draw.ellipse((x - r, y - r, x + r, y + r), fill=(*GOLD, alpha))

# Схематичное колесо карты справа.
cx, cy, radius = 930, 314, 213
draw.ellipse((cx - radius, cy - radius, cx + radius, cy + radius), outline=(*GOLD, 150), width=2)
draw.ellipse((cx - 165, cy - 165, cx + 165, cy + 165), outline=(*GOLD, 70), width=1)
draw.ellipse((cx - 74, cy - 74, cx + 74, cy + 74), outline=(*GOLD, 75), width=1)
roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"]
roman_font = font("display", 20)
for i, label in enumerate(roman):
    angle = math.radians(i * 30 - 90)
    x1 = cx + math.cos(angle) * 74
    y1 = cy + math.sin(angle) * 74
    x2 = cx + math.cos(angle) * radius
    y2 = cy + math.sin(angle) * radius
    draw.line((x1, y1, x2, y2), fill=(*GOLD, 45), width=1)
    tx = cx + math.cos(angle) * 188
    ty = cy + math.sin(angle) * 188
    box = draw.textbbox((0, 0), label, font=roman_font)
    draw.text((tx - (box[2] - box[0]) / 2, ty - (box[3] - box[1]) / 2 - 2), label, font=roman_font, fill=(*GOLD, 190))
for i in range(6):
    angle = math.radians(i * 60 + 12)
    x = cx + math.cos(angle) * 121
    y = cy + math.sin(angle) * 121
    draw.ellipse((x - 4, y - 4, x + 4, y + 4), fill=(*GOLD, 185))
draw.ellipse((cx - 12, cy - 12, cx + 12, cy + 12), fill=(*GOLD, 220))
draw.ellipse((cx - 4, cy - 4, cx + 4, cy + 4), fill=(18, 18, 29, 255))

# Текстовая часть.
draw.text((78, 58), "Астра", font=font("display", 54), fill=GOLD)
draw.line((80, 135, 184, 135), fill=(*GOLD, 170), width=2)
draw.text((78, 171), "Натальная карта", font=font("display", 59), fill=TEXT)
draw.text((78, 248), "с персональным разбором", font=font("display", 39), fill=TEXT)
draw.text(
    (80, 353),
    "Планеты, дома и аспекты —\nпростым языком",
    font=font("body", 29),
    fill=MUTED,
    spacing=12,
)
draw.text((80, 510), "бесплатно · без регистрации", font=font("body", 23), fill=GOLD)
draw.text((80, 554), "натальная-карта.space", font=font("body", 22), fill=MUTED)
draw.rounded_rectangle((1, 1, W - 2, H - 2), radius=2, outline=(*GOLD, 45), width=2)

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
img.save(OUTPUT, optimize=True)
print(f"{OUTPUT} — {OUTPUT.stat().st_size} bytes, {img.size[0]}x{img.size[1]}")
