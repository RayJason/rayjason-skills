---
name: amap-footprint-live-zh-cn
description: "根据高德地图「点亮城市 / 旅行足迹」截图与背景照片，在本地零 Figma 跨平台（macOS / Windows / Linux）生成 3D 旅行足迹拼图、交互式 HTML 预览与高清微风/对角线翻牌动画 MP4（可直接转 Live 实况图）。当用户上传高德城市足迹截图，或要求制作旅行足迹拼图、「旅行足迹点亮挑战」、「高德足迹排版」、「高德足迹实况图 / Live 图」、「足迹 3D 翻牌视频」时触发。"
license: MIT
homepage: https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live-zh-cn
---

# 高德旅行足迹 3D 实况图生成器（中文版）

> **语言版本：** [English (`amap-footprint-live`)](https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live) | **简体中文**
> **所属仓库路径：** [`RayJason/rayjason-skills` → `amap-footprint-live-zh-cn`](https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live-zh-cn)

在 **macOS、Windows 和 Linux** 上完全本地生成小红书标准比例（3:4 `1200×1600`）或竖屏（9:16）的 3D 旅行足迹拼图与高清动画 MP4 视频——**无需 Figma、无需 Swift、无需 `npm install`、无需 Python PIL，也无需强制安装 `ffmpeg`**（直接基于 `node >= 22` 或 `bun` + 本机 Chrome/Edge/Chromium 的 WebCodecs H.264 编码 + 纯 JS MP4 封装，并内置 `ffmpeg` 自动回退）。

## 工作流程

1. **收集素材与偏好参数。**
   - 收集所有高德地图（高德地图 → 足迹 → 城市）截图路径（支持 `PNG`、`JPG`、`WEBP`；macOS 或已装 `ffmpeg` 时亦支持 `HEIC`）。完整 `3×3` 九宫格截图与不足一行的 1–2 张卡片截图均可自动识别。
   - 收集可选的背景照片路径（`--bg`）。若用户暂未提供背景图，省略 `--bg` 即可渲染带取景框占位线的深色摄影棚背景。
   - 从 [references/customization-presets.md](references/customization-presets.md) 中选择预设或自定义参数：
     - 默认使用 **10 秒微风实况图（breeze）**：保留卡片依次入场与背景照片缓慢放大；卡片全部落定后，一阵柔和微风从中心向外拂过，每张卡片绕自身中心轻抬、微移并保持正面朝上自然回正。适合「微风」「轻轻吹过」「自然翻动」效果。
     - 需要更轻柔的摆动可加 `--gust-strength 0.7`；需要不同但可复现的微风节奏可调整 `--gust-seed 42`（每次改版调整一次种子，确保 HTML 预览与导出 MP4 动作完全一致）。
     - 若用户明确要求 360° 翻转或中心对称对角线翻牌，使用 `--gust-mode flip`；若要 3–4 秒短入场 Live 图，使用 `--duration 4 --gust-time 0 --badge-fade 0`。
     - 输出目录请放在用户当前工作区内（例如 `./amap-footprint-out`），切勿写入 `.gemini/` 目录。
   - **完成标准：** 所有输入图片路径均存在，且已确定输出目录与动效参数。

2. **生成拼图、交互预览页与高清 MP4。**
   - 使用 `node`（v22+）或 `bun` 运行 `scripts/generate.js`：
     ```bash
     node scripts/generate.js \
       --shots "<截图1>" "<截图2>" ... \
       --bg "<背景图>" \
       --out "<输出目录>"
     ```
   - 若暂未提供背景图，省略 `--bg`。若用户想先确认静态构图再编码视频，可先加 `--cover-only` 快速出图。
   - 脚本会自动完成以下流程：
     1. 自动查找本机 Chrome、Edge（Windows 系统自带开箱即用）或 Chromium（`scripts/browser.js`）。
     2. 自动识别并无损裁切 `3×3` 与残缺行截图中的每一张城市卡片，过滤手机状态栏与高德顶部导航栏。
     3. 识别金色「首次点亮」与蓝色「到达」印章，将里程碑城市优先安排在前景视觉焦点层，并尽量避免顶部相邻出现重复风光图。
     4. 构建自适应三层环形剧场 3D 构图（`scripts/layout.js` + `scripts/gust.js`）与单文件可交互预览页（`scripts/html_builder.js` → `preview.html`）。
     5. 抓取无损封面 `footprint_cover.png`，并通过浏览器 WebCodecs H.264 + `scripts/mp4_muxer.js`（或 `ffmpeg` 自动回退）逐帧确定性渲染 `footprint_live.mp4`。
   - **完成标准：** 命令行输出 `"ok": true`，且 `<输出目录>` 中生成 `footprint_cover.png`、`preview.html`、`cards_manifest.json` 与（非 `--cover-only` 时）`footprint_live.mp4`。

3. **视觉核验裁切精度与关键帧动效。**
   - 读取 `cards_manifest.json`，核对识别到的城市卡片总数是否与用户截图一致。
   - 使用 `read_file` 目检 `footprint_cover.png`，确认每张卡片裁切干脆、底部一排城市名清晰可读、背景人物/主体留白均衡、底部徽章数量准确。
   - 生成 MP4 后，使用跨平台抽帧工具 `scripts/extract_frames.js` 抽取开场、入场中段、微风/翻牌窗口及结尾定格画面并用 `read_file` 核验：
     ```bash
     node scripts/extract_frames.js \
       "<输出目录>/footprint_live.mp4" "<临时核验目录>" 0.10 2.50 4.90 5.80 6.70 7.60 9.80
     ```
   - 自定义时长时，请查看 `cards_manifest.json` 中的 `gust.start` 和 `gust.end` 获取实际波动时间窗。`breeze` 模式下内圈先轻抬、邻近卡片略有错峰、外角最后落定，同时城市画面始终正面可读且不遮挡中心主体；`flip` 模式下确认左右镜像对角线翻转并完整归位。
   - **完成标准：** 结尾卡片姿态与静态封面一致，无突兀跳变或多余的整体齐步晃动。

4. **清晰交付成品。**
   - 提供 `footprint_live.mp4`、`footprint_cover.png` 与 `preview.html` 的可点击文件链接。
   - 提醒用户：可直接用浏览器打开 `preview.html` 拖动进度条交互预览，或将 `footprint_live.mp4` 传至 iPhone 转为 Live 实况图（建议选择微风落定后的静止帧作为实况封面）。
   - **完成标准：** 向用户汇报全部成品路径及关键指标（识别城市数、分辨率、时长）。

## 内置资源

- [scripts/generate.js](scripts/generate.js) — 零依赖跨平台主入口 CLI（自动切卡、3D 渲染、WebCodecs H.264 编码流水线）。
- [scripts/browser.js](scripts/browser.js) — 跨平台 Chrome/Edge/Chromium 查找器（macOS / Windows / Linux）与原生 WebSocket CDP 客户端。
- [scripts/layout.js](scripts/layout.js) — 自适应三层环形剧场 3D 构图与时序引擎（支持 6 到 80+ 座城市）。
- [scripts/gust.js](scripts/gust.js) — HTML 预览与 MP4 导出共享的确定性微风/翻牌物理采样器。
- [scripts/html_builder.js](scripts/html_builder.js) — 单文件 HTML5 + CSS 3D 交互预览与逐帧渲染页生成器。
- [scripts/mp4_muxer.js](scripts/mp4_muxer.js) — 纯 JS 零依赖 ISO BMFF H.264 fast-start MP4 封装器。
- [scripts/extract_frames.js](scripts/extract_frames.js) — 基于本机 Chrome/Edge 的跨平台 MP4 关键帧抽取工具。
- [references/customization-presets.md](references/customization-presets.md) — 常用场景预设配方与完整命令行参数说明。
- [docs/motion.md](docs/motion.md) — 卡片动效设计与微风物理模型说明。
- [LICENSE.txt](LICENSE.txt) — MIT 开源协议（使用与分发须保留原作者署名）。

## 所属仓库、作者与开源协议

- **所属仓库路径：** [`RayJason/rayjason-skills/amap-footprint-live-zh-cn`](https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live-zh-cn)（仓库主页：[github.com/RayJason/rayjason-skills](https://github.com/RayJason/rayjason-skills)）
- **英文版路径：** [`RayJason/rayjason-skills/amap-footprint-live`](https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live)
- **安装命令：** `npx skills add RayJason/rayjason-skills --skill amap-footprint-live-zh-cn --global`
- **原作者：** GitHub [RayJason](https://github.com/RayJason) · 小红书 **咕咕怪怪**
- **开源协议：** [MIT License](LICENSE.txt) — 欢迎自由使用、修改与二次分发，但在任何复制、修改或公开分享中须保留原作者署名、所属仓库路径及本协议声明。
