# accessibility-engineering 中文导读

> 精炼中文导读（提炼要点，非逐字翻译）；完整英文原版见：[SKILL.md](SKILL.md)

## 一句话定位

面向已有 UI 界面的 WCAG 2.2 AA 无障碍审计、分级研判与修复流程，结合自动化扫描与人工核验确保达标后上线。

## 何时使用 / 何时不用

- **何时使用**：
  - 用户可见改动发布前执行无障碍审计或合规核查。
  - 收到屏幕阅读器无法朗读、键盘导航异常等 a11y 缺陷报告。
  - 分诊 `@axe-core/cli` 或 `pa11y` 扫描结果并修复已验证的违规项。
- **何时不用**：
  - 从零构建新 UI 组件（改用 `frontend-ui-engineering`）。
  - 纯后端改动、CLI 工具或无 UI 输出的库代码。

## 核心流程与步骤

1. **路由新建 UI 工作**：新组件构建、交互模式与焦点管理交由 `frontend-ui-engineering`；待界面成型后再回到本流程审计与修复。
2. **运行自动化审计**：
   - 按序执行固定版本工具：`npx --yes @axe-core/cli@4.13.0 <url> --exit`（可用 `--dir ./a11y-reports --save axe.json` 保存报告）与 `npx --yes pa11y@9.1.1 <url>`。
   - 合并扫描运行 `bash "<absolute-skill-directory>/scripts/audit-a11y.sh" url <url> --json`；任一工具未产出有效报告即直接失败，绝不报伪绿。
   - 在浏览器中逐项确认非误报，并按严重度处理：
     - **Critical**：完全阻断屏幕阅读器访问（如信息图缺 `alt`、空按钮）。
     - **Serious**：内容极难或无法访问（如低对比度、表单缺标签）。
     - **Moderate**：造成困惑或额外成本（如标题跳级、冗余 ARIA）。
     - **Minor**：轻微体验或渐进增强问题（如内部元素缺 `lang`）。
3. **执行人工核验**（自动化仅是冒烟测试，无法替代人工）：
   - **键盘审计**：Tab 遍历确认焦点可见；Enter/Space 触发交互；Escape 关闭弹窗；方向键操作列表；确认无键盘陷阱。
   - **屏幕阅读器审计**（macOS VoiceOver / Windows NVDA）：按标题、Landmarks 地标与链接浏览；检查表单标签/报错朗读及动态更新播报。
   - **视觉审计**：对比度达标（正文 4.5:1、大字与 UI 组件 3:1）；200% 缩放不重叠截断；测试强制配色/高对比度、`prefers-reduced-motion` 及全背景焦点环可见性。
4. **按序修复并回归**：
   - 先修根因（用原生 `<button>`、`<label>`、`alt` 替代 `<div>` 模拟）。
   - 原生 HTML 无法表达时再用 ARIA 补桥。
   - 复跑自动化与人工验证，并以 `references/shared/accessibility-checklist.md` 为最低基线。

## 关键原则与红线

- **核心原则**：
  - 语义化 HTML 优先，ARIA 是桥梁而非地基，不要满屏滥用 `aria-label`。
  - 内部工具同样受法规与团队成员可用性约束；设计系统只提供原语，组合方式决定最终无障碍性。
  - `axe-core` 或 Lighthouse 全绿不代表通过，必须完成键盘与屏幕阅读器核验。
- **常见红线**：
  - 看起来可点击但不可键盘聚焦；移除了 focus outline 且无替代可见样式。
  - 仅靠颜色传达状态（红错绿对）；低对比度文本（含 hover / disabled / placeholder）。
  - 表单缺 `<label>`、按钮/链接无名称、标题跳级或无层级、有意义图片缺 `alt`（装饰图缺 `alt=""`）。
  - 弹窗未锁定焦点或关闭后未恢复焦点；自动播放音视频无控制项。
  - 触控目标不满足 SC 2.5.8 的 24×24 CSS px 尺寸或间距要求且无规范豁免（AA 基线；44×44 为 AAA 目标 SC 2.5.5）。
- **上线验收**：
  - 自动化审计零 Critical / Serious 违规；键盘与焦点顺序匹配视觉顺序。
  - 屏幕阅读器检查须记录具体“浏览器 + 辅助技术”组合；未实测必须标为 `manual` 且未测，严禁虚报通过。
  - 动态内容变化有 `aria-live` 播报，页面在 200% 缩放下无内容丢失。

## 相关文件 / 联动技能

- `scripts/audit-a11y.sh`：合并运行固定版本 `@axe-core/cli` 与 `pa11y` 的审计脚本。
- `references/shared/accessibility-checklist.md`：WCAG 2.2 AA 快速核对清单。
- `frontend-ui-engineering`（`../frontend-ui-engineering/SKILL.md`）：新建可访问 UI 组件时先用该技能。
- `accessibility-auditor`（`../../agents/accessibility-auditor.md`）：用于深度无障碍审查的专职子代理。
