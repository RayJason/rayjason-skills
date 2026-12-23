# RayJason Skills

**English** | [简体中文](README.zh-CN.md)

An open-source collection of Agent Skills for production-grade software delivery.

## Skills

| Skill | Display name | Purpose | Status |
| --- | --- | --- | --- |
| [`harness-agents-md`](harness-agents-md/) | Harness AGENTS.md | Faithfully create, review, reorganize, or optimize global and project agent instructions | Available |
| [`harness-agents-md-zh-cn`](harness-agents-md-zh-cn/) | 驾驭 AGENTS.md（中文版） | Chinese-language package with the same concise fidelity and fallback contract | Available |
| [`amap-footprint-live`](amap-footprint-live/) | Amap City Travel Memory Generator | Generate 3D travel memory collages, interactive previews, and Live Photo MP4s from Amap screenshots | Available |
| [`amap-footprint-live-zh-cn`](amap-footprint-live-zh-cn/) | 高德城市旅行记忆图生成器（中文版） | Chinese-language standalone package for generating 3D travel memory collages and Live Photo MP4s | Available |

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

## Amap City Travel Memory Generator

`amap-footprint-live` (English) and `amap-footprint-live-zh-cn` (Chinese) turn
Amap ("点亮城市") screenshots and a background photo into 3:4 (`1200×1600`) or
9:16 3D travel memory collages, interactive HTML previews, and HD animated Live
Photo MP4s locally on macOS, Windows, and Linux.

| Live Preview | HD Result |
| :---: | :---: |
| <img src="docs/assets/amap-footprint-live/preview.gif" alt="Amap City Travel Memory Live Preview" width="280" /> | <img src="docs/assets/amap-footprint-live/cover.jpg" alt="Amap City Travel Memory Cover" width="280" /> |

- Auto-crops city cards, elevates gold milestone stamps around your photo, and
  animates them with a gentle centre-out breeze (or optional diagonal 360° flip).
- See [`amap-footprint-live/README.md`](amap-footprint-live/README.md) or
  [`amap-footprint-live-zh-cn/README.md`](amap-footprint-live-zh-cn/README.md)
  for full usage and presets. Author: [RayJason](https://github.com/RayJason) (小红书 [咕咕怪怪](https://xhslink.com/o/9hrzDN8gO5s)).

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

Install Amap City Travel Memory Generator (English or Chinese):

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
