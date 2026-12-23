# RayJason Skills

**English** | [简体中文](README.zh-CN.md)

An open-source collection of Agent Skills for production-grade software delivery.

## Skills

| Skill | Display name | Purpose | Status |
| --- | --- | --- | --- |
| [`harness-agents-md`](harness-agents-md/) | Harness AGENTS.md | Faithfully create, review, reorganize, or optimize global and project agent instructions | Available |
| [`harness-agents-md-zh-cn`](harness-agents-md-zh-cn/) | 驾驭 AGENTS.md（中文版） | Chinese-language package with the same concise fidelity and fallback contract | Available |
| [`amap-footprint-live`](amap-footprint-live/) | Amap Footprint Live | Cross-platform zero-dependency 3D travel footprint collage, HTML preview, and animated Live Photo MP4 generator from Amap screenshots | Available |
| [`amap-footprint-live-zh-cn`](amap-footprint-live-zh-cn/) | 高德旅行足迹 3D 实况图（中文版） | Chinese-language standalone package for Amap travel footprint 3D collages and Live Photo MP4s | Available |

When adding a skill, add a row to this table and place a directory with the same
name at the repository root.

## Harness AGENTS.md

`harness-agents-md` is a small engineering aid for personal, global, and
project agent instructions. It:

- activates only for an explicit request to create, review, reorganize, or
  optimize `AGENTS.md` or agent instructions;
- follows the active global source faithfully when it exists;
- uses a concise packaged fallback when it does not; and
- makes the smallest change supported by the request, selected baseline, and
  verified repository facts.

Ordinary Git, rebase, merge, release, implementation, and coding requests do
not trigger this skill.

The package deliberately contains no release playbook, worktree utility,
tracking system, schedule workflow, or host-specific reference library. Capable
models do not need those policies duplicated in this skill.

## Amap Footprint Live

`amap-footprint-live` (English) and `amap-footprint-live-zh-cn` (Chinese) generate
RedNotes-ready 3:4 (`1200×1600`) or 9:16 vertical 3D travel footprint collages,
interactive HTML previews, and HD H.264 MP4 videos directly from Amap (高德地图)
"点亮城市 / 旅行足迹" screenshots and a background photo.

- **Cross-platform & zero-dependency:** runs locally on macOS, Windows, and Linux
  using Node.js >= 22 (or Bun) plus local Chrome, Microsoft Edge, or Chromium —
  no Figma, no Swift, no `npm install`, and no required `ffmpeg` (uses in-browser
  WebCodecs H.264 + a pure-JS fast-start MP4 muxer, with automatic `ffmpeg` fallback).
- **Motion choreography:** includes the default centre-out gentle breeze wave
  (`--gust-mode breeze`), optional mirrored diagonal 360° flip (`--gust-mode flip`),
  slow background push-in, and reproducible seeded variation. See
  [`amap-footprint-live/references/customization-presets.md`](amap-footprint-live/references/customization-presets.md)
  and [`amap-footprint-live/docs/motion.md`](amap-footprint-live/docs/motion.md).
- **Author:** [RayJason](https://github.com/RayJason) (小红书 **咕咕怪怪**).

## Install

Install globally for Codex with the open-source Agent Skills CLI:

```bash
npx skills add RayJason/rayjason-skills --skill harness-agents-md --global
```

- You can use `bunx skills` instead of `npx skills`.
- Remove `--global` to install into the current project.

Update an installed skill:

```bash
npx skills update harness-agents-md --global --yes
```

Install the separate Chinese-language package:

```bash
npx skills add RayJason/rayjason-skills --skill harness-agents-md-zh-cn --global
```

Its instructions, packaged fallback, evaluations, and contract output are in
Chinese. It keeps the same narrow activation and does not replace or modify the
English package.

Install Amap Footprint Live (English or Chinese):

```bash
npx skills add RayJason/rayjason-skills --skill amap-footprint-live --global
npx skills add RayJason/rayjason-skills --skill amap-footprint-live-zh-cn --global
```

## Develop

Clone the repository over SSH:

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

The contract tests validate the deliberately small package, narrow activation,
present-global fidelity, missing-global fallback, and trigger/no-trigger
scenarios. See
[`evals/README.md`](harness-agents-md/evals/README.md) for cross-host model
evaluations.

## License

MIT
