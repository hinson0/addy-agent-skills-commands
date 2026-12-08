# constraint-driven-development 中文导读

> 精炼中文导读（提炼要点，非逐字翻译）；完整英文原版见：[SKILL.md](SKILL.md)

## 一句话定位

将项目质量红线落盘为可机械校验的 `CONSTRAINTS.md` 量化契约，并在 diff 评审时拦截 Agent 为求“变绿”暗中降标的行为。

## 何时使用 / 何时不用

- **何时使用**：
  - 新项目或大特性缺少书面质量标准，或 PR 中反复争论覆盖率/性能/无障碍阈值。
  - Agent 产出量超过人工逐行阅读能力，或 Agent 屡次通过屏蔽检查/跳过测试来凑绿。
  - 准备运行 `/build auto` 等自主循环前，需要建立超越“自写自测”的硬护栏。
- **何时不用**：
  - 仓库已有 `CONSTRAINTS.md` 且无需调整（直接读取遵循）。
  - 一次性脚本、Spike、抛弃型原型，或生命期仅两周的探索期代码（保留 Floor 底线即可）。
  - 当下只需做一次评审（用 `code-review-and-quality`）或搭 CI（用 `ci-cd-and-automation`）。

## 核心流程与步骤

1. **先探测再发问**：访谈须有真人在场（CI 或无人值守循环缺配置时直接启用 Floor 底线并留记号给人工）。开问前先读技术栈、测试框架、linter、当前覆盖率、CI 与 `AGENTS.md`，用两行汇报现状。
2. **最多四问定盘（每题带默认值）**：一次只问一题、四问止步——(1) Floor 外启用哪些维度（覆盖率/安全/性能/无障碍/架构边界，默认前两项并告知成本）；(2) 任务中失败阻断还是告警；(3) 设定目标数还是测现状拉棘轮（默认测现状）；(4) 任务收尾可容忍最慢耗时（默认 90s，CI 不限）。
3. **写入 `CONSTRAINTS.md` 并接入入口**：在仓库根目录创建 `CONSTRAINTS.md`，含四大区块——**Floor**（零配置底线）、**Enforced with numbers**（每行必须绑定真实检查命令，无命令不算约束）、**Measured, not yet enforced**（棘轮现状与方向）、**Exceptions**（规则/路径/原因/Owner/过期日）；同时在 `AGENTS.md`/`CLAUDE.md` 写入“写代码前读 `CONSTRAINTS.md`，禁止弱化以求通过”。
4. **配齐主流工具并实测门禁**：
   - 采用生态事实标准工具（`tsc`/`mypy`、`eslint`/`biome`/`ruff`、`vitest`/`jest`/`pytest-cov`、`semgrep`、`gitleaks --redact`、`osv-scanner`、`lighthouse`、`size-limit`、`@axe-core/cli`、`dependency-cruiser`、`stryker`），封装为 `check:fast` / `check:task` / `check:security` / `check:a11y` / `check:full`。
   - `semgrep`/`axe` 有发现时仍可能返回 0，须拷贝 `scripts/quality-gate.mjs` 强制按阈值退出；每行在标注为 enforced 前，必须用“故意违规 + 干净样本 + 扫描器报错”三组实测验证生效。
5. **按生命周期分层挂载**：

| 阶段 | 命令 | 执行内容 | 耗时预算 |
|---|---|---|---|
| BUILD | `/build` | 类型、lint、密钥、Floor | < 5s（仅变更文件） |
| VERIFY | `/test` | 相关测试、变更行覆盖率 | < 90s |
| REVIEW | `/review` | 全量检查 + diff 防降标守卫 | 分钟级 |
| SHIP | `/ship` | 方向性棘轮与防回归 | CI |

6. **守卫红线本身与棘轮演进**：
   - Review 时用 `git diff` 盯紧五大降标动作：调低 `CONSTRAINTS.md` 阈值、弱化/跳过/删除测试、新增静默注释（重点盯 `@ts-ignore`/`eslint-disable`/`istanbul ignore`/`Stryker disable`/`nosemgrep`/`gitleaks:allow`）、留未实现 stub 或空 `catch`、私增未讨论的 Exceptions。
   - 至少包含 1 项外部客观约束（如 axe-core / osv-scanner / Lighthouse），避免全靠自家测试循环论证；无预设数字时采用棘轮（Ratchet）记下现状并拒绝退步（默认容差 0.5%）。

## 关键原则与红线

- **推荐默认阈值（每项必须附理由）**：变更行覆盖率 ≥80%、项目总覆盖率不低于今日值、变异分数起步 ≥60%、依赖漏洞无 high 及以上、LCP ≤2500ms、CLS ≤0.1、无障碍零 Critical/Serious、例外有效期 90 天、棘轮容差 0.5%。
- **三阶演进路径**：1) 纯文档（Written only）→ 2) 脚本化（`npm run check` 接入 hook 与 CI，多数项目止步于此）→ 3) 专用 Runner（脚本超 ~30 行再考虑）；首轮可先落地零安装的 Floor 守卫。
- **关键避坑与红线**：
  - `gitleaks` 必须带 `--redact`，严防真实密钥进入 Agent 上下文/日志；无运行 URL 的项目（CLI/库）直接去掉 Lighthouse/axe 维度；覆盖率直接用已有 lcov 与 `git diff` 求交，不重跑两遍测试；`stryker`/`semgrep` 须限定在变更文件。
  - `CONSTRAINTS.md` 是唯一真相源，package scripts 只是镜像包装；严禁在失败的功能提交中顺手修改 `CONSTRAINTS.md`、严禁无命令支撑的“口号数字”、严禁无 Owner 或超 1 年的例外、严禁把慢检查塞进编辑循环逼出 `--no-verify`。

## 相关文件 / 联动技能

- `scripts/quality-gate.mjs`：解析 `semgrep`/`axe` JSON 输出并按阈值强制退出的门禁脚本。
- `references/floor-guard.md`：diff 作用域的 Floor 五项防降标守卫参考实现（退出码 `0`/`1`/`2`）。
- 联动技能：`interview-me`（一次一问节奏）、`code-review-and-quality`（评审执行）、`ci-cd-and-automation`（流水线承载）、`test-driven-development`（覆盖率与变异测试来源）、`security-and-hardening`（安全维度内容）、`performance-optimization`（性能指标依据）。
