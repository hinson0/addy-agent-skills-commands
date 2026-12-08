# spec-driven-development 中文导读

> 精炼中文导读（提炼要点，非逐字翻译）；完整英文原版见：[SKILL.md](SKILL.md)

## 一句话定位

先立规约再编码的门禁式研发流：通过 `SPECIFY → PLAN → TASKS → IMPLEMENT` 四阶段与人工审批关口，在写第一行代码前把目标、边界和验收标准对齐。

## 何时使用 / 何时不用

- **何时使用**：启动新项目或新功能、需求模糊/不完整、改动横跨多文件或模块、涉及架构决策、预计耗时 >30 分钟；单个需求打包了多个可独立验证的能力模块需先拆分；或演进已上线规约（划定 V1 范围、沉淀 V2 需求、编写增量变更规约）。
- **何时不用**：单行修复、改拼写错误，或需求完全明确且高度自包含的小改动。

## 核心流程与步骤

每阶段必须经人工审查确认后方可进入下一阶段，不可跳步。

1. **Phase 0：Scope Check（仅多能力复合需求启用）**
   - 当需求包含多个有各自消费者/数据、可独立验收或替换的能力时，先提交精简的 `spec/capability-map.md`（稳定 kebab-case `Module id`、职责、单向无环依赖与构建顺序）。
   - 能力地图经人工审批后，按依赖顺序为每个模块各自编写 `spec/SPEC-<module-id>.md` 并循环执行四阶段；单一能力需求直接跳过本阶段。
2. **Phase 1：Specify（写规约 + 强制停步）**
   - 先列出 `ASSUMPTIONS I'M MAKING` 主动暴露假设，并将模糊诉求转译为可测试指标（如把“仪表盘更快”改写为 `LCP < 2.5s`、`CLS < 0.1`）。
   - 完整规约覆盖 **6 大核心区**：Objective、带完整参数的可执行 Commands、Project Structure、Code Style（给真实代码片段胜过长段描述）、Testing Strategy、三层 Boundaries（Always / Ask first / Never）；并补齐 Tech Stack、Success Criteria、**Out of Scope (Deferred)** 与 Open Questions。
   - 若项目已接入 OpenSpec 等外部规约体系，遵循既有格式与目录，不另建重复 `SPEC.md`。
   - **关键门禁（CRITICAL）**：规约落盘后，总结内容与 Open Questions 并请人工审批，**立刻结束本回合**——严禁在同一回合进入 Plan、调用 `planning-and-task-breakdown` 或写代码。
3. **Phase 2：Plan（生成技术方案）**
   - 规约获批后，梳理组件依赖、实现顺序、风险与缓解、并行/串行切分和检查点；细则以 `planning-and-task-breakdown` 为准，默认输出 `tasks/plan.md` 与 `tasks/todo.md`（供 `/build` 等下游命令读取）。
4. **Phase 3：Tasks（拆解原子任务）**
   - 拆成单次聚焦会话可完成、按依赖排序、单任务触及约 ≤5 个文件的清单，每项写明 `Acceptance`、`Verify` 命令与 `Files`。
5. **Phase 4：Implement（逐项落地）**
   - 每次只推一个任务，结合增量实现、TDD 与精准上下文加载（只载入当前步骤相关规约与文件）。
6. **活文档维护与版本演进（V1 控范围 + Delta Spec）**
   - 规约标题标明版本（如 `— V1`）；开发途中冒出的好点子全部记入 `Out of Scope (Deferred)`，不在 V1 中途加需求。
   - 已上线功能做后续变更时，不直接改原规约，而在同级新建 `SPEC-<change>.md`（含 `Status: proposed`、Current/New Behavior、Success Criteria 与 Boundary deltas），走完审批→实现→上线后，再合并进原规约并将增量标为 `Status: implemented`。

## 关键原则与红线

- **先规约后代码，绝不事后补文档**：事后补的是文档不是规约，规约的核心价值是在动手前暴露误解。
- **绝不跨回合偷跑**：保存规约与开启规划/编码必须在两个回合之间隔着明确的人工批准。
- **一变更一 Delta Spec**：保持每次评审与构建小而清晰；多能力拆分必须前置到 Phase 0，不能拖到 Plan 阶段。
- **典型红线**：
  - 无书面需求/验收标准就动代码，或直接问“要不要开始写”。
  - 实现规约与任务清单之外的功能，或在 V1 施工中途不断往原规约加料。
  - 以“原有功能已有规约”为由跳过变更的 delta spec，或把多个独立能力硬塞进同一份巨型规约。

## 相关文件 / 联动技能

- `api-and-interface-design`：多模块拆分时，用于设计提供方模块规约中的跨模块接口契约。
- `planning-and-task-breakdown`：Phase 2/3 依赖图、垂直切片与任务拆解的权威规范。
- `incremental-implementation`、`test-driven-development`、`context-engineering`：Phase 4 逐片开发、测试驱动与按需加载上下文的配合技能。
