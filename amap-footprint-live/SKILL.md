---
name: amap-footprint-live
description: "Generate a 3D travel footprint collage, interactive HTML preview, and animated MP4 with a centre-out breeze or diagonal card flips locally from Amap (高德地图) '点亮城市 / 旅行足迹' screenshots and a background photo, with zero Figma dependency. Works cross-platform on macOS, Windows, and Linux. Triggers when the user uploads Amap city footprint screenshots or asks to create a travel footprint collage, '旅行足迹点亮挑战', '高德足迹排版', '高德足迹实况图 / Live 图', '足迹 3D 翻牌视频', or 'travel footprint video'."
license: MIT
homepage: https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live
---

# Amap Travel Footprint 3D Live Generator

> **Language:** **English** | [简体中文版 (`amap-footprint-live-zh-cn`)](https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live-zh-cn)
> **Repository Path:** [`RayJason/rayjason-skills` → `amap-footprint-live`](https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live)

Generate a RedNotes-ready (3:4 `1200x1600`) or vertical (9:16) 3D travel footprint collage and animated MP4 video completely locally across **macOS, Windows, and Linux** — **no Figma, no Swift, no npm install, no Python PIL, and no ffmpeg required** (uses `node >= 22` or `bun` + local Chrome/Edge/Chromium WebCodecs H.264 + pure-JS MP4 muxing, with automatic `ffmpeg` fallback).

## Workflow

1. **Collect inputs and preferences.**
   - Gather all Amap (高德地图 → 足迹 → 城市) screenshot paths (`PNG`, `JPG`, `WEBP`, or `HEIC` on macOS / when `ffmpeg` is installed). Both full `3x3` grids and partial 1–2 card rows are detected automatically.
   - Gather the optional background photo path (`--bg`). If the user has not provided one yet, omit `--bg` to render a dark studio backdrop with a clean viewfinder placeholder.
   - Choose a preset or custom parameters from [references/customization-presets.md](references/customization-presets.md):
     - Use the **10s breeze** by default. Keep the opening reveal and slow photo zoom. Once the cards land, a single soft wave travels from the centre out. Each card tilts around its centre, drifts a few pixels and settles face-up. Use this for 微风、轻轻吹过、自然翻动.
     - For gentler movement, use `--gust-strength 0.7`. For a different repeatable pattern, set `--gust-seed 42`. Change the seed once per variant so preview and export agree.
     - For a requested 360° turn or mirrored diagonal flip, use `--gust-mode flip`. For a short entrance-only Live Photo use `--duration 4 --gust-time 0 --badge-fade 0`.
     - Custom output directory: save inside the user's current workspace (e.g., `./amap-footprint-out`), never inside `.gemini/`.
   - **Done when:** all input image paths exist and output directory + preset parameters are decided.

2. **Generate collage, HTML preview, and HD MP4.**
   - Run `scripts/generate.js` with `node` (v22+) or `bun`:
     ```bash
     node scripts/generate.js \
       --shots "<shot1>" "<shot2>" ... \
       --bg "<background_photo>" \
       --out "<output_dir>"
     ```
   - Omit `--bg` if no background photo was provided. Pass `--cover-only` first if the user wants to confirm static framing before encoding MP4.
   - The script automatically:
     1. Finds local Chrome, Edge (pre-installed on Windows), or Chromium (`scripts/browser.js`).
     2. Auto-detects and crops every city card across `3x3` and partial-row screenshots, filtering out status bars and Amap headers.
     3. Classifies gold ("首次点亮") vs blue ("到达") stamps to elevate milestone cities into the foreground hero tier and avoids placing duplicate landmark photos side-by-side in the crown.
     4. Builds the adaptive 3-tier amphitheater layout (`scripts/layout.js` + `scripts/gust.js`) and standalone interactive preview (`scripts/html_builder.js` -> `preview.html`).
     5. Captures `footprint_cover.png` and deterministically renders `footprint_live.mp4` via browser WebCodecs H.264 + `scripts/mp4_muxer.js` (or `ffmpeg` fallback).
   - **Done when:** the CLI prints `"ok": true` and `footprint_cover.png`, `preview.html`, `cards_manifest.json`, and (unless `--cover-only`) `footprint_live.mp4` exist in `<output_dir>`.

3. **Verify crop accuracy and motion keyframes visually.**
   - Read `cards_manifest.json` to confirm the detected card count matches the user's screenshots.
   - Visually inspect `footprint_cover.png` with `read_file` to confirm crisp crops, readable bottom-row city names, balanced framing around the background subject, and correct badge count.
   - When an MP4 was generated, sample the opening, reveal, gust and final hold using the cross-platform `scripts/extract_frames.js` and inspect them with `read_file`:
     ```bash
     node scripts/extract_frames.js \
       "<output_dir>/footprint_live.mp4" "<temp_verify_dir>" 0.10 2.50 4.90 5.80 6.70 7.60 9.80
     ```
   - Check the actual wave window in `cards_manifest.json` under `gust.start` and `gust.end` for custom durations. In breeze mode the inner edges lift first, nearby cards respond at slightly different times and the corners settle last. Keep the city faces readable and the subject clear. In flip mode check the mirrored diagonals and full return.
   - **Done when** the final card poses match the static cover, with no sudden snap or extra synchronized bob.

4. **Deliver results clearly.**
   - Share clickable file links to `footprint_live.mp4`, `footprint_cover.png`, and `preview.html`.
   - Remind the user they can open `preview.html` in a browser to scrub/preview interactively, or import `footprint_live.mp4` to iPhone to convert into a Live Photo (selecting a settled frame after the wave as the key cover).
   - **Done when:** all output links and key counts (detected cities, resolution, duration) are reported to the user.

## Resources

- [scripts/generate.js](scripts/generate.js) — Zero-dependency cross-platform CLI orchestrator (card auto-detection, browser renderer, WebCodecs MP4 pipeline).
- [scripts/browser.js](scripts/browser.js) — Cross-platform Chrome/Edge/Chromium discovery (macOS / Windows / Linux) and native WebSocket CDP client.
- [scripts/layout.js](scripts/layout.js) — Adaptive 3-tier amphitheater layout and timing engine (scales from 6 to 80+ cities).
- [scripts/gust.js](scripts/gust.js) — Seeded motion planning and time sampling shared by the preview and MP4.
- [scripts/html_builder.js](scripts/html_builder.js) — Standalone HTML5 + CSS 3D interactive preview and deterministic frame renderer.
- [scripts/mp4_muxer.js](scripts/mp4_muxer.js) — Pure zero-dependency ISO BMFF H.264 fast-start MP4 muxer.
- [scripts/extract_frames.js](scripts/extract_frames.js) — Cross-platform MP4 keyframe sampler using local Chrome/Edge.
- [references/customization-presets.md](references/customization-presets.md) — Preset recipes and full CLI flag table.
- [docs/motion.md](docs/motion.md) — Motion design and gust physics reference.
- [LICENSE.txt](LICENSE.txt) — MIT License (must retain original author attribution).

## Repository, Author & License

- **Repository Path:** [`RayJason/rayjason-skills/amap-footprint-live`](https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live) (Repository root: [github.com/RayJason/rayjason-skills](https://github.com/RayJason/rayjason-skills))
- **Chinese Edition:** [`RayJason/rayjason-skills/amap-footprint-live-zh-cn`](https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live-zh-cn)
- **Install:** `npx skills add RayJason/rayjason-skills --skill amap-footprint-live --global`
- **Author:** GitHub [RayJason](https://github.com/RayJason) · 小红书 **咕咕怪怪**
- **License:** [MIT License](LICENSE.txt) — Free to use, modify, and redistribute; retain the original author attribution and license notice in all copies and derivative works.
