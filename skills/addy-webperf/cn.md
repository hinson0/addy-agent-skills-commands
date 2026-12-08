# `/addy-webperf` 中文说明

> 对应英文原版：[SKILL.md](SKILL.md)（底层调用 `web-performance-auditor` 子代理）

仅面向 Web 应用的性能与 Core Web Vitals 专项审计（不适用于纯工具库、CLI 或无浏览器界面的纯后端代码）。

## 两种模式

- **Deep 模式**（满足任一条件即启用）：有 Lighthouse JSON、PageSpeed Insights JSON、CrUX API 响应（仅从 `$CRUX_API_KEY` / `$GOOGLE_API_KEY` 读，严禁硬编码）、DevTools 性能 trace、或可访问 URL + `chrome-devtools` MCP 实测。
- **Quick 模式**（无上述数据时默认）：静态扫描源码性能反模式，每条发现标明 `potential impact`。

## 执行与输出

通过 `invoke_subagent` 派出 `web-performance-auditor` 子代理，传入待审文件/diff、报告或 trace 路径、目标 URL 及预期模式；直接返回评分卡（仅填有来源的实测值，未测字段标 `not measured`，严禁编造指标）、分级问题列表、亮点与优化建议。
