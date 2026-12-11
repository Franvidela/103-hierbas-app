"""Genera los iconos de lanzador de Android desde guitarra/icons/icon-1024.png."""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent
SRC = ROOT.parent / "icons" / "icon-1024.png"
SIZES = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}


def main():
    src = Image.open(SRC).convert("RGBA")
    for dpi, px in SIZES.items():
        out = ROOT / "res" / f"mipmap-{dpi}"
        out.mkdir(parents=True, exist_ok=True)
        src.resize((px, px), Image.LANCZOS).save(out / "ic_launcher.png", optimize=True)
        print(f"{out / 'ic_launcher.png'} ({px}px)")


if __name__ == "__main__":
    main()
