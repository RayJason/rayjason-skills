# 高德城市旅行记忆图生成器

[English](../amap-footprint-live/README.md) | **简体中文**

> Skill ID：`amap-footprint-live-zh-cn` · 所属仓库路径：[`RayJason/rayjason-skills/amap-footprint-live-zh-cn`](https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live-zh-cn)

把高德地图「点亮城市」截图与一张背景照片，在本地一键生成 3D 城市旅行记忆拼图、交互预览页与高清实况动画 MP4（支持 macOS / Windows / Linux）。

## 效果预览

| 实况动效预览（Live 动图） | 高清静态效果图 |
| :---: | :---: |
| <img src="../docs/assets/amap-footprint-live/preview.gif" alt="高德城市旅行记忆图 Live 动效预览" width="360" /> | <img src="../docs/assets/amap-footprint-live/cover.jpg" alt="高德城市旅行记忆图高清静态效果图" width="360" /> |

## 核心特点

- **自动切卡与分层排布**：自动识别九宫格与残缺行截图，识别金色「首次点亮」印章优先突出展示，围绕中心主体构成三层立体记忆墙。
- **自然实况动效**：默认 10 秒柔风实况版（卡片依次入场 + 背景缓慢推进 + 由内向外微风轻拂回正），亦支持中心对称 360° 翻牌（`--gust-mode flip`）与 4 秒短实况图。
- **全平台本地运行**：支持 macOS、Windows 与 Linux，仅需 Node.js >= 22（或 Bun）与本机 Chrome / Edge，输出 `footprint_live.mp4`、`footprint_cover.png` 与 `preview.html`。

## 安装

```bash
npx skills add RayJason/rayjason-skills --skill amap-footprint-live-zh-cn --global
```

## 快速使用

```bash
node scripts/generate.js \
  --shots 截图1.png 截图2.png ... \
  --bg 背景图.jpg \
  --out ./amap-footprint-out
```

运行后在输出目录生成高清视频 `footprint_live.mp4`（可直接导入手机转为 Live 实况图）、静态封面 `footprint_cover.png` 与可拖动预览页 `preview.html`。

## 相关文档

- [SKILL.md](SKILL.md) — Agent 调用说明
- [references/customization-presets.md](references/customization-presets.md) — 常用预设与完整参数表
- [docs/motion.md](docs/motion.md) — 卡片动效与微风物理说明

## 作者与开源协议

- **原作者**：GitHub [RayJason](https://github.com/RayJason) · 小红书 [咕咕怪怪](https://xhslink.com/o/9hrzDN8gO5s)
- **开源协议**：[MIT License](LICENSE.txt)（使用、修改或二次分发请保留原作者署名及所属仓库路径）
