# using-agent-skills 中文导读

> 精炼中文导读（提炼要点，非逐字翻译）；完整英文原版见：[SKILL.md](SKILL.md)

## 一句话定位

整个工程技能体系的元技能（Meta-Skill）：在任务到达时按研发阶段路由到对应技能，并规定跨所有技能通用、不可妥协的 6 条核心操作纪律。

## 何时使用 / 何时不用

- **何时使用**：开启新会话、接到新任务需要判断该启用哪个技能或串联哪条工作流，或需要校准 Agent 通用协作纪律时。
- **何时不用**：已进入某单一专项技能的既定步骤时（直接遵循该技能流程，但本技能的 6 条核心操作纪律全程依然生效）。

## 核心流程与步骤

1. **按研发阶段发现并路由技能（Skill Discovery）**
   - **Define（定需求）**：还不清楚真正要什么 → `interview-me`；有粗略想法需发散收敛 → `idea-refine`；新项目/功能/重大变更 → `spec-driven-development`；缺少书面质量门槛 → `constraint-driven-development`。
   - **Plan（做拆解）**：已有规约待拆任务 → `planning-and-task-breakdown`。
   - **Build（做实现）**：增量切片开发 → `incremental-implementation`（按需叠加 UI `frontend-ui-engineering`、接口 `api-and-interface-design`、上下文 `context-engineering`、官方文档核验 `source-driven-development`、高风险或陌生代码对抗评审 `doubt-driven-development`）。
   - **Verify（做验证）**：写/跑测试 → `test-driven-development`（浏览器端配 `browser-testing-with-devtools`）；报错排障 → `debugging-and-error-recovery`。
   - **Review（把质量）**：五维代码评审 → `code-review-and-quality`（按需叠加 `code-simplification`、`security-and-hardening`、`performance-optimization`、`accessibility-engineering`）。
   - **Ship（发上线）**：提交/分支 → `git-workflow-and-versioning`；流水线 → `ci-cd-and-automation`；废弃与迁移 → `deprecation-and-migration`；文档/ADR → `documentation-and-adrs`；日志/指标/告警 → `observability-and-instrumentation`；上线发布 → `shipping-and-launch`。
2. **按任务规模组合生命周期（可串联、可裁剪）**
   - 完整新功能典型链路：`interview-me` → `idea-refine` → `spec-driven-development` → `planning-and-task-breakdown` → `context-engineering` → `source-driven-development` → `incremental-implementation`（并行 `observability-and-instrumentation` 与 `doubt-driven-development`）→ `test-driven-development` → `code-review-and-quality` → `code-simplification` → `git-workflow-and-versioning` → `documentation-and-adrs` → `deprecation-and-migration` → `shipping-and-launch`。
   - 定点修 Bug 精简链路：`debugging-and-error-recovery` → `test-driven-development` → `code-review-and-quality`。
   - 拿不准起点且任务非平凡、尚无规约时，一律从 `spec-driven-development` 开始。
3. **执行双重验收**
   - 先过当前技能自带的 Verification，再满足适用一切改动的项目级 `Definition of Done`（测试全绿、无回归、运行时行为已验、文档同步）。

## 关键原则与红线

跨所有技能通用的 6 条不可妥协纪律：

1. **显式暴露假设（Surface Assumptions）**：动手前列出需求、架构与范围假设请用户纠偏，绝不悄悄填补模糊需求。
2. **主动处理困惑（Manage Confusion Actively）**：遇到规范冲突、需求矛盾或不清楚处立即 **STOP**，点明分歧与权衡，等拍板再推进。
3. **该反驳就反驳（Push Back When Warranted）**：拒绝盲目附和（"Of course!"）；发现方案有明显缺陷时直接量化弊端并提替代方案，若用户知情后仍决定坚持再执行。
4. **强制简洁（Enforce Simplicity）**：主动对抗过度设计，100 行能办妥绝不写 1000 行，优先平实、直接、无花活的解法。
5. **严守改动边界（Maintain Scope Discipline）**：手术刀式精准修改——绝不顺手删看不懂的注释、顺带重构无关模块、未经批准删疑似无用代码或私加规约外功能。
6. **证据验收，不靠猜（Verify, Don't Assume）**：技能是必须按序执行的流程，不是可随意跳过的建议；没有测试、构建或运行时证据就不算完成。

**高频反模式与红线**：

- 未核实假设直接开干；感到困惑或发现规范/代码矛盾时不喊停、硬猜推进。
- 对明显有缺陷的方案顺从附和，或在非显而易见的决策上不给出利弊权衡。
- 过度设计 API/抽象，或以“顺手优化”为由修改无关代码、删掉没看懂的注释。
- 觉得“太显而易见”就跳过规约，或觉得“看起来没问题”就跳过验证步骤。

**四条技能调用规则**：开工前先匹配适用技能 → 严格按步骤与验收门禁执行 → 按任务复杂度串联多技能 → 拿不准起点且无规约时先走 `spec-driven-development`。

## 相关文件 / 联动技能

- `references/shared/definition-of-done.md`：所有改动共同遵守的项目级完成标准。
- 涵盖全生命周期 6 大阶段的 25 个工程技能（见上文路由清单）。
