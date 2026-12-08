---
name: my-sync-cn
description: 同步更新本仓库 skills/ 下英文 SKILL.md 对应的中文导读 cn.md 及根目录 README.cn.md。
disable-model-invocation: true
---

# 同步中文导读（`cn.md` 与 `README.cn.md`）

## 适用范围

- 默认范围：本仓库全部 `skills/*/SKILL.md`（10 个 `addy-*` 命令 + 26 个核心技能）以及根目录 `README.cn.md`。
- 用户指定具体技能名（如 `addy-build`、`code-review-and-quality`）时，仅更新指定技能与 `README.cn.md` 对应行。

## 步骤

1. 列出目标技能目录，结合最近 `chore(sync)` 提交的 diff，优先找出上游英文 `SKILL.md` 有改动或缺失 `cn.md` 的技能。
2. 逐个读取目标 `SKILL.md`，更新同目录 `cn.md`：
   - **`skills/addy-*/cn.md`**：简明完整翻译原版模式、步骤、规则与子命令；开头保留 `> 对应英文原版：[SKILL.md](SKILL.md)`。
   - **其他核心技能 `skills/<name>/cn.md`**：写为 **50～100 行的精炼中文导读**（提炼定位、适用场景、核心流程、关键原则与红线，略去冗长英文样板代码）；开头固定写明：
     `> 精炼中文导读（提炼要点，非逐字翻译）；完整英文原版见：[SKILL.md](SKILL.md)`
   - 代码标识符、文件路径、斜杠命令（`/addy-*`）、skill 名与 subagent 名均保留英文原文，不意译。
3. 若技能列表、摘要或 `agents/*.md` 有增删改，同步更新根目录 `README.cn.md`（不往 `agents/` 目录新增任何 `.md` 文件）。
4. **严禁修改任何英文 `SKILL.md`、`agents/*.md` 或 `references/`**。
5. 完成后汇报已更新的文件清单与摘要，并询问是否提交推送。
