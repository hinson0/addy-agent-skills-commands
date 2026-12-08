# idea-refine 中文导读

> 精炼中文导读（提炼要点，非逐字翻译）；完整英文原版见：[SKILL.md](SKILL.md)

## 一句话定位

通过结构化的发散与收敛对话，把模糊想法打磨成清晰、可验证、可执行的一页式产品方案（one-pager）。

## 何时使用 / 何时不用

- **适用**：
  - 想法尚模糊，写成计划前需要先成型
  - 拍板方向前想对隐藏假设做压力测试
  - 收敛到单一方案前希望先扩展候选思路（触发词如 `"ideate"`、`"refine this idea"`、`"stress-test my plan"`）
- **不适用**：
  - 用户自己还不清楚真正想要什么 → 改用 `interview-me`
  - 方向已定、只需落成正式规格 → 改用 `spec-driven-development`

## 核心流程与步骤

本技能以交互式对话为主（可选：在项目根目录运行 `bash <skill-dir>/scripts/idea-refine.sh` 初始化 `./docs/ideas`）：

1. **Phase 1：理解与发散（Understand & Expand）**
   - 将原始想法改写为一句清晰的 `"How Might We"` 问题陈述，明确到底在解什么问题。
   - 用 `AskUserQuestion` 提 **3–5 个**聚焦问题（目标用户是谁、成功长什么样、真实约束、试过什么、为什么是现在）；**搞清“给谁用”和“成功标准”之前绝不进入下一步**。
   - 若处于代码库中，先用 `Glob`、`Grep`、`Read` 摸清现有架构、模式与约束，确保创意扎根于现状。
   - 用 7 种视角产出 **5–8 个**高质量变体（反转、去约束、换受众、跨界组合、10x 简化、10x 规模、领域专家视角），按需选用 `frameworks.md` 中的框架，每个变体须讲清存在理由而非堆砌列表。
2. **Phase 2：评估与收敛（Evaluate & Converge）**
   - 按用户对 Phase 1 的反馈，将产生共鸣的点子聚类为 **2–3 个真正互斥的方向**。
   - 按三维度压测（详见 `refinement-criteria.md`）：**用户价值**（止痛药还是维生素）、**可行性**（技术与资源成本、最难点）、**差异化**（凭什么让用户切换现有方案）。
   - **显式暴露隐藏假设**：列出我们在赌什么为真（未验证）、什么可能杀死该方案、以及当前刻意忽略了什么与原因。
3. **Phase 3：聚焦与落盘（Sharpen & Ship）**
   - 产出结构化一页式 Markdown 方案，包含：`Problem Statement`、`Recommended Direction`（2–3 段封顶）、`Key Assumptions to Validate`（附验证方式）、`MVP Scope`、`Not Doing (and Why)`、`Open Questions`。
   - 仅在用户明确确认后，才保存到 `docs/ideas/[idea-name].md`（或用户指定路径）。

## 关键原则与红线

- **坦诚不迎合**：想法薄弱或过度复杂要直接但善意地指出，绝不当 yes-machine。
- **重质不重量**：严格给出 5–8 个深思变体，严禁灌水 20+ 个浅层点子。
- **Not Doing 列表最具价值**：聚焦本质是对好点子说不，取舍必须白纸黑字写清楚。
- **严禁跳步与盲飞**：
  - 禁止跳过 Phase 1/2 直接吐 Phase 3 成品
  - 禁止跳过“给谁用”就直接发散
  - 禁止没列隐藏假设就拍板方向
  - 在项目中严禁无视现有代码库约束空谈构想
- **完结自检**：HMW 陈述清晰、用户与成功标准明确、探索过多个方向、假设带验证方式、含 `Not Doing` 列表、产出具体 one-pager 且获用户确认后再动工。

## 相关文件 / 联动技能

- 同目录参考与脚本：[frameworks.md](frameworks.md)（扩展创意框架）、[refinement-criteria.md](refinement-criteria.md)（完整评估 rubric）、[examples.md](examples.md)（优秀会话示例）、[scripts/idea-refine.sh](scripts/idea-refine.sh)（创建 `docs/ideas` 目录）。
- 联动技能：上游衔接 `interview-me`（先厘清真实意图）；下游衔接 `spec-driven-development`（将敲定方向写成规格）。
