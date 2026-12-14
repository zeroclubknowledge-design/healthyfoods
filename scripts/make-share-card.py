"""Builds public/brand/share-card.png: the picture shown when a Healthy Foods link is shared.
The supplied logo, untouched, centred on the site's cream with two soft brand arcs. Run: python scripts/make-share-card.py"""
from PIL import Image, ImageDraw, ImageFilter
import os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, S = 1200, 630, 3  # draw at 3x, then shrink, for smooth edges
cream, mint, peach = (247, 248, 244), (229, 246, 223), (255, 228, 225)
red, green = (228, 2, 11), (28, 179, 6)

card = Image.new("RGB", (W * S, H * S), cream)
d = ImageDraw.Draw(card)
# Pastel arcs, like the meal pages: mint top-left, peach bottom-right.
d.ellipse([-340 * S, -520 * S, 520 * S, 340 * S], fill=mint)
d.ellipse([760 * S, 330 * S, 1560 * S, 1130 * S], fill=peach)
# Thin brand lines tracing each arc.
d.arc([-300 * S, -480 * S, 480 * S, 300 * S], 0, 90, fill=green, width=4 * S)
d.arc([800 * S, 370 * S, 1520 * S, 1090 * S], 180, 270, fill=red, width=4 * S)
card = card.resize((W, H), Image.LANCZOS)

# A white plate behind the logo so it sits cleanly on every background.
plate = Image.new("RGBA", (W, H), (0, 0, 0, 0))
pd = ImageDraw.Draw(plate)
box = (170, 150, 1030, 480)
shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ImageDraw.Draw(shadow).rounded_rectangle((box[0], box[1] + 18, box[2], box[3] + 18), 44, fill=(29, 42, 36, 60))
shadow = shadow.filter(ImageFilter.GaussianBlur(28))
pd.rounded_rectangle(box, 44, fill=(255, 255, 255, 255))
card = Image.alpha_composite(card.convert("RGBA"), shadow)
card = Image.alpha_composite(card, plate)

logo = Image.open(os.path.join(root, "public/brand/healthy-foods-logo.png")).convert("RGBA")
lw = 740
logo = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
card.alpha_composite(logo, ((W - logo.width) // 2, (box[1] + box[3] - logo.height) // 2))

# Brand stripe along the bottom: red, then green.
sd = ImageDraw.Draw(card)
sd.rectangle((0, H - 10, W // 2, H), fill=red)
sd.rectangle((W // 2, H - 10, W, H), fill=green)

card.convert("RGB").save(os.path.join(root, "public/brand/share-card.png"), optimize=True)
print("saved", card.size)
