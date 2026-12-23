# RayJason Skills

[English](README.md) | **简体中文**

面向工程化软件交付的开源 Agent Skills 集合。

## Skills

| Skill | 展示名 | 用途 | 状态 |
| --- | --- | --- | --- |
| [`harness-agents-md`](harness-agents-md/) | Harness AGENTS.md（英文版） | 英文指令、fallback 与行为契约 | 可用 |
| [`harness-agents-md-zh-cn`](harness-agents-md-zh-cn/) | 驾驭 AGENTS.md（中文版） | 中文指令、fallback 与行为契约 | 可用 |
| [`amap-footprint-live`](amap-footprint-live/) | Amap Footprint Live（英文版） | 跨平台零依赖高德旅行足迹 3D 拼图、HTML 预览与 Live 图 MP4 生成器 | 可用 |
| [`amap-footprint-live-zh-cn`](amap-footprint-live-zh-cn/) | 高德旅行足迹 3D 实况图（中文版） | 独立中文版高德旅行足迹 3D 拼图与微风/翻牌 Live 图 MP4 生成器 | 可用 |

新增 Skill 时，在表格中增加一行，并在仓库根目录放置同名 Skill 目录。

## 驾驭 AGENTS.md

`harness-agents-md` 是英文版；`harness-agents-md-zh-cn` 是独立的中文版。
两者都是用于维护个人全局与项目级 Agent 指令的小型工程辅助 Skill，并遵循
相同原则：

- 仅在用户明确要求创建、审查、重组或优化 `AGENTS.md` / Agent 指令时触发；
- 全局指令存在时忠实沿用；
- 全局指令缺失时使用简洁的内置工程 fallback；
- 只做用户要求、所选基准和已验证仓库事实支持的最小改动。

普通 Git、rebase、merge、release、实现和编码请求不会触发此 Skill。

包内刻意不再提供 release 流程、worktree 工具、进度追踪、Schedule 工作流或
宿主专用 reference 库；能力足够的模型不需要 Skill 重复约束这些内容。

## 高德旅行足迹 3D 实况图

`amap-footprint-live` 是英文版，`amap-footprint-live-zh-cn` 是独立可安装的中文版。
两者均可直接基于高德地图「点亮城市 / 旅行足迹」截图与背景照片，在本地生成小红书 3:4
（`1200×1600`）或 9:16 竖屏 3D 旅行足迹拼图、交互式 HTML 预览页与高清 H.264 MP4 视频：

- **全平台零依赖：** 支持 macOS、Windows 与 Linux，仅需 Node.js >= 22（或 Bun）与本机
  Chrome / Microsoft Edge / Chromium，无需 Figma、无需 Swift、无需 `npm install`、无需强制安装
  `ffmpeg`（内置浏览器 WebCodecs H.264 编码 + 纯 JS fast-start MP4 封装，并支持 `ffmpeg` 自动回退）；
- **动效编排：** 默认支持卡片落定后由内向外的柔和微风波（`--gust-mode breeze`），亦支持中心对称
  对角线 360° 翻牌（`--gust-mode flip`）、背景缓慢放大与可复现随机种子；预设与物理细节见
  [`amap-footprint-live-zh-cn/references/customization-presets.md`](amap-footprint-live-zh-cn/references/customization-presets.md)
  与 [`amap-footprint-live-zh-cn/docs/motion.md`](amap-footprint-live-zh-cn/docs/motion.md)；
- **原作者：** [RayJason](https://github.com/RayJason)（小红书 **咕咕怪怪**）。

## Install

使用开源 Agent Skills CLI 为 Codex 全局安装中文版：

```bash
npx skills add RayJason/rayjason-skills --skill harness-agents-md-zh-cn --global
```

- 可用 `bunx skills` 替代 `npx skills`。
- 去掉 `--global` 可安装到当前项目。

英文版使用原标识符单独安装：

```bash
npx skills add RayJason/rayjason-skills --skill harness-agents-md --global
```

安装「高德旅行足迹 3D 实况图」中文版或英文版：

```bash
npx skills add RayJason/rayjason-skills --skill amap-footprint-live-zh-cn --global
npx skills add RayJason/rayjason-skills --skill amap-footprint-live --global
```

## Develop

通过 SSH 克隆仓库：

```bash
git clone git@github.com:RayJason/rayjason-skills.git
```

## Validate

```bash
python3 /path/to/skill-creator/scripts/quick_validate.py harness-agents-md
python3 /path/to/skill-creator/scripts/quick_validate.py harness-agents-md-zh-cn
python3 /path/to/skill-creator/scripts/quick_validate.py amap-footprint-live
python3 /path/to/skill-creator/scripts/quick_validate.py amap-footprint-live-zh-cn
python3 harness-agents-md/scripts/test_skill_contract.py
python3 harness-agents-md-zh-cn/scripts/test_skill_contract.py
node --test amap-footprint-live/tests/*.test.js
node --test amap-footprint-live-zh-cn/tests/*.test.js
```

契约测试会验证精简后的包结构、窄触发元数据、已有全局指令忠实性、缺失
全局指令时的 fallback，以及 trigger/no-trigger 行为场景。跨宿主模型评估参见
[`evals/README.md`](harness-agents-md/evals/README.md)。

## License

MIT
