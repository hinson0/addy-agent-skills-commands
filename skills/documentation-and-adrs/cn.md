# documentation-and-adrs 中文导读

> 精炼中文导读（提炼要点，非逐字翻译）；完整英文原版见：[SKILL.md](SKILL.md)

## 一句话定位

记录“为什么这么做”而非复述代码，通过 ADR、面向 Agent 的文档规范、散文核查与 Git 漂移检测，让文档对人类和 Agent 长期可信。

## 何时使用 / 何时不用

- **何时使用**：做出重要架构决策或技术方案权衡；新增/变更公共 API；发布改变用户行为的特性；新人或 Agent 接入项目；同一背景被反复口头解释；需要判断文档是否落后于代码并建立防漂移机制。
- **何时不用**：显而易见的自解释代码、复述代码步骤的废话注释、用完即弃的一次性原型。

## 核心流程与步骤

1. **为关键技术决策撰写 ADR（Architecture Decision Record）**
   - **触发场景**：选框架/重要依赖、设计数据模型或 Schema、定鉴权方案、选 API 架构（REST/GraphQL/tRPC）、选构建/托管平台，或任何逆转代价高的决策。
   - **先循仓库既有惯例**：新建前先查仓库已有 ADR、项目说明与工具配置（如 `.adr-dir`），严格沿用其目录、扩展名（`.md`/`.rst`）、编号格式与标题结构；若证据冲突先暴露冲突而非另起炉灶；无既定惯例时默认存入 `docs/decisions/` 顺序编号。
   - **必备要素**：`Status`、`Date`、`Context`、`Decision`、`Alternatives Considered`（列优缺点及否决理由）、`Consequences`。
   - **不可变生命周期**：`PROPOSED → ACCEPTED → SUPERSEDED / DEPRECATED`。**绝不删除旧 ADR**，决策变化时写新 ADR 声明取代旧篇。
2. **补齐日常与面向 Agent 的工程文档**
   - **行内注释**：只解释非显而易见的意图、边界缺陷与踩坑提示（Gotchas，必要时指向对应 ADR）；删掉注释掉的旧代码（Git 有历史）和应立刻处理的 `TODO`。
   - **公共 API 文档**：TypeScript 优先用类型 + JSDoc（参数、返回值、`@throws`、最小示例）；REST API 配 OpenAPI/Swagger 定义。
   - **README 与 Changelog**：README 覆盖 Quick Start、Commands 表、Architecture 概览（链接 ADR）与 Contributing；Changelog 按 `Added / Fixed / Changed` 记录发布项。
   - **面向 Agent 的上下文资产**：保持 `CLAUDE.md` 等规则文件、Spec、ADR 与行内踩坑说明准确同步，防止 Agent 重复踩坑或推翻既有决策。
3. **三步散文核查（Prose Review）**
   - ① 标出必须保留的硬细节（名称、数值单位、命令、路径、链接、限定条件、权衡与不确定性），对照源码核验并标出无据声明。
   - ② 清除套话开头、宣传式形容词与重复总结，不编造示例、不拔高保证，保留必要技术复述与项目既有术语。
   - ③ 回比原文与源码，恢复被削弱的限定语，验证命令与代码示例可用，对未决事实做显式说明而非靠文笔抹平。
4. **用版本控制检测文档漂移（Documentation Drift）**
   - 用 `git log -1 --format=%H -- <path>` 取代码与文档的最新提交哈希，先排查空结果与浅克隆边界（`git rev-parse --git-path shallow`），再用 `git merge-base --is-ancestor` 判定：
     - 同一提交或文档更晚 → `current`；
     - 代码在文档之后变更 → `stale`；
     - 任一路径无提交、命中浅克隆边界或提交无祖先关系（分叉/Rebase）→ 必须报 `can't tell`。

## 关键原则与红线

- **漂移判定绝不猜“最新”**：CI 默认 `--depth 1` 浅克隆会让被截断的历史都归到边界提交，导致未同步修改的两个文件看起来哈希相同；遇浅克隆边界或无法定序时必须报告 `can't tell`，必要时先 `git fetch --unshallow` 再判。
- **变更日志只追加、不改写**：修文档时若文内带有 change log，追加带日期与变更原因的新条目，严禁改写或折叠旧条目——Git 留着旧文字，change log 才是唯一保存“为什么改”的记录。
- **核心红线**：
  - 重大架构决策无书面理由或缺少 ADR。
  - 公共 API 无类型与文档；README 无法按步骤跑起项目。
  - 仓库残留注释掉的废代码或长期不动的 `TODO`。
  - 文档沦为代码翻译机，只说 *what* 不说 *why*。
  - 散文润色删掉限定条件或擅自加上无依据保证。
  - 把无法确定提交顺序的文档谎报为 `current`，或改写历史变更日志。

### 验收自检

- [ ] 所有重要架构决策均有 ADR，README 覆盖快速启动、命令表与架构概览
- [ ] 公共 API 具备参数/返回类型说明，关键踩坑点已在行内注明，无注释掉的废代码
- [ ] `CLAUDE.md` 等规则文件与当前代码保持同步
- [ ] 散文修改保留了全部事实细节、权衡与限定语，未新增无据承诺
- [ ] 变更日志采用追加而非改写；无法判序的文档明确报告为 `can't tell`
