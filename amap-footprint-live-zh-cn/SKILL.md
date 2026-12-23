---
name: amap-footprint-live-zh-cn
description: "高德城市旅行记忆图生成器：基于高德地图「点亮城市」截图与背景照片，本地生成 3D 旅行记忆拼图、交互预览页与高清实况动画视频（MP4）。适用于制作高德城市旅行记忆图、旅行足迹拼图、实况图 / Live 图或 3D 卡片动效视频。"
license: MIT
homepage: https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live-zh-cn
---

# 高德城市旅行记忆图生成器

> [English (`amap-footprint-live`)](https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live) | **简体中文**
> 所属仓库路径：[`RayJason/rayjason-skills/amap-footprint-live-zh-cn`](https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live-zh-cn)

基于高德地图「点亮城市」截图与背景照片，在 macOS、Windows 与 Linux 上本地生成 3:4（`1200×1600`）或 9:16 竖屏 3D 旅行记忆拼图、交互预览页与高清实况 MP4。运行需本机已安装 Node.js >= 22（或 Bun）与 Chrome / Edge。

## 工作流程

1. **确认素材与参数**
   - 收集高德地图（足迹 → 城市）截图路径（支持 `PNG` / `JPG` / `WEBP`，macOS 亦支持 `HEIC`）与可选背景照片 `--bg`；自动识别九宫格与残缺行。
   - 默认生成 **10 秒微风实况版**：卡片依次入场、背景缓慢放大，落定后由内向外拂过一阵柔和微风并自然回正。
   - 按需参考 [references/customization-presets.md](references/customization-presets.md) 调整参数：更轻柔用 `--gust-strength 0.7`；更换随机细节用 `--gust-seed 42`；中心对称 360° 翻牌用 `--gust-mode flip`；3–4 秒短实况图用 `--duration 4 --gust-time 0 --badge-fade 0`。
   - 输出目录放在当前工作区内（如 `./amap-footprint-out`）。

2. **生成拼图、预览页与高清 MP4**
   ```bash
   node scripts/generate.js \
     --shots "<截图1>" "<截图2>" ... \
     --bg "<背景图>" \
     --out "<输出目录>"
   ```
   - 暂未提供背景图时省略 `--bg`；只想先看静态构图可加 `--cover-only`。
   - 脚本自动切卡、按金/蓝印章分层排布，输出 `footprint_cover.png`、`preview.html`、`cards_manifest.json` 与 `footprint_live.mp4`，完成后打印 `"ok": true`。

3. **抽帧与视觉核验**
   - 检查 `cards_manifest.json` 中的卡片总数是否与截图一致，并用 `read_file` 目检 `footprint_cover.png`（裁切完整、底排城市名清晰、主体留白均衡）。
   - 生成 MP4 后抽检入场、微风窗口（自定义时长时查看 `cards_manifest.json` 中的 `gust.start` / `gust.end`）与片尾定格：
     ```bash
     node scripts/extract_frames.js \
       "<输出目录>/footprint_live.mp4" "<临时核验目录>" 0.10 2.50 4.90 5.80 6.70 7.60 9.80
     ```
   - 确认片尾姿态与静态封面一致、无跳变。

4. **交付结果**
   - 提供 `footprint_live.mp4`、`footprint_cover.png` 与 `preview.html` 链接，并汇报识别城市数、分辨率与时长；提示用户可直接浏览 `preview.html` 或将 MP4 导入手机转为 Live 实况图。

## 资源与归属

- 说明文档：[README.md](README.md) · [参数预设](references/customization-presets.md) · [动效说明](docs/motion.md)
- 核心脚本：[scripts/generate.js](scripts/generate.js) · [scripts/extract_frames.js](scripts/extract_frames.js)
- 所属仓库：[`RayJason/rayjason-skills/amap-footprint-live-zh-cn`](https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live-zh-cn)（英文版：[`amap-footprint-live`](https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live)）
- 作者与协议：GitHub [RayJason](https://github.com/RayJason) · 小红书 [咕咕怪怪](https://xhslink.com/o/9hrzDN8gO5s) · [MIT License](LICENSE.txt)（转载或二次分发请保留原作者署名与本仓库路径）
