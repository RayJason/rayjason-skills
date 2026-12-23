# Customization Presets & Tuning Guide

> Repository Path: [`RayJason/rayjason-skills/amap-footprint-live`](https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live)

Pass these CLI flags to `scripts/generate.js` (run with `node` v22+ or `bun`) to tailor duration, aspect ratio, motion style, and badge appearance.

## Preset Recipes

### 1. RedNotes 10s Live with a gentle breeze (default)
The default wave begins around 4.96 s. Each inner edge lifts slightly as the air passes. The cards stay face-up, ease back and hold still before the cut.

```bash
node scripts/generate.js \
  --shots shot1.png shot2.png ... \
  --bg photo.jpg \
  --out ./output \
  --duration 10 --fps 30 --width 1200 --height 1600 \
  --gust-mode breeze --gust-strength 1 --badge-fade 6.0 --zoom 1.075
```

### 2. Snappy 4s Apple Live Photo
Best when exporting a short 3–4s burst strictly for quick Live Photo playback without a mid-video gust wave.

```bash
node scripts/generate.js \
  --shots shot1.png shot2.png ... \
  --bg photo.jpg \
  --out ./output \
  --duration 4.0 --fps 30 --width 1200 --height 1600 \
  --gust-time 0 --badge-fade 0 --zoom 1.05
```

### 3. Calm 6s Showcase (No Wind Gust)
Balanced 6s paced reveal with progress bar fading out cleanly near the end.

```bash
node scripts/generate.js \
  --shots shot1.png shot2.png ... \
  --bg photo.jpg \
  --out ./output \
  --duration 6.0 --fps 30 --width 1200 --height 1600 \
  --gust-time 0 --badge-fade 5.4 --zoom 1.06
```

### 4. Douyin / Reels Vertical 9:16
Full-screen vertical phone ratio (`1080 × 1920`).

```bash
node scripts/generate.js \
  --shots shot1.png shot2.png ... \
  --bg photo.jpg \
  --out ./output \
  --duration 10 --fps 30 --width 1080 --height 1920
```

### 5. Static Cover Preview Only (Fast Iteration)
Generates `footprint_cover.png` and `preview.html` in ~2–3 seconds without encoding MP4.

```bash
node scripts/generate.js \
  --shots shot1.png shot2.png ... \
  --bg photo.jpg \
  --out ./output \
  --cover-only
```

### 6. Choose the motion

| Goal | Flags |
|---|---|
| A quieter breeze | `--gust-strength 0.7` |
| A second take with the same overall rhythm | `--gust-seed 42` |
| A slower wave over a longer clip | `--duration 12 --gust-time 5.2 --gust-dur 3.6` |
| A full 360° turn around each card’s diagonal | `--gust-mode flip` |
| Entrance only | `--gust-time 0` |

The seed controls differences between cards. Replaying or scrubbing the same output preserves the motion. The wave starts after the last entrance. The generator compresses the propagation and recovery together to leave a short final hold. If under half a second is available, it skips the wave. Check `gust` and each card’s `gustStart` and `gustDuration` in `cards_manifest.json` for the effective timing.

## Full Flag Reference

| Flag | Default | Description |
|---|---|---|
| `--shots <p1> [p2 ...]` | *(required)* | One or more Amap "点亮城市" screenshots (PNG/JPG/WEBP/HEIC). Order can be chronological or reverse-chronological. |
| `--bg <path>` | *(none)* | Background hero photo. If omitted, renders a dark studio gradient with subtle viewfinder brackets. |
| `--out <dir>` | `./amap-footprint-out` | Output directory for `footprint_live.mp4`, `footprint_cover.png`, `preview.html`, and `cards_manifest.json`. |
| `--width <px>` | `1200` | Canvas width (even integer recommended for H.264). |
| `--height <px>` | `1600` | Canvas height (3:4 RedNotes default). |
| `--duration <sec>` | `10` | Total video duration in seconds. |
| `--fps <n>` | `30` | Output frame rate (`15`–`60`). |
| `--zoom <scale>` | `1.075` | End scale of the continuous slow background push-in (`1.0` disables zoom). |
| `--gust-mode <name>` | `breeze` | `breeze` for gentle radial tilt, `flip` for mirrored diagonal turns. |
| `--gust-time <sec>` | auto | First card motion after landing. Defaults to 4.96 s in a 10 s breeze, proportionally earlier on shorter clips, or 5.98 s in flip mode. Zero disables the wave. |
| `--gust-dur <sec>` | auto | Nominal per-card response including recovery. Defaults to 2.8 s for breeze and 1.16 s for flip. Zero disables the wave. |
| `--gust-strength <0..2>` | `1` | Scales tilt and drift. Zero disables motion after landing. In flip mode this scales drift and lift while preserving a full turn. |
| `--gust-seed <integer>` | `2026` | Breeze variation from 0 through 4294967295. |
| `--badge-fade <sec>` | `6.0` | Time when the bottom editorial progress pill finishes fading out (`0` keeps it visible). |
| `--no-badge` | `false` | Completely hides the bottom editorial progress pill. |
| `--year <text>` | `2026` | Year label shown in the default badge text. |
| `--badge-text <text>` | auto | Custom badge caption (overrides `{year} FOOTPRINTS · {N} CITIES · 01→12`). |
| `--reverse-order` | `false` | Reverse detected screenshot reading order (use if screenshots were uploaded newest-first instead of oldest-first). |
| `--cover-only` | `false` | Skip MP4 rendering and only output `footprint_cover.png`, `preview.html`, and `cards_manifest.json`. |
| `--html-only` | `false` | Only output `preview.html` and `cards_manifest.json` (browser preview). |
| `--chrome <path>` | auto | Explicit Chrome/Edge/Chromium binary path if not in default macOS/Windows/Linux locations. |
| `--bitrate <bps>` | `14000000` | H.264 target video bitrate in bits/sec. |
