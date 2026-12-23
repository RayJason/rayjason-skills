---
name: amap-footprint-live
description: "Amap City Travel Memory Generator: locally build a 3D travel memory collage, interactive HTML preview, and animated Live Photo MP4 from Amap city footprint screenshots and a background photo. Works across macOS, Windows, and Linux."
license: MIT
homepage: https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live
---

# Amap City Travel Memory Generator

> **English** | [简体中文 (`amap-footprint-live-zh-cn`)](https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live-zh-cn)
> Repository Path: [`RayJason/rayjason-skills/amap-footprint-live`](https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live)

Generate 3:4 (`1200×1600`) or 9:16 vertical 3D travel memory collages, interactive HTML previews, and HD animated Live Photo MP4s locally on macOS, Windows, and Linux from Amap ("点亮城市") screenshots and a background photo. Runs with Node.js >= 22 (or Bun) and local Chrome/Edge.

## Workflow

1. **Collect inputs and options.**
   - Gather Amap (高德地图 → 足迹 → 城市) screenshot paths (`PNG`, `JPG`, `WEBP`; `HEIC` on macOS) and the optional `--bg` background photo. Both `3×3` grids and partial rows are detected automatically.
   - Default preset is **10s gentle breeze**: cards enter in sequence, the background photo slowly zooms in, and a soft centre-out wave tilts and settles every card face-up.
   - Tune options via [references/customization-presets.md](references/customization-presets.md): softer breeze `--gust-strength 0.7`, repeatable variation `--gust-seed 42`, mirrored diagonal 360° flip `--gust-mode flip`, or 4s entrance-only Live Photo `--duration 4 --gust-time 0 --badge-fade 0`.
   - Save outputs inside the user's current workspace (e.g., `./amap-footprint-out`).

2. **Generate collage, preview, and MP4.**
   ```bash
   node scripts/generate.js \
     --shots "<shot1>" "<shot2>" ... \
     --bg "<background_photo>" \
     --out "<output_dir>"
   ```
   - Omit `--bg` if no photo was provided; add `--cover-only` to confirm framing before encoding video.
   - Auto-crops cards, prioritizes gold ("首次点亮") milestone stamps into the foreground ring, and writes `footprint_cover.png`, `preview.html`, `cards_manifest.json`, and `footprint_live.mp4` (`"ok": true` when complete).

3. **Verify crops and motion visually.**
   - Check the card count in `cards_manifest.json` and inspect `footprint_cover.png` with `read_file` for clean crops, readable city names, and balanced framing.
   - When MP4 is rendered, sample key moments (check `gust.start` / `gust.end` in `cards_manifest.json` for custom durations) and inspect with `read_file`:
     ```bash
     node scripts/extract_frames.js \
       "<output_dir>/footprint_live.mp4" "<temp_verify_dir>" 0.10 2.50 4.90 5.80 6.70 7.60 9.80
     ```
   - Confirm the final hold matches the static cover smoothly.

4. **Deliver outputs.**
   - Share links to `footprint_live.mp4`, `footprint_cover.png`, and `preview.html` along with detected city count, resolution, and duration. Mention that `preview.html` can be scrubbed in any browser and `footprint_live.mp4` can be imported to a phone as a Live Photo.

## Resources & Attribution

- Docs: [README.md](README.md) · [Presets & CLI flags](references/customization-presets.md) · [Motion design](docs/motion.md)
- Scripts: [scripts/generate.js](scripts/generate.js) · [scripts/extract_frames.js](scripts/extract_frames.js)
- Repository: [`RayJason/rayjason-skills/amap-footprint-live`](https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live) (Chinese: [`amap-footprint-live-zh-cn`](https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live-zh-cn))
- Author & License: GitHub [RayJason](https://github.com/RayJason) · 小红书 [咕咕怪怪](https://xhslink.com/o/9hrzDN8gO5s) · [MIT License](LICENSE.txt) (retain author attribution and repository path on redistribution)
