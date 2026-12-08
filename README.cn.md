# Addy Agent Skills for Antigravity (`agy`) 中文导读

> **说明**：本文件及各 `skills/<name>/cn.md` 均为**精炼中文导读（提炼要点，非逐字翻译）**，仅供人类快速查阅；所有提供给 Agent 实际执行的 `SKILL.md` 与 `agents/*.md` 均保持上游原版英文。英文完整说明见 [README.md](README.md)。

本仓库自动同步 [Addy Osmani 的 `addyosmani/agent-skills`](https://github.com/addyosmani/agent-skills)（MIT License），并将其打包为可直接一键安装的原生 Google Antigravity（`agy`）插件：包含全部 **26 个核心工程 Skill**、**5 个专项 Subagent**、共享 `references/`，以及由上游 `commands/*.toml` 自动转换生成的 **10 个 `/addy-*` 工作流斜杠命令 Skill**。

## 安装与更新

```bash
# 安装或覆盖更新到最新同步版本
agy plugin install https://github.com/hinson0/addy-agent-skills-for-agy

# 检查是否生效
agy plugin list
```

> 因本插件已全量打包上游技能与子代理，安装后请卸载原版 `agent-skills` 插件，避免同名冲突。

## 同步与中文导读维护机制

1. **每日自动追更英文原版**：`.github/workflows/sync.yml` 每天 `02:00 UTC` 自动拉取 `addyosmani/agent-skills`，运行 `scripts/sync.mjs` 刷新全部英文 `SKILL.md`、`agents/`、`references/` 和 `README.md`。
2. **安全保留中文导读**：`scripts/sync.mjs` 重建 `skills/` 时会自动保留每个目录下的 `cn.md` 以及本文件，不会冲掉中文内容。
3. **按需增量更新中文**：当上游发生实质变动时，打开本仓库执行仓库内置维护技能 **`/my-sync-cn`**（位于 `.agents/skills/my-sync-cn/SKILL.md`，不进入插件发布目录），即可按需同步刷新受影响的 `cn.md` 与本文件。

---

## 一、10 个 `/addy-*` 工作流命令（手动触发）

> 主研发流水线：`/addy-spec` → `/addy-planning` → `/addy-build` → `/addy-test` → `/addy-review` → `/addy-ship`（外加 `/addy-constraints`、`/addy-code-simplify`、`/addy-a11y`、`/addy-webperf` 四个专项命令）。

| 命令 | 中文简介 | 英文原版 | 中文版 |
| :--- | :--- | :--- | :--- |
| `/addy-spec` | 写代码前先对齐目标、约束与边界，产出结构化 `SPEC.md` 或增量 Delta Spec。 | [SKILL.md](skills/addy-spec/SKILL.md) | [cn.md](skills/addy-spec/cn.md) |
| `/addy-constraints` | 访谈并落地带真实命令门禁的 `CONSTRAINTS.md`（支持 `check` / `guard` / `ratchet`）。 | [SKILL.md](skills/addy-constraints/SKILL.md) | [cn.md](skills/addy-constraints/cn.md) |
| `/addy-planning` | 只读梳理依赖并纵向拆解为可验证小任务，输出 `tasks/plan.md` 与 `tasks/todo.md`。 | [SKILL.md](skills/addy-planning/SKILL.md) | [cn.md](skills/addy-planning/cn.md) |
| `/addy-build` | 增量切片 + TDD（红→绿→全量回归→单独 commit）；加 `auto` 一次审批自动跑完全部任务。 | [SKILL.md](skills/addy-build/SKILL.md) | [cn.md](skills/addy-build/cn.md) |
| `/addy-test` | TDD 红→绿→重构写逻辑；修 Bug 或 Review 缺陷时按 Prove-It 模式先复现红灯再修复。 | [SKILL.md](skills/addy-test/SKILL.md) | [cn.md](skills/addy-test/cn.md) |
| `/addy-review` | 对当前变更执行五维 Code Review（正确性、可读性、架构、安全、性能），按严重级别出报告。 | [SKILL.md](skills/addy-review/SKILL.md) | [cn.md](skills/addy-review/cn.md) |
| `/addy-code-simplify` | 严格保持外部行为不变，分步化简复杂代码并每步验测试。 | [SKILL.md](skills/addy-code-simplify/SKILL.md) | [cn.md](skills/addy-code-simplify/cn.md) |
| `/addy-ship` | 上线前门禁编排器：并行拉起 `code-reviewer`、`security-auditor`、`test-engineer` 输出 GO/NO-GO 与回滚方案。 | [SKILL.md](skills/addy-ship/SKILL.md) | [cn.md](skills/addy-ship/cn.md) |
| `/addy-a11y` | 派出 `accessibility-auditor` 执行 WCAG 2.2 AA 无障碍审计（Quick 静态 / Deep 实测）。 | [SKILL.md](skills/addy-a11y/SKILL.md) | [cn.md](skills/addy-a11y/cn.md) |
| `/addy-webperf` | 派出 `web-performance-auditor` 执行 Web 性能与 Core Web Vitals 审计（Quick / Deep）。 | [SKILL.md](skills/addy-webperf/SKILL.md) | [cn.md](skills/addy-webperf/cn.md) |

---

## 二、26 个核心工程 Skill（精炼中文导读）

| Skill | 一句话中文摘要 | 英文原版 | 中文导读 |
| :--- | :--- | :--- | :--- |
| `accessibility-engineering` | 结合自动化扫描（`@axe-core/cli`、`pa11y`）与键盘/读屏/视觉人工核验，对已有 UI 执行 WCAG 2.2 AA 审计与分级修复。 | [SKILL.md](skills/accessibility-engineering/SKILL.md) | [cn.md](skills/accessibility-engineering/cn.md) |
| `api-and-interface-design` | 指导 REST/GraphQL API、模块边界与类型契约设计，覆盖契约先行、边界校验、向后兼容演进及原子级幂等键实现。 | [SKILL.md](skills/api-and-interface-design/SKILL.md) | [cn.md](skills/api-and-interface-design/cn.md) |
| `browser-testing-with-devtools` | 通过 `chrome-devtools` MCP 在隔离浏览器中实证排查 UI、控制台、网络、性能与无障碍问题，并严守不可信数据与凭证安全边界。 | [SKILL.md](skills/browser-testing-with-devtools/SKILL.md) | [cn.md](skills/browser-testing-with-devtools/cn.md) |
| `ci-cd-and-automation` | 搭建左移式 CI 质量门禁、CI→Agent 失败修复闭环、Feature Flags/分阶段发布与可逆回滚机制，并提供超 10 分钟流水线优化路径。 | [SKILL.md](skills/ci-cd-and-automation/SKILL.md) | [cn.md](skills/ci-cd-and-automation/cn.md) |
| `code-review-and-quality` | 规范合并前的五维代码评审（正确性、可读性、架构、安全、性能），包含改动体量控制、分级标签、实证变异检查与单包依赖升级纪律。 | [SKILL.md](skills/code-review-and-quality/SKILL.md) | [cn.md](skills/code-review-and-quality/cn.md) |
| `code-simplification` | 在严格保持外部行为不变的前提下，以“新人更快读懂”为准绳，按单步增量验证方式消除深嵌套、冗余与过度设计。 | [SKILL.md](skills/code-simplification/SKILL.md) | [cn.md](skills/code-simplification/cn.md) |
| `constraint-driven-development` | 通过四问访谈将项目质量标准落盘为绑定真实命令的 `CONSTRAINTS.md` 量化契约与棘轮机制，并在 diff 中拦截 Agent 暗中降标。 | [SKILL.md](skills/constraint-driven-development/SKILL.md) | [cn.md](skills/constraint-driven-development/cn.md) |
| `context-engineering` | 通过五层上下文结构、预算清理、近因排序与可重启会话边界，在正确时机向 Agent 提供高信噪比上下文。 | [SKILL.md](skills/context-engineering/SKILL.md) | [cn.md](skills/context-engineering/cn.md) |
| `debugging-and-error-recovery` | 用停线原则与六步分诊（复现、定位、归约、根因修复、回归护栏、端到端验证）系统排障，杜绝靠猜修症状。 | [SKILL.md](skills/debugging-and-error-recovery/SKILL.md) | [cn.md](skills/debugging-and-error-recovery/cn.md) |
| `deprecation-and-migration` | 规范旧系统退场与渐进迁移（Strangler/Adapter/Feature Flag 及数据库 Expand/Contract 零停机改表），安全清零僵尸代码。 | [SKILL.md](skills/deprecation-and-migration/SKILL.md) | [cn.md](skills/deprecation-and-migration/cn.md) |
| `documentation-and-adrs` | 记录架构决策背后的“为什么”（ADR）、维护面向人类与 Agent 的文档，并通过散文核查与 Git 漂移检测防止文档失真。 | [SKILL.md](skills/documentation-and-adrs/SKILL.md) | [cn.md](skills/documentation-and-adrs/cn.md) |
| `doubt-driven-development` | 在非平凡决策落地前引入全新上下文对抗评审（并按规询问跨模型二审），在 3 轮内暴露隐含假设与盲区。 | [SKILL.md](skills/doubt-driven-development/SKILL.md) | [cn.md](skills/doubt-driven-development/cn.md) |
| `frontend-ui-engineering` | 按设计系统、WCAG 2.1 AA 无障碍与移动优先响应式规范构建生产级前端界面，彻底消除廉价 AI 模板味。 | [SKILL.md](skills/frontend-ui-engineering/SKILL.md) | [cn.md](skills/frontend-ui-engineering/cn.md) |
| `git-workflow-and-versioning` | 以主干开发、小步原子提交、Worktree 并行隔离、变更摘要与 SemVer/Tag/Changelog 契约管好高频 AI 代码变更。 | [SKILL.md](skills/git-workflow-and-versioning/SKILL.md) | [cn.md](skills/git-workflow-and-versioning/cn.md) |
| `idea-refine` | 通过“发散扩展→评估收敛→落盘一页方案”三阶段对话，把模糊想法打磨成暴露假设且明确取舍的可执行方向。 | [SKILL.md](skills/idea-refine/SKILL.md) | [cn.md](skills/idea-refine/cn.md) |
| `incremental-implementation` | 用薄垂直切片按“实现→测试→验证→提交”小步推进多文件改动，全程保持代码可编译、范围干净、易于回滚。 | [SKILL.md](skills/incremental-implementation/SKILL.md) | [cn.md](skills/incremental-implementation/cn.md) |
| `interview-me` | 在写计划或代码前，通过“每次一问+附带猜测”挖出用户真实意图并在 95% 置信度复述确认后硬停机交还控制权。 | [SKILL.md](skills/interview-me/SKILL.md) | [cn.md](skills/interview-me/cn.md) |
| `observability-and-instrumentation` | 随功能同步植入结构化日志、RED/USE 指标、OpenTelemetry 追踪与症状告警（含 runbook），让线上问题无需翻源码即可排障。 | [SKILL.md](skills/observability-and-instrumentation/SKILL.md) | [cn.md](skills/observability-and-instrumentation/cn.md) |
| `performance-optimization` | 按“量测基线→定位瓶颈→单点修复→同口径复测（中性即回滚）→CI/RUM 防回退”闭环，只优化数据证实的真实性能问题。 | [SKILL.md](skills/performance-optimization/SKILL.md) | [cn.md](skills/performance-optimization/cn.md) |
| `planning-and-task-breakdown` | 动手写代码前在只读模式下梳理依赖并按垂直切片拆出 S/M 粒度任务、验收标准与检查点，落盘 `tasks/plan.md` 与任务清单。 | [SKILL.md](skills/planning-and-task-breakdown/SKILL.md) | [cn.md](skills/planning-and-task-breakdown/cn.md) |
| `security-and-hardening` | 安全优先的 Web 与 AI 应用加固指南，通过威胁建模、三层边界与 OWASP/供应链/隐私防线系统消除高危漏洞。 | [SKILL.md](skills/security-and-hardening/SKILL.md) | [cn.md](skills/security-and-hardening/cn.md) |
| `shipping-and-launch` | 生产发布保障手册，以六维上线前检查、Feature Flag 分阶段灰度、错误预算门禁与预置回滚预案确保安全上线。 | [SKILL.md](skills/shipping-and-launch/SKILL.md) | [cn.md](skills/shipping-and-launch/cn.md) |
| `source-driven-development` | 官方文档驱动开发规范，要求先查明依赖版本、精准拉取权威文档再编码，并为框架决策附上完整可溯源引用。 | [SKILL.md](skills/source-driven-development/SKILL.md) | [cn.md](skills/source-driven-development/cn.md) |
| `spec-driven-development` | 先立规约再编码的门禁式研发流，按 `SPECIFY → PLAN → TASKS → IMPLEMENT` 逐关人工审批，并用能力地图与 Delta Spec 管理演进。 | [SKILL.md](skills/spec-driven-development/SKILL.md) | [cn.md](skills/spec-driven-development/cn.md) |
| `test-driven-development` | 以红-绿-重构与修 Bug 必先复现为核心的 TDD 实践指南，覆盖测试金字塔、状态优先断言与 DevTools 运行时验证。 | [SKILL.md](skills/test-driven-development/SKILL.md) | [cn.md](skills/test-driven-development/cn.md) |
| `using-agent-skills` | 工程技能体系的元技能，按 6 大研发阶段路由适用技能，并制定跨所有技能通用的 6 条核心协作纪律。 | [SKILL.md](skills/using-agent-skills/SKILL.md) | [cn.md](skills/using-agent-skills/cn.md) |

---

## 三、5 个专项 Subagent 中文说明

> 因 AGY 会将 `agents/*.md` 全部加载为子代理，故不在 `agents/` 目录放置额外 `.md` 文件，中文说明统一汇总于此。

| Subagent | 角色与核心职责 | 典型触发方式 | 英文定义 |
| :--- | :--- | :--- | :--- |
| `code-reviewer` | 资深代码评审员：按正确性、可读性、架构、安全、性能五维审查变更，先看测试再审实现，输出带 `file:line` 与 Critical/Required/Optional/Nit 分级的评审报告。 | 直接指派或由 `/addy-ship` 并行扇出 | [code-reviewer.md](agents/code-reviewer.md) |
| `security-auditor` | 安全工程师：聚焦可被利用的真实风险，按信任边界 + STRIDE 审计输入校验、鉴权、数据保护、基础设施、第三方集成与 AI/LLM 安全（OWASP Top 10 + LLM Top 10）。 | 直接指派或由 `/addy-ship` 并行扇出 | [security-auditor.md](agents/security-auditor.md) |
| `test-engineer` | QA 与测试策略专家：按单测→集成→E2E 最低成本分层设计测试、审查覆盖缺口（主路径/空值/边界/异常/并发），修 Bug 强制走 Prove-It 红灯复现。 | 直接指派或由 `/addy-ship` 并行扇出 | [test-engineer.md](agents/test-engineer.md) |
| `accessibility-auditor` | 无障碍工程师：围绕键盘导航、读屏支持、颜色对比度（4.5:1 / 3:1）、表单与错误提示、结构与 AI 常见反模式做 WCAG 2.2 AA 审计与分级修复指导。 | 直接指派或由 `/addy-a11y` 调用 | [accessibility-auditor.md](agents/accessibility-auditor.md) |
| `web-performance-auditor` | Web 性能工程师：支持 Quick（静态扫反模式，严禁伪造指标）与 Deep（解析 Lighthouse / PSI / CrUX / DevTools trace）双模式，覆盖 Core Web Vitals、加载、渲染与网络优化。 | 直接指派或由 `/addy-webperf` 调用 | [web-performance-auditor.md](agents/web-performance-auditor.md) |
