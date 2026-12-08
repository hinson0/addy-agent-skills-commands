# ci-cd-and-automation 中文导读

> 精炼中文导读（提炼要点，非逐字翻译）；完整英文原版见：[SKILL.md](SKILL.md)

## 一句话定位

搭建与优化自动化 CI/CD 质量门禁、渐进式发布与回滚机制，把测试、规范与安全检查固化为每次改动都无法绕过的工程护栏。

## 何时使用 / 何时不用

- **何时使用**：
  - 为新项目搭建 CI 流水线或补充/调整自动化质量检查。
  - 配置预览部署、分阶段发布与回滚流程。
  - 排查 CI 失败或希望改动自动触发验证闭环。
- **何时不用**：
  - 仅需评审单次 PR/代码 diff（用 `code-review-and-quality`）。
  - 尚未界定项目量化质量阈值本身（先用 `constraint-driven-development`）。

## 核心流程与步骤

1. **搭建顺序质量门禁（Shift Left）**：
   - 在 `pull_request` 和推送 `main` 时依次执行：`Lint` → `Type Check`（`tsc --noEmit`）→ `Unit Tests`（带 coverage）→ `Build` → `Integration`（如 Postgres service 容器 + migration）→ `E2E`（Playwright，失败时上传 `playwright-report/` artifact）→ `Security Audit`（`npm audit --audit-level=high`）→ `Bundle Size`。
2. **建立 CI → Agent 修复闭环**：
   - CI 失败后把精确报错日志反馈给 Agent 在本地修完并复验后再推送：Lint 失败跑自动修复、类型错定位源码修正、测试失败转排错流程、构建错查配置与依赖。
3. **落地安全发布与可逆回滚**：
   - **Preview Deployment**：每个 PR 生成预览环境供人工验收。
   - **Feature Flags**：解耦部署与发布（支持灰度、A/B 与无重部署回滚），按“创建 → 测试 → 灰度 → 全量 → 清理死代码”管理生命周期并预设清理日期。
   - **分阶段发布与回滚**：合入 `main` → 自动部署 Staging → 人工核验 → 生产发布 → 观察 15 分钟错误窗口，异常即触发 `workflow_dispatch` 回滚（输入参数走 `env` 传递，严禁直接脚本插值防 shell 注入）。
4. **环境密钥与日常治理**：
   - 明确分层：`.env.example`（提交模板）、`.env`（本地不提交）、`.env.test`（提交且无真实密钥）、CI Secrets（托管于 Secrets Manager）、Production Secrets（部署平台独立托管）。
   - 启用 Dependabot/Renovate 自动升级依赖、配置分支保护（至少 1 审批、CI 必过、禁强推 `main`）及 Build Cop 机制确保主干常绿。
5. **超时优化（超过 10 分钟时按序实施）**：
   - 缓存包管理器缓存（不缓存 `node_modules`）→ 拆分 lint/typecheck/test/build 为并行 Job → 用 path filter 跳过无关任务 → matrix 分片测试 → 慢测试移出关键路径改定时执行 → 升级更大 Runner。

## 关键原则与红线

- **两大工程理念**：
  - **Shift Left**：越早拦截缺陷成本越低（静态分析 → 测试 → Staging → 生产）。
  - **Faster is Safer**：小批量、高频发布比攒大包更易排错、风险更低。
- **严禁红线**：
  - 任何门禁不可跳过：Lint 失败修代码不关规则，测试失败修缺陷不 `.skip`；Flaky 测试必须根治而非反复重跑。
  - 严禁在代码、CI YAML 或测试库配置中硬编码密钥；CI 环境绝不能持有生产密钥。
  - 严禁跳过 Staging 直接推生产，或上线无可用回滚机制。
  - 严禁以“小改动”为由跳过 CI，也不要推迟到后期再补 CI 或放任超时不优化。
- **验收清单**：
  - 覆盖 lint、type、test、build、audit 全套门禁，且在每次 PR 和 `main` 推送触发。
  - 分支保护阻止失败合并，CI 结果回流开发闭环，密钥托管在 Secrets Manager。
  - 部署具备可执行回滚机制，核心测试流水线耗时控制在 10 分钟以内。

## 相关文件 / 联动技能

- `debugging-and-error-recovery`：CI 中测试失败时，Agent 遵循该技能定位并修复根因。
