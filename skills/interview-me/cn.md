# interview-me 中文导读

> 精炼中文导读（提炼要点，非逐字翻译）；完整英文原版见：[SKILL.md](SKILL.md)

## 一句话定位

在写计划、规格或代码前，通过“每次一问 + 附带猜测”的访谈挖出用户真正想要什么（而非“听起来应该要的”），直到有 ≥95% 把握再收口。

## 何时使用 / 何时不用

- **适用**：
  - 需求至少缺失一项：**给谁用**、**为什么现在**、**成功标准**或**硬约束**
  - 表述流于惯例而非具体目标（如 `"build me X"`、`"make it faster"`），不猜就拆不开
  - 两个合理价值存在张力（简洁 vs 灵活、成本 vs 速度）而用户未表态
  - 你发现自己正想暗中脑补模糊前提，或用户显式触发（`"interview me"`、`"grill me"`、`"are we sure?"`）
- **不适用**：
  - 目标明确自洽或纯机械操作（改变量名、修错别字、移动文件）
  - 纯信息查询、用户明确只要速度不要校验，或已满足 ≥95% 停机条件
- **加载硬约束**：必须有实时响应的人类参与；**严禁在 CI、定时任务、`/loop` 或 autonomous-loop 等非交互场景调用**（需求不清时应直接报阻塞，不要猜）。

## 核心流程与步骤

1. **Step 1：先亮假设与诚实置信度**
   - 发问前先用一句话写下当前最佳理解（`HYPOTHESIS:`）并标出 `CONFIDENCE: ~XX%`。
   - **置信度低于 ~70% 时，必须在同行附上缺口说明**（还缺哪几件事），让用户知道要补什么。
2. **Step 2：每次只问一个问题，且必带猜测**
   - 固定采用 `Q: <单个聚焦问题>` + `GUESS: <你的猜测与理由>`，等用户回应后再问下一题。
   - 附带猜测让用户更快纠偏并暴露你的假设；为防用户礼貌附和，要显式接受被推翻，偶尔刻意朝易被反驳的方向猜。
3. **Step 3：穿透“想要” vs “觉得应该要”**
   - 一旦听到套话、工程正确或空泛热词（`"scalable"`、`"clean architecture"`、`"standard approach"`、`"I should probably…"`），立刻追问：
     > *"If you didn't have to justify this to anyone, what would you actually want?"*
4. **Step 4：达到 95% 停机测试后，用用户原话复述意图**
   - **95% 停机标准（可检验，非凭感觉）**：*能否准确预测用户对接下来 3 个问题的反应？* 能则停问；若多轮后置信度仍不升，说明前提缺失，主动叫停建议退一步重定框架。
   - 输出 5–8 行结构化复述：`Outcome` / `User` / `Why now` / `Success` / `Constraint` / `Out of scope`（**必填**），末尾问 `Yes / no / refine?`。
5. **Step 5：要求明确确认**
   - 仅明确的 `"yes"` 算过关；`"Whatever you think"` 属于甩锅（改用两个具体选项让用户二选一），`"Sounds good"` / `"Sure, let's go"` 属模糊敷衍（追问 `"Anything you'd refine?"`），沉默后催开工则停下确认是否漏了核心诉求。
6. **Step 6：终结回合与硬停机（CRITICAL）**
   - 收到明确 `"yes"` 后：给出已确认的 Statement of Intent → 列出可选下游路径（保存到 `docs/intent/[topic].md`、进入 `spec-driven-development` 或后续规划）→ **立即结束本回合，禁止调用任何工具或抢跑下游工作**，把决定权交回用户。

## 关键原则与红线

- **严禁批量提问**：单条消息问 3 个以上问题会诱发扫读和肤浅回答，且后题常依赖前题答案。
- **严禁无猜测发问**：不亮 `GUESS` 只是在发问卷，没有承担可被证伪的假设。
- **严禁漏掉 `Out of scope`**：一半对齐分歧来自对“不做什么”的沉默误解。
- **严禁提前落盘或抢跑**：未获明确确认前不得写 specs/plans/task list，也不得擅自保存 `docs/intent/[topic].md`；确认当轮必须立刻停手。
- **完结自检**：
  - 首轮已给出明确 `HYPOTHESIS` 与 `CONFIDENCE`（低于 ~70% 时附一行缺口说明）
  - 每次只问一题且必附 `GUESS`；遇到套话/热词至少追问过一次“不需向任何人交差时真正想要什么”
  - 复述含完整六项（Outcome / User / Why now / Success / Constraint / Out of scope）并获明确 `"yes"`
  - 停机时能预测用户对接下来 3 题的反应，且确认后当轮立即停手、不调用工具
  - 交接下游技能时基于已确认意图，而非最初的模糊需求

## 相关文件 / 联动技能

- 联动技能：下游按清晰度分别交接给 `idea-refine`（意图明确但需发散定范围）或 `spec-driven-development`（意图具体直接落规格），再往后接 `planning-and-task-breakdown`；与 `doubt-driven-development` 处于时间线两端（决策前抽意图 vs 决策后对抗评审）；与 `source-driven-development` 正交互补。
