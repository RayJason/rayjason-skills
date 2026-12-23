# Amap City Travel Memory Generator

**English** | [简体中文](../amap-footprint-live-zh-cn/README.md)

> Skill ID: `amap-footprint-live` · Repository Path: [`RayJason/rayjason-skills/amap-footprint-live`](https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live)

Turn Amap ("点亮城市") screenshots and a hero photo into a 3D travel memory collage, interactive HTML preview, and HD animated Live Photo MP4 — locally on macOS, Windows, and Linux.

## Preview

| Animated Live Preview | HD Static Result |
| :---: | :---: |
| <img src="../docs/assets/amap-footprint-live/preview.gif" alt="Amap City Travel Memory Live Preview" width="360" /> | <img src="../docs/assets/amap-footprint-live/cover.jpg" alt="Amap City Travel Memory Cover" width="360" /> |

## Highlights

- **Auto card cropping & hierarchy:** detects full `3×3` grids and partial rows, elevating gold ("首次点亮") milestone cards to the foreground ring around your photo.
- **Natural motion:** 10s default timeline with sequential entrance, slow background push-in, and a gentle centre-out breeze wave (`--gust-mode breeze`), plus optional mirrored diagonal 360° flips (`--gust-mode flip`) and 4s short Live Photos.
- **Cross-platform:** runs locally on macOS, Windows, and Linux with Node.js >= 22 (or Bun) and Chrome / Edge.

## Install

```bash
npx skills add RayJason/rayjason-skills --skill amap-footprint-live --global
```

## Quick Start

```bash
node scripts/generate.js \
  --shots shot1.png shot2.png ... \
  --bg photo.jpg \
  --out ./amap-footprint-out
```

Outputs `footprint_live.mp4`, `footprint_cover.png`, `preview.html`, and `cards_manifest.json`.

## Docs

- [SKILL.md](SKILL.md) — Agent workflow instructions
- [references/customization-presets.md](references/customization-presets.md) — Presets & full CLI flags
- [docs/motion.md](docs/motion.md) — Breeze & flip motion details

## Author & License

- **Author:** GitHub [RayJason](https://github.com/RayJason) · 小红书 [咕咕怪怪](https://xhslink.com/o/9hrzDN8gO5s)
- **License:** [MIT License](LICENSE.txt)
