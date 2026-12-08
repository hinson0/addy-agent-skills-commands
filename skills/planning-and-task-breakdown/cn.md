# planning-and-task-breakdown 中文导读

> 精炼中文导读（提炼要点，非逐字翻译）；完整英文原版见：[SKILL.md](SKILL.md)

## 一句话定位

动手写代码前先进入只读规划模式，按依赖关系和垂直切片将需求拆解成小粒度、带明确验收标准与检查点的可执行任务列表。

## 何时使用 / 何时不用

- **适用**：
  - 已有 spec，需要拆成可落地的开发任务
  - 任务太大或太模糊、不知从哪下手，或实现先后顺序不清晰
  - 需要把工作并行分给多个 Agent / 会话，或向人清晰同步工作范围
- **不适用**：范围一眼明了的单文件小改，或 spec 本身已包含清晰任务清单。

## 核心流程与步骤

1. **Step 1：进入只读 Plan Mode**
   - 通读 spec 与相关代码，识别现有规范、组件依赖、风险与未知项。
   - **规划阶段严禁写业务代码**，只产出计划文档 `tasks/plan.md` 与任务清单。
2. **Step 2：画出依赖图**：厘清底座到上层的依赖关系（如 DB schema → API models/types → API endpoints → 前端 client → UI），遵循自底向上顺序排期。
3. **Step 3：按垂直切片拆分**
   - 拒绝“先建全库→再写全接口→再做全 UI”的水平切法。
   - 按端到端用户能力纵向切片（如 Task 1 注册全链路、Task 2 登录全链路），确保每片完成后系统都处于可运行、可测试状态。
4. **Step 4：按标准格式写任务**：每条任务写清 `Description`、`Acceptance criteria`（具体可测条件）、`Verification`（仓库聚焦测试/构建/人工核验命令）、`Dependencies`、`Files likely touched`、`Estimated scope`（优先 S: 1–2 文件 / M: 3–5 文件）。
5. **Step 5：排序并埋入 Checkpoint**
   - 满足依赖、让每步留好现场、**高风险任务前置（早失败）**，并每 2–3 个任务插入一个显式 `Checkpoint`（测试全绿、构建无错、端到端主流程跑通、人类评审确认）。
6. **落盘到约定目标（Output Files）**
   - **计划文档**：统一保存在 `tasks/plan.md`（含 Source spec、Overview、Architecture Decisions、Task List、Risks and Mitigations、Open Questions）。
   - **任务清单目标（Task List Target）**：默认为 checklist 风格的 `tasks/todo.md`（供 `/build` 等下游工具读取）；若 `AGENTS.md`/`CLAUDE.md` 或用户指定了外部 tracker（GitHub Issues / Jira / Linear / `bd`），则在 tracker 逐条建单并关联依赖，同时在 `tasks/plan.md` 中说明位置并仅保留 ID/链接索引，不双写重复清单。

## 关键原则与红线

任务粒度参考（Agent 在 **S / M** 任务上表现最佳，**L 及以上应继续拆分**）：

| 规模 | 文件数 | 范围说明 |
|---|---|---|
| **XS** | 1 | 单个函数或配置改动 |
| **S** | 1–2 | 单个组件或 API 端点 |
| **M** | 3–5 | 一条完整功能切片 |
| **L** | 5–8 | 多组件功能（建议拆细） |
| **XL** | 8+ | **过大，必须拆小** |

- **严禁覆盖未完成的旧计划**：写入 `tasks/plan.md` 或 `tasks/todo.md` 前先检查是否残留未勾选任务——同一工作修订则原地更新；**若是不同工作必须停下来问用户**，绝不擅自删除、覆盖、重命名或批量关闭外部 tracker 的未结任务。
- **拆细触发信号**：单任务超过 1 个专注会话（约 2+ 小时）、验收条件 3 条写不下、横跨 2 个以上独立子系统，或标题里出现 `"and"`，必须继续拆。
- **区分并行与串行边界**：独立功能切片、已实现功能的测试、文档可安全并行；数据库迁移、共享状态改动和依赖链必须串行；共享 API 契约的功能先定契约再并行。
- **开工前硬门禁**：每条任务有验收标准与验证步骤、依赖排序正确、已写入约定目标（默认 `tasks/todo.md`）、未误覆旧计划、单任务 ≤ ~5 文件、阶段间有 Checkpoint，且**经人类评审批准**后方可开工。

## 相关文件 / 联动技能

- 同目录参考：[references/shared/definition-of-done.md](references/shared/definition-of-done.md)（单任务验收标准之上的项目级最终完成定义）。
