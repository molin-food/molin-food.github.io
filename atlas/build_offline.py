#!/usr/bin/env python3
"""Build self-contained LINE-shareable offline HTML bundles for story atlases.

Usage:
  python atlas/build_offline.py north-america africa southeast-asia
  python atlas/build_offline.py --all
"""
from __future__ import annotations

import argparse
import base64
import io
import json
import os
import re
import sys
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
ATLAS_DIR = ROOT / "atlas"
LIVE_BASE = "https://molin-food.github.io/"
ALL_ATLAS_IDS = [
    "japan",
    "korea",
    "hk-macau",
    "southeast-asia",
    "europe",
    "north-america",
    "africa",
]
TURN_DIRS = [
    "front",
    "front_right",
    "right",
    "back_right",
    "back",
    "back_left",
    "left",
    "front_left",
]
STICKER_FILES = {
    "front": "mumu_01_front_sticker_256.png",
    "lying": "mumu_02_lying_sticker_256.png",
    "hippo": "mumu_03_hippo_sticker_256.png",
    "arab": "mumu_04_arab_sticker_256.png",
    "santa": "mumu_05_santa_sticker_256.png",
    "darkface": "mumu_06_darkface_sticker_256.png",
    "battle": "mumu_07_battle_sticker_256.png",
    "arthur": "mumu_08_arthur_sticker_256.png",
    "ninja": "mumu_09_ninja_sticker_256.png",
    "scarf": "mumu_10_scarf_sticker_256.png",
    "notbad": "mumu_11_notbad_sticker_256.png",
    "verygood": "mumu_12_verygood_sticker_256.png",
    "excellent": "mumu_13_excellent_sticker_256.png",
    "warrior": "mumu_14_warrior_sticker_256.png",
    "peek": "mumu_15_peek_sticker_256.png",
    "boss": "mumu_16_boss_sticker_256.png",
    "repair": "mumu_17_repair_sticker_256.png",
    "back": "mumu_18_back_sticker_256.png",
    "sleep": "mumu_19_sleep_sticker_256.png",
    "egg": "mumu_20_egg_sticker_256.png",
    "eggfront": "mumu_21_eggfront_sticker_256.png",
}


def img_to_data_uri(
    path: Path, max_dim: int, quality: int, preserve_alpha: bool = True, cache: dict | None = None
) -> str:
    key = (str(path.resolve()), max_dim, quality, preserve_alpha)
    if cache is not None and key in cache:
        return cache[key]
    if not path.is_file():
        raise FileNotFoundError(f"Missing image asset: {path}")

    with Image.open(path) as raw:
        im = ImageOps.exif_transpose(raw)
        has_alpha = preserve_alpha and (
            im.mode in ("RGBA", "LA")
            or (im.mode == "P" and "transparency" in im.info)
        )
        im = im.convert("RGBA" if has_alpha else "RGB")
        w, h = im.size
        longest = max(w, h)
        if longest > max_dim:
            scale = max_dim / float(longest)
            im = im.resize(
                (max(1, round(w * scale)), max(1, round(h * scale))),
                Image.Resampling.LANCZOS,
            )
        buf = io.BytesIO()
        im.save(buf, format="WEBP", quality=quality, method=4)
        b64 = base64.b64encode(buf.getvalue()).decode("ascii")
        uri = f"data:image/webp;base64,{b64}"
        if cache is not None:
            cache[key] = uri
        return uri


def resolve_ref(atlas_dir: Path, ref: str) -> Path:
    return (atlas_dir / ref).resolve()


def parse_story_data(js_path: Path) -> dict:
    txt = js_path.read_text(encoding="utf-8")
    m = re.search(r"window\.STORY_ATLAS_DATA\s*=\s*", txt)
    if not m:
        raise ValueError(f"Could not find window.STORY_ATLAS_DATA in {js_path}")
    payload = txt[m.end() :].lstrip()
    dec = json.JSONDecoder()
    data, _ = dec.raw_decode(payload)
    if not isinstance(data, dict):
        raise ValueError(f"Parsed STORY_ATLAS_DATA is not a dict in {js_path}")
    return data


def inline_registry_js() -> str:
    txt = (ATLAS_DIR / "registry.js").read_text(encoding="utf-8")
    # Convert local atlas paths to live absolute URLs so the switcher works offline.
    txt = re.sub(
        r'"path"\s*:\s*"(atlas/[^"]+)"',
        lambda m: f'"path": "{LIVE_BASE}{m.group(1)}"',
        txt,
    )
    txt = re.sub(
        r'path:\s*"(atlas/[^"]+)"',
        lambda m: f'path: "{LIVE_BASE}{m.group(1)}"',
        txt,
    )
    txt = re.sub(
        r'cover:\s*"((?:atlas|assets)/[^"]+)"',
        lambda m: f'cover: "{LIVE_BASE}{m.group(1)}"',
        txt,
    )
    return txt


def build_offline_bundle(
    atlas_id: str, cache: dict, photo_q: int = 68, photo_max: int = 640, max_photos: int = 2
) -> tuple[Path, int, int]:
    atlas_dir = ATLAS_DIR / atlas_id
    html_path = atlas_dir / "index.html"
    data_path = atlas_dir / "data.js"
    theme_css_path = atlas_dir / "theme.css"
    engine_css_path = ATLAS_DIR / "story-engine.css"
    engine_js_path = ATLAS_DIR / "story-engine.js"

    if not html_path.is_file() or not data_path.is_file():
        raise FileNotFoundError(f"Missing index.html or data.js for {atlas_id}")

    data = parse_story_data(data_path)
    embedded_count = 0

    if data.get("baseMap"):
        data["baseMap"] = img_to_data_uri(resolve_ref(atlas_dir, data["baseMap"]), 1440, 76, False, cache)
        embedded_count += 1

    if data.get("fallbackImage"):
        fb = data["fallbackImage"]
        if not fb.startswith("data:") and not fb.startswith("http"):
            data["fallbackImage"] = img_to_data_uri(resolve_ref(atlas_dir, fb), 800, 72, False, cache)
            embedded_count += 1

    for lm in data.get("landmarks") or []:
        if lm.get("img") and not str(lm["img"]).startswith(("data:", "http")):
            lm["img"] = img_to_data_uri(resolve_ref(atlas_dir, lm["img"]), 520, 76, True, cache)
            embedded_count += 1

    # Embed mumu sticker sprites (all 21 keys so dex works offline too).
    sprites = dict(data.get("mumuSprites") or {})
    mumu_assets = ROOT / "assets" / "mumu"
    for k, v in list(sprites.items()):
        if isinstance(v, str) and not v.startswith(("data:", "http")):
            sprites[k] = img_to_data_uri(resolve_ref(atlas_dir, v), 160, 75, True, cache)
            embedded_count += 1
    for k, fname in STICKER_FILES.items():
        if k not in sprites and (mumu_assets / fname).is_file():
            sprites[k] = img_to_data_uri(mumu_assets / fname, 160, 75, True, cache)
            embedded_count += 1
    data["mumuSprites"] = sprites

    # Embed 8-direction walking Mumu sprites.
    turn_sprites = {}
    turn_dir = mumu_assets / "turn"
    for d in TURN_DIRS:
        tp = turn_dir / f"mumu_{d}.webp"
        turn_sprites[d] = img_to_data_uri(tp, 160, 75, True, cache)
        embedded_count += 1
    data["turnSprites"] = turn_sprites

    # Embed up to max_photos stop photos & drop food thumbs to stay compact for LINE sharing.
    for stop in data.get("stops") or []:
        if max_photos >= 0:
            stop["photos"] = list(stop.get("photos") or [])[:max_photos]
        for ph in stop.get("photos") or []:
            src = ph.get("src")
            if isinstance(src, str) and src and not src.startswith(("data:", "http")):
                ph["src"] = img_to_data_uri(resolve_ref(atlas_dir, src), photo_max, photo_q, False, cache)
                embedded_count += 1
        for fd in stop.get("foods") or []:
            if "thumb" in fd:
                fd["thumb"] = ""

    data["globeBase"] = f"{LIVE_BASE}globe/"

    html = html_path.read_text(encoding="utf-8")

    # Force noindex on offline LINE bundles and set canonical to live page.
    if re.search(r'<meta\s+name="robots"[^>]*>', html, flags=re.I):
        html = re.sub(
            r'<meta\s+name="robots"[^>]*>',
            '<meta name="robots" content="noindex" />',
            html,
            count=1,
            flags=re.I,
        )
    else:
        html = html.replace(
            "<title>", '<meta name="robots" content="noindex" />\n<title>', 1
        )

    # Inline favicon using front turn sprite so no relative path remains.
    html = re.sub(
        r'<link\s+rel="icon"[^>]*href="../../assets/mumu/turn/mumu_front\.webp"[^>]*>',
        f'<link rel="icon" type="image/webp" href="{turn_sprites["front"]}" />',
        html,
        flags=re.I,
    )

    # Inline baseMap src inside <img> tag so initial load is immediate.
    html = re.sub(
        r'(<img[^>]*id="mapBaseImg"[^>]*src=")[^"]+(")',
        lambda m: f'{m.group(1)}{data["baseMap"]}{m.group(2)}',
        html,
        count=1,
    )

    # Rewrite relative top-bar / footer links to live absolute URLs.
    html = html.replace('href="../../globe/', f'href="{LIVE_BASE}globe/')
    html = html.replace('href="../../"', f'href="{LIVE_BASE}"')
    html = html.replace('href="../', f'href="{LIVE_BASE}atlas/')

    # Inline CSS stylesheets.
    engine_css = engine_css_path.read_text(encoding="utf-8")
    theme_css = theme_css_path.read_text(encoding="utf-8")
    html = re.sub(
        r'<link\s+rel="stylesheet"\s+href="https://molin-food\.github\.io/atlas/story-engine\.css"\s*/?>',
        lambda _: f"<style>\n{engine_css}\n</style>",
        html,
        count=1,
    )
    html = re.sub(
        r'<link\s+rel="stylesheet"\s+href="theme\.css"\s*/?>',
        lambda _: f"<style>\n{theme_css}\n</style>",
        html,
        count=1,
    )

    # Inline JS scripts (registry.js, data.js, story-engine.js).
    registry_js = inline_registry_js()
    serialized = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    data_js = f"window.STORY_ATLAS_DATA = {serialized};\n"
    engine_js = engine_js_path.read_text(encoding="utf-8")
    engine_js = engine_js.replace(
        '"../../globe/"', f'"{LIVE_BASE}globe/"'
    )

    html = re.sub(
        r'<script[^>]*src="https://molin-food\.github\.io/atlas/registry\.js"[^>]*>\s*</script>',
        lambda _: f"<script>\n{registry_js}\n</script>",
        html,
        count=1,
    )
    html = re.sub(
        r'<script[^>]*src="data\.js"[^>]*>\s*</script>',
        lambda _: f"<script>\n{data_js}\n</script>",
        html,
        count=1,
    )
    html = re.sub(
        r'<script[^>]*src="https://molin-food\.github\.io/atlas/story-engine\.js"[^>]*>\s*</script>',
        lambda _: f"<script>\n{engine_js}\n</script>",
        html,
        count=1,
    )

    # Safety fallback in case any relative script/css href wasn't replaced above.
    html = re.sub(
        r'<link\s+rel="stylesheet"\s+href="\.\./story-engine\.css"\s*/?>',
        lambda _: f"<style>\n{engine_css}\n</style>",
        html,
        count=1,
    )
    html = re.sub(
        r'<script[^>]*src="\.\./registry\.js"[^>]*>\s*</script>',
        lambda _: f"<script>\n{registry_js}\n</script>",
        html,
        count=1,
    )
    html = re.sub(
        r'<script[^>]*src="\.\./story-engine\.js"[^>]*>\s*</script>',
        lambda _: f"<script>\n{engine_js}\n</script>",
        html,
        count=1,
    )

    out_path = atlas_dir / f"{atlas_id}-offline-line.html"
    out_path.write_text(html, encoding="utf-8")
    return out_path, out_path.stat().st_size, embedded_count


def main() -> int:
    parser = argparse.ArgumentParser(description="Build offline LINE HTML bundles for story atlases.")
    parser.add_argument("ids", nargs="*", help="Atlas IDs to build")
    parser.add_argument("--all", action="store_true", help="Build all 7 story atlases")
    parser.add_argument("--photo-max", type=int, default=640, help="Max edge px for stop photos")
    parser.add_argument("--photo-q", type=int, default=68, help="WebP quality for stop photos")
    parser.add_argument("--max-photos", type=int, default=2, help="Max photos kept per stop")
    args = parser.parse_args()

    targets = ALL_ATLAS_IDS if args.all else args.ids
    if not targets:
        parser.error("Specify one or more atlas IDs or --all.")

    cache: dict = {}
    for aid in targets:
        if aid not in ALL_ATLAS_IDS:
            print(f"[ERROR] Unknown atlas id: {aid}", file=sys.stderr)
            return 1
        out_path, size_bytes, count = build_offline_bundle(
            aid, cache, photo_q=args.photo_q, photo_max=args.photo_max, max_photos=args.max_photos
        )
        mb = size_bytes / (1024 * 1024)
        print(f"[OK] {out_path.relative_to(ROOT)} -> {mb:.2f} MB ({count} embedded images)")
        if mb >= 6.0:
            print(f"[WARN] {aid} offline bundle exceeds 6.0 MB ({mb:.2f} MB)!", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
