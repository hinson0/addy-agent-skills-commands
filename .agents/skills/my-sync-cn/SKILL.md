---
name: my-sync-cn
description: 同步更新本仓库 skills/ 下对应英文 SKILL.md 的中文伴随文档 cn.md。
disable-model-invocation: true
---

# 同步中文伴随文档（`cn.md`）

## 适用范围

- 默认范围：本仓库全部 `skills/addy-*/SKILL.md`。
- 用户指定具体技能名（如 `addy-build`、`code-review-and-quality` 或 `all`）时，按指定范围处理。

## 步骤

1. 列出目标技能目录，对照每个 `SKILL.md` 与同目录 `cn.md`（参考最近 `chore(sync)` 提交的 diff，优先识别有变动或缺失 `cn.md` 的技能）。
2. 逐个读取目标 `SKILL.md`，将内容翻译或增量更新到同目录 `cn.md`：
   - 开头保留 `> 对应英文原版：[SKILL.md](SKILL.md)` 说明。
   - 用简洁流畅的简体中文，完整覆盖原版模式、步骤、规则和子命令，不遗漏关键约束。
   - 代码标识符、文件路径、斜杠命令（如 `/addy-build`）、skill 名与子代理名（如 `code-reviewer`）保留原文，不意译。
3. **严禁修改任何英文 `SKILL.md`、`agents/` 或 `references/`**。
4. 完成后汇报已更新的 `cn.md` 列表与变更摘要，并询问是否提交推送。
