#!/usr/bin/env python3
"""Automated health check for the atlas ecosystem (data, registry, themes, offline bundles, SEO, slots)."""
from __future__ import annotations

import json
import os
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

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


def load_json_after(path: Path, pattern: str):
    txt = path.read_text(encoding="utf-8")
    m = re.search(pattern, txt)
    if not m:
        raise ValueError(f"Pattern {pattern!r} not found in {path}")
    payload = txt[m.end() :].lstrip()
    return json.JSONDecoder().raw_decode(payload)[0]


def py_classify_coord(lat, lng, extra_meta=""):
    """Exact mirror of atlas/themes.js classifyCoord() for automated regression checks."""
    if not isinstance(lat, (int, float)) or not isinstance(lng, (int, float)):
        return None
    meta = str(extra_meta or "")
    if re.search(r"韓國|首爾|釜山|濟州|慶州|大邱|🇰🇷", meta) and not re.search(r"🇯🇵|日本|東京|大阪|京都|沖繩", meta):
        return "korea"
    if 21.5 <= lat <= 26.5 and 118.0 <= lng <= 122.6:
        return "taiwan"
    if 33.0 <= lat <= 38.7 and 124.5 <= lng <= 129.65:
        return "korea"
    if (24.0 <= lat <= 29.2 and 122.6 < lng <= 131.6) or (29.2 < lat <= 46.0 and 129.2 <= lng <= 146.5):
        return "japan"
    if (22.05 <= lat <= 22.58 and 113.46 <= lng <= 114.42) or re.search(r"香港|澳門|🇭🇰|🇲🇴", meta):
        return "hk-macau"
    if (22.0 <= lat <= 26.5 and 51.0 <= lng <= 56.6) or re.search(r"阿聯酋|杜拜|阿布達比|沙迦|中東|🇦🇪", meta):
        return "other-asia"
    if 34.0 <= lat <= 72.0 and -12.5 <= lng <= 42.0:
        return "europe"
    if 14.5 <= lat <= 72.0 and -168.0 <= lng <= -52.0:
        return "north-america"
    if -58.0 <= lat <= 14.5 and -84.0 <= lng <= -34.0:
        return "south-america"
    if -36.5 <= lat <= 34.0 and -20.0 <= lng <= 65.0:
        return "africa"
    if (
        (-1.0 <= lat <= 7.5 and 72.4 <= lng <= 73.9)
        or (1.1 <= lat <= 1.5 and 103.5 <= lng <= 104.1)
        or (5.5 <= lat <= 20.6 and 97.3 <= lng <= 107.8)
        or re.search(r"泰國|曼谷|清邁|芭達雅|沙美|大城|新加坡|柬埔寨|吳哥|馬爾地夫|🇹🇭|🇸🇬|🇰🇭|🇲🇻", meta)
    ):
        return "southeast-asia"
    return "other-asia"


def check_data_and_images(restaurants: list[dict], errors: list[str]) -> tuple[dict[str, dict], int, int]:
    shop_ids = {r.get("id") for r in restaurants if r.get("id")}
    shop_names = {r.get("name") for r in restaurants if r.get("name")}
    valid_refs = shop_ids | shop_names

    atlas_data_map: dict[str, dict] = {}
    total_shop_refs = 0
    total_img_refs = 0

    for aid in ALL_ATLAS_IDS:
        adir = ATLAS_DIR / aid
        data = load_json_after(adir / "data.js", r"window\.STORY_ATLAS_DATA\s*=\s*")
        atlas_data_map[aid] = data

        # 1. shopId check
        for stop in data.get("stops") or []:
            for fd in stop.get("foods") or []:
                sid = fd.get("shopId")
                if sid:
                    total_shop_refs += 1
                    if sid not in valid_refs:
                        errors.append(f"[shopId] {aid}/{stop.get('id')}: broken shopId {sid!r}")

        # 2. image path existence check
        img_refs: list[tuple[str, str]] = []
        if data.get("baseMap"):
            img_refs.append(("baseMap", data["baseMap"]))
        if data.get("fallbackImage"):
            img_refs.append(("fallbackImage", data["fallbackImage"]))
        for lm in data.get("landmarks") or []:
            if lm.get("img"):
                img_refs.append((f"landmark:{lm.get('id')}", lm["img"]))
        for k, v in (data.get("mascotSprites") or {}).items():
            if v:
                img_refs.append((f"sprite:{k}", v))
        for stop in data.get("stops") or []:
            for i, ph in enumerate(stop.get("photos") or []):
                if ph.get("src"):
                    img_refs.append((f"{stop.get('id')}:photo[{i}]", ph["src"]))
            for i, fd in enumerate(stop.get("foods") or []):
                if fd.get("thumb"):
                    img_refs.append((f"{stop.get('id')}:food[{i}].thumb", fd["thumb"]))

        for label, ref in img_refs:
            if ref.startswith(("data:", "http://", "https://")):
                continue
            total_img_refs += 1
            if not (adir / ref).resolve().is_file():
                errors.append(f"[image] {aid} ({label}): missing {ref}")

    return atlas_data_map, total_shop_refs, total_img_refs


def _js_obj_to_json(txt: str) -> str:
    """String-aware converter from JS object/array literal to valid JSON."""
    out: list[str] = []
    i = 0
    n = len(txt)
    while i < n:
        ch = txt[i]
        # Preserve string literals verbatim (converting single-quoted to double-quoted if needed).
        if ch in ('"', "'"):
            quote = ch
            out.append('"')
            i += 1
            while i < n:
                c = txt[i]
                if c == "\\" and i + 1 < n:
                    nxt = txt[i + 1]
                    if quote == "'" and nxt == "'":
                        out.append("'")
                    else:
                        out.append(c)
                        out.append(nxt)
                    i += 2
                    continue
                if c == quote:
                    out.append('"')
                    i += 1
                    break
                if quote == "'" and c == '"':
                    out.append('\\"')
                else:
                    out.append(c)
                i += 1
            continue
        # Strip line comments outside strings.
        if ch == "/" and i + 1 < n and txt[i + 1] == "/":
            i += 2
            while i < n and txt[i] != "\n":
                i += 1
            continue
        # Strip block comments outside strings.
        if ch == "/" and i + 1 < n and txt[i + 1] == "*":
            i += 2
            while i + 1 < n and not (txt[i] == "*" and txt[i + 1] == "/"):
                i += 1
            i += 2
            continue
        # Quote unquoted object keys after '{' or ','.
        if ch.isalpha() or ch in ("_", "$"):
            start = i
            while i < n and (txt[i].isalnum() or txt[i] in ("_", "$")):
                i += 1
            ident = txt[start:i]
            j = i
            while j < n and txt[j].isspace():
                j += 1
            if j < n and txt[j] == ":":
                prev = "".join(out).rstrip()
                if prev.endswith(("{", ",")):
                    out.append(f'"{ident}"')
                    continue
            out.append(ident)
            continue
        out.append(ch)
        i += 1
    res = "".join(out)
    # Remove trailing commas before '}' or ']' (outside strings via simple scan).
    cleaned: list[str] = []
    in_str = False
    esc_ch = False
    k = 0
    m = len(res)
    while k < m:
        c = res[k]
        if in_str:
            cleaned.append(c)
            if esc_ch:
                esc_ch = False
            elif c == "\\":
                esc_ch = True
            elif c == '"':
                in_str = False
            k += 1
            continue
        if c == '"':
            in_str = True
            cleaned.append(c)
            k += 1
            continue
        if c == ",":
            j = k + 1
            while j < m and res[j].isspace():
                j += 1
            if j < m and res[j] in ("}", "]"):
                k += 1
                continue
        cleaned.append(c)
        k += 1
    return "".join(cleaned)


def load_js_literal(path: Path, pattern: str):
    txt = path.read_text(encoding="utf-8")
    m = re.search(pattern, txt)
    if not m:
        raise ValueError(f"Pattern {pattern!r} not found in {path}")
    start = m.end()
    while start < len(txt) and txt[start].isspace():
        start += 1
    opener = txt[start]
    closer = "]" if opener == "[" else "}"
    depth = 0
    in_str = None
    esc_ch = False
    end = start
    for i in range(start, len(txt)):
        ch = txt[i]
        if in_str:
            if esc_ch:
                esc_ch = False
            elif ch == "\\":
                esc_ch = True
            elif ch == in_str:
                in_str = None
        else:
            if ch in ('"', "'"):
                in_str = ch
            elif ch == opener:
                depth += 1
            elif ch == closer:
                depth -= 1
                if depth == 0:
                    end = i + 1
                    break
    return json.loads(_js_obj_to_json(txt[start:end]))


def _check_registry_parsed(reg, rev_extras, atlas_data_map, diary_trip_ids, errors):
    links_checked = 0
    seen_ids = set()
    for entry in reg:
        eid = entry.get("id")
        seen_ids.add(eid)
        cover = entry.get("cover", "")
        if cover and not cover.startswith("http"):
            if not (ROOT / cover).is_file():
                errors.append(f"[registry] {eid}: missing cover {cover}")
        if entry.get("external"):
            continue
        p = entry.get("path", "")
        if not (ROOT / p / "index.html").is_file():
            errors.append(f"[registry] {eid}: missing {p}index.html")
        data = atlas_data_map.get(eid)
        if not data:
            errors.append(f"[registry] {eid}: no loaded data.js")
            continue
        story_trip_ids = {t["id"] for t in data.get("trips") or []}
        story_stop_ids = {s["id"] for s in data.get("stops") or []}
        trip_links = entry.get("tripLinks") or {}
        for st_id, d_id in trip_links.items():
            links_checked += 1
            if st_id not in story_trip_ids:
                errors.append(f"[registry] {eid}: tripLinks key {st_id!r} not in data.js trips")
            if d_id not in diary_trip_ids:
                errors.append(f"[registry] {eid}: tripLinks target {d_id!r} not in diary.js trips")
        for st_id in story_trip_ids:
            if st_id not in trip_links:
                errors.append(f"[registry] {eid}: trip {st_id!r} missing from registry.js tripLinks")
        for stop_id, d_id in (entry.get("stopTripOverrides") or {}).items():
            links_checked += 1
            if stop_id not in story_stop_ids:
                errors.append(f"[registry] {eid}: stopTripOverrides key {stop_id!r} not in data.js stops")
            if d_id not in diary_trip_ids:
                errors.append(f"[registry] {eid}: stopTripOverrides target {d_id!r} not in diary.js trips")

    for d_id, items in (rev_extras or {}).items():
        if d_id not in diary_trip_ids:
            errors.append(f"[registry] REVERSE_EXTRAS key {d_id!r} not in diary.js")
        for ex in items:
            if ex.get("atlasId") not in seen_ids:
                errors.append(f"[registry] REVERSE_EXTRAS invalid atlasId {ex.get('atlasId')!r}")
            else:
                st_ids = {t["id"] for t in atlas_data_map[ex["atlasId"]].get("trips") or []}
                if ex.get("storyTripId") not in st_ids:
                    errors.append(f"[registry] REVERSE_EXTRAS invalid storyTripId {ex.get('storyTripId')!r}")

    for aid in ALL_ATLAS_IDS:
        if aid not in seen_ids:
            errors.append(f"[registry] missing local atlas {aid!r}")
    return links_checked


def check_themes(restaurants: list[dict], diary: dict, errors: list[str]) -> tuple[int, int, int]:
    txt = (ATLAS_DIR / "themes.js").read_text(encoding="utf-8")
    idx_uae = txt.find('return "other-asia";')
    idx_af = txt.find('return "africa";')
    if idx_uae < 0 or idx_af < 0 or idx_uae >= idx_af:
        errors.append("[themes] UAE/other-asia rule must appear before africa rule in classifyCoord()")

    # Check Dubai spots (wd-vis-37) and Dubai shops
    dubai_spots = [s for s in diary.get("spots") or [] if s.get("trip") == "wd-vis-37"]
    dubai_shops = [
        r for r in restaurants
        if re.search(r"阿聯酋|杜拜|阿布達比|沙迦|UAE|Dubai|Abu Dhabi", " ".join(str(r.get(k) or "") for k in ("name", "area", "region", "address")))
    ]
    for sp in dubai_spots:
        got = py_classify_coord(sp.get("lat"), sp.get("lng"), sp.get("name", ""))
        if got != "other-asia":
            errors.append(f"[themes] Dubai spot {sp.get('name')!r} classified as {got!r}, expected 'other-asia'")
    for r in dubai_shops:
        if isinstance(r.get("lat"), (int, float)) and isinstance(r.get("lng"), (int, float)):
            got = py_classify_coord(r["lat"], r["lng"], f"{r.get('area','')} {r.get('region','')} {r.get('name','')}")
            if got != "other-asia":
                errors.append(f"[themes] Dubai shop {r.get('name')!r} classified as {got!r}, expected 'other-asia'")

    # Check Mauritius spots (wd-vis-21)
    mru_spots = [s for s in diary.get("spots") or [] if s.get("trip") == "wd-vis-21"]
    for sp in mru_spots:
        got = py_classify_coord(sp.get("lat"), sp.get("lng"), sp.get("name", ""))
        if got != "africa":
            errors.append(f"[themes] Mauritius spot {sp.get('name')!r} classified as {got!r}, expected 'africa'")

    # Check SOUTH_AMERICA_PREVIEW has 13 stops
    m_sa = re.search(r"const\s+SOUTH_AMERICA_PREVIEW\s*=\s*\{", txt)
    if not m_sa:
        errors.append("[themes] Missing const SOUTH_AMERICA_PREVIEW")
        sa_count = 0
    else:
        sa_obj = load_js_literal(ATLAS_DIR / "themes.js", r"const\s+SOUTH_AMERICA_PREVIEW\s*=\s*")
        sa_count = len(sa_obj.get("stops") or [])
        if sa_count != 13:
            errors.append(f"[themes] SOUTH_AMERICA_PREVIEW has {sa_count} stops, expected 13")

    return len(dubai_spots), len(dubai_shops), sa_count


def check_offline_bundles(restaurants: list[dict], errors: list[str]) -> list[str]:
    valid_refs = {r.get("id") for r in restaurants if r.get("id")} | {r.get("name") for r in restaurants if r.get("name")}
    summary = []
    for aid in ALL_ATLAS_IDS:
        p = ATLAS_DIR / aid / f"{aid}-offline-line.html"
        if not p.is_file():
            errors.append(f"[offline] missing {p.relative_to(ROOT)}")
            continue
        mb = p.stat().st_size / (1024 * 1024)
        summary.append(f"{aid}={mb:.2f}MB")
        if mb >= 6.0:
            errors.append(f"[offline] {aid} exceeds 6.0 MB ({mb:.2f} MB)")
        txt = p.read_text(encoding="utf-8")
        if not re.search(r'<meta\s+name=["\']robots["\']\s+content=["\']noindex["\']', txt, re.I):
            errors.append(f"[offline] {aid} missing noindex meta tag")
        m = re.search(r"window\.STORY_ATLAS_DATA\s*=\s*", txt)
        if not m:
            errors.append(f"[offline] {aid} missing embedded STORY_ATLAS_DATA")
        else:
            data, _ = json.JSONDecoder().raw_decode(txt[m.end() :].lstrip())
            for stop in data.get("stops") or []:
                for fd in stop.get("foods") or []:
                    sid = fd.get("shopId")
                    if sid and sid not in valid_refs:
                        errors.append(f"[offline] {aid}/{stop.get('id')}: broken shopId {sid!r}")
        # Check for leftover relative img/link/script src or href (excluding data: & https:)
        bad_rel = re.findall(r'\b(?:src|href)=["\']((?:\.\./|assets/|photos_web/)[^"\']*)["\']', txt)
        # Filter out JS code template literals if any inside <script>
        real_bad = [x for x in bad_rel if not any(c in x for c in ("${", "+", "'"))]
        if real_bad:
            sample = ", ".join(real_bad[:3])
            errors.append(f"[offline] {aid} has {len(real_bad)} leftover relative refs (e.g. {sample})")
    return summary


def check_seo_and_slots(errors: list[str]) -> None:
    pages = [("globe/index.html", f"{LIVE_BASE}globe/")] + [
        (f"atlas/{aid}/index.html", f"{LIVE_BASE}atlas/{aid}/") for aid in ALL_ATLAS_IDS
    ]
    for rel, expected_url in pages:
        txt = (ROOT / rel).read_text(encoding="utf-8")
        if re.search(r'<meta\s+name=["\']robots["\'][^>]*noindex', txt, re.I):
            errors.append(f"[seo] {rel} still contains noindex")
        can = re.search(r'<link\s+rel=["\']canonical["\']\s+href=["\']([^"\']+)["\']', txt, re.I)
        if not can or can.group(1) != expected_url:
            errors.append(f"[seo] {rel} canonical mismatch: {can.group(1) if can else None!r} != {expected_url!r}")
        og = re.search(r'<meta\s+property=["\']og:url["\']\s+content=["\']([^"\']+)["\']', txt, re.I)
        if not og or og.group(1) != expected_url:
            errors.append(f"[seo] {rel} og:url mismatch: {og.group(1) if og else None!r} != {expected_url!r}")

    robots = (ROOT / "robots.txt").read_text(encoding="utf-8")
    if "Disallow: /atlas/*/*-offline-line.html" not in robots:
        errors.append("[seo] robots.txt missing Disallow: /atlas/*/*-offline-line.html")

    tree = ET.parse(ROOT / "sitemap.xml")
    locs = {el.text for el in tree.getroot().findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")}
    for _, expected_url in pages:
        if expected_url not in locs:
            errors.append(f"[seo] sitemap.xml missing {expected_url}")

    for rel in ("index.html", "globe/index.html"):
        txt = (ROOT / rel).read_text(encoding="utf-8")
        for slot in ("RANKING_NAV", "FOOTER_CTA"):
            if f"<!-- SLOT:{slot}_START -->" not in txt or f"<!-- SLOT:{slot}_END -->" not in txt:
                errors.append(f"[slot] {rel} missing SLOT:{slot} markers")


def main() -> int:
    errors: list[str] = []
    restaurants = load_json_after(ROOT / "data.js", r"window\.RESTAURANTS\s*=\s*")
    diary = load_json_after(ROOT / "diary.js", r"window\.DIARY\s*=\s*")

    atlas_data_map, shop_refs, img_refs = check_data_and_images(restaurants, errors)
    reg_obj = load_js_literal(ATLAS_DIR / "registry.js", r"const\s+ATLAS_REGISTRY\s*=\s*")
    rev_obj = load_js_literal(ATLAS_DIR / "registry.js", r"const\s+REVERSE_EXTRAS\s*=\s*")
    diary_trip_ids = {t["id"] for t in diary.get("trips") or [] if t.get("id")}
    links_checked = _check_registry_parsed(reg_obj, rev_obj, atlas_data_map, diary_trip_ids, errors)
    dubai_spots, dubai_shops, sa_count = check_themes(restaurants, diary, errors)
    offline_summary = check_offline_bundles(restaurants, errors)
    check_seo_and_slots(errors)

    print(f"Audit summary:")
    print(f"  Atlases checked: {len(atlas_data_map)}")
    print(f"  shopId refs verified: {shop_refs}")
    print(f"  Local image refs verified: {img_refs}")
    print(f"  Registry trip/stop links verified: {links_checked}")
    print(f"  Themes: Dubai spots={dubai_spots}, Dubai shops={dubai_shops}, SOUTH_AMERICA_PREVIEW stops={sa_count}")
    print(f"  Offline bundles ({len(offline_summary)}): {', '.join(offline_summary)}")

    if errors:
        print(f"\n[FAIL] {len(errors)} issue(s) found:", file=sys.stderr)
        for e in errors:
            print(f"  - {e}", file=sys.stderr)
        return 1

    print("\n[PASS] All atlas audit checks passed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
