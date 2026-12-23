# 自定义预设与参数调优指南

> 所属仓库路径：[`RayJason/rayjason-skills/amap-footprint-live-zh-cn`](https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live-zh-cn)

向 `scripts/generate.js`（使用 `node` v22+ 或 `bun` 运行）传入以下 CLI 参数，即可按需调整时长、画幅比例、动效风格与徽章样式。

## 常用预设配方

### 1. 小红书 10 秒微风实况图（默认推荐）
默认微风波从约 `4.96s` 启动，每张卡片靠近中心的内缘率先轻抬，全程保持正面可读并柔和回正，片尾留出清晰定格。

```bash
node scripts/generate.js \
  --shots shot1.png shot2.png ... \
  --bg photo.jpg \
  --out ./output \
  --duration 10 --fps 30 --width 1200 --height 1600 \
  --gust-mode breeze --gust-strength 1 --badge-fade 6.0 --zoom 1.075
```

### 2. 4 秒轻快 Apple Live 实况图
适合只想保留干脆的 3–4 秒入场展开、无需中段微风波动的快捷实况图导出。

```bash
node scripts/generate.js \
  --shots shot1.png shot2.png ... \
  --bg photo.jpg \
  --out ./output \
  --duration 4.0 --fps 30 --width 1200 --height 1600 \
  --gust-time 0 --badge-fade 0 --zoom 1.05
```

### 3. 6 秒安静展示版（无微风）
节奏舒缓的 6 秒依次入场，进度条徽章在片尾附近平滑淡出。

```bash
node scripts/generate.js \
  --shots shot1.png shot2.png ... \
  --bg photo.jpg \
  --out ./output \
  --duration 6.0 --fps 30 --width 1200 --height 1600 \
  --gust-time 0 --badge-fade 5.4 --zoom 1.06
```

### 4. 抖音 / Reels 9:16 竖屏全屏
手机全屏竖版比例（`1080 × 1920`）。

```bash
node scripts/generate.js \
  --shots shot1.png shot2.png ... \
  --bg photo.jpg \
  --out ./output \
  --duration 10 --fps 30 --width 1080 --height 1920
```

### 5. 仅导出静态封面与预览页（快速调版）
跳过 MP4 编码，约 2–3 秒即可输出 `footprint_cover.png` 与 `preview.html` 供确认构图。

```bash
node scripts/generate.js \
  --shots shot1.png shot2.png ... \
  --bg photo.jpg \
  --out ./output \
  --cover-only
```

### 6. 动效风格速查

| 目标效果 | 推荐参数 |
|---|---|
| 更轻柔细腻的微风 | `--gust-strength 0.7` |
| 保持整体节奏、换一组随机细节 | `--gust-seed 42` |
| 更长视频、更舒缓的波浪节奏 | `--duration 12 --gust-time 5.2 --gust-dur 3.6` |
| 每张卡片沿对角线 360° 中心对称翻牌 | `--gust-mode flip` |
| 仅入场展开、不触发后续波动 | `--gust-time 0` |

随机种子决定相邻卡片间的细微差异，同一组参数在预览页拖动与导出 MP4 中完全一致。风波始终在最后一张卡片入场完成后启动；若剩余时长偏紧，生成器会自动按比例压缩传播与回正时长以保留片尾定格，可用窗口不足 0.5 秒时自动跳过。可在 `cards_manifest.json` 的 `gust` 及每张卡片的 `gustStart`、`gustDuration` 中查看实际生效时序。

## 完整参数表

| 参数 | 默认值 | 说明 |
|---|---|---|
| `--shots <p1> [p2 ...]` | *(必填)* | 一张或多张高德地图「点亮城市」截图（支持 PNG/JPG/WEBP；macOS 或有 `ffmpeg` 时支持 HEIC）。 |
| `--bg <path>` | *(无)* | 背景主照片路径；省略时渲染带极简取景框的深色背景。 |
| `--out <dir>` | `./amap-footprint-out` | 输出目录，存放 `footprint_live.mp4`、`footprint_cover.png`、`preview.html` 与 `cards_manifest.json`。 |
| `--width <px>` | `1200` | 画布宽度（H.264 会自动对齐为偶数像素）。 |
| `--height <px>` | `1600` | 画布高度（默认小红书 3:4 竖图）。 |
| `--duration <sec>` | `10` | 视频总时长（秒）。 |
| `--fps <n>` | `30` | 输出帧率（建议 `15`–`60`）。 |
| `--zoom <scale>` | `1.075` | 背景照片持续缓慢推近的最终缩放倍率（设为 `1.0` 关闭缩放）。 |
| `--gust-mode <name>` | `breeze` | `breeze` 为默认中心向外柔和微风；`flip` 为中心对称对角线 360° 翻牌。 |
| `--gust-time <sec>` | 自动 | 第一张卡片在落定后开始响应的时刻（10s 微风默认 `4.96s`，短片按比例提前；`flip` 默认 `5.98s`；设为 `0` 关闭）。 |
| `--gust-dur <sec>` | 自动 | 单张卡片从受风到完全回正的名义时长（`breeze` 默认 `2.8s`，`flip` 默认 `1.16s`；设为 `0` 关闭）。 |
| `--gust-strength <0..2>` | `1` | 动作幅度系数（`0` 关闭落定后波动；`flip` 模式下调节漂移与抬升幅度，同时保持完整翻转）。 |
| `--gust-seed <integer>` | `2026` | 微风随机变化种子，范围 `0`–`4294967295`。 |
| `--badge-fade <sec>` | `6.0` | 底部进度条胶囊完全淡出的时间点（`0` 表示全程保留）。 |
| `--no-badge` | `false` | 完全隐藏底部进度条胶囊。 |
| `--year <text>` | `2026` | 默认徽章文案中的年份标签。 |
| `--badge-text <text>` | 自动 | 自定义底部徽章文字（覆盖默认的 `{year} FOOTPRINTS · {N} CITIES · 01→12`）。 |
| `--reverse-order` | `false` | 反转截图读取顺序（当截图按最新到最旧顺序传入时使用）。 |
| `--cover-only` | `false` | 跳过 MP4 渲染，仅输出 `footprint_cover.png`、`preview.html` 与 `cards_manifest.json`。 |
| `--html-only` | `false` | 仅生成 `preview.html` 与 `cards_manifest.json`（浏览器交互预览）。 |
| `--chrome <path>` | 自动 | 手动指定本机 Chrome / Edge / Chromium 可执行文件路径。 |
| `--bitrate <bps>` | `14000000` | H.264 视频目标码率（bps）。 |
