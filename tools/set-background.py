"""Use your own picture as the watch background.

    pip install pillow
    python tools/set-background.py photo.jpg                 # Portuguese labels
    python tools/set-background.py photo.jpg --lang en       # English labels
    python tools/set-background.py photo.jpg --brightness 0.4   # darker

The picture is cropped to a centred square, darkened and merged with the labels.
"""
import argparse
from pathlib import Path
from PIL import Image, ImageEnhance, ImageOps

here = Path(__file__).resolve().parent
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("picture")
ap.add_argument("--brightness", type=float, default=0.5, help="0 = black, 1 = original (default 0.5)")
ap.add_argument("--lang", choices=("pt", "en"), default="pt")
a = ap.parse_args()

art = ImageOps.fit(ImageOps.exif_transpose(Image.open(a.picture)).convert("RGB"), (480, 480), Image.LANCZOS)
art = ImageEnhance.Brightness(art).enhance(a.brightness).convert("RGBA")
art.alpha_composite(Image.open(here / f"labels-{a.lang}.png").convert("RGBA"))
rgb = art.convert("RGB")
# The watch stores 256 colours per image: dithering avoids visible bands
palette = rgb.quantize(255, method=Image.Quantize.MEDIANCUT, kmeans=2)
out = here.parent / "assets/trex3pro48/images/fundo.png"
rgb.quantize(palette=palette, dither=Image.Dither.FLOYDSTEINBERG).convert("RGBA").save(out)
print("Saved", out)
