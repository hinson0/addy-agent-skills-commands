# `/addy-a11y` 中文说明

> 对应英文原版：[SKILL.md](SKILL.md)（底层调用 `accessibility-engineering` 技能 + `accessibility-auditor` 子代理）

专项无障碍审计，检查键盘导航、屏幕阅读器支持、颜色对比度、表单标签与 WCAG 2.2 AA 合规性。

## 两种模式

- **Deep 模式**（满足任一条件即启用）：有 axe-core / pa11y JSON 报告、有可访问 URL、或已接通 Chrome DevTools MCP 实测 DOM/对比度。
- **Quick 模式**（无上述数据时默认）：静态扫描源码里的结构性反模式（缺标签、`div` 当按钮、缺 `alt`、标题层级跳跃等）。

## 执行与输出

通过 `invoke_subagent` 派出 `accessibility-auditor` 子代理，传入待审文件/diff、报告路径、目标 URL 及预期模式；直接返回其 WCAG 评分卡、按严重级别排序的问题列表、亮点与带代码示例的修复方案。
