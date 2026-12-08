# `/addy-constraints` 中文说明

> 对应英文原版：[SKILL.md](SKILL.md)（底层调用 `constraint-driven-development` 技能）

定义并强制执行项目的质量红线：简短访谈、合理默认值、落盘 `CONSTRAINTS.md`。

## 默认行为（不带子命令）：为当前仓库建立质量约束

1. **先探测再提问**：先读取 `package.json` / `pyproject.toml` / `go.mod`、测试运行器、lint 配置、当前覆盖率、CI 工作流和所用 Agent 框架；用两行汇报结果，绝不问自己能读到的信息。
2. **最多 4 个访谈问题**（一次问一个，每个附最佳猜测和可用默认值，用户答「不知道」也能产出可用配置）：
   - 底线之外还关心哪些维度（覆盖率、安全、性能、无障碍、架构）
   - 任务中途检查失败时是直接阻断还是警告
   - 定目标数值，还是先量测现状并锁住不退化
   - 交差前能容忍的最慢检查耗时
3. **在仓库根目录写 `CONSTRAINTS.md`**：包含底线（Floor）、强制阈值、仅度量的现状指标、带责任人与过期日的例外表；每个数字都必须写明理由。
4. **为选中的维度装上真实工具**：没有工具托底的数字只是口号。优先用主流工具：Semgrep（代码扫描）、gitleaks（务必带 `--redact`，查密钥）、osv-scanner（依赖漏洞）、axe-core（无障碍）、Lighthouse（Web 性能）、size-limit（包体积）、dependency-cruiser（模块边界）、Stryker（断言质量）。把精确命令写在规则旁边；无障碍和性能需要可访问 URL，没有就直接去掉该维度、别瞎编检查。把命令配成 `check:fast` / `check:task` / `check:full`。
5. **按耗时分层放置检查**：类型、lint、密钥放编辑循环（秒级）；相关测试与改动行覆盖率放任务结束（90 秒内）；其余放 Review 或 CI，且尽量只扫 diff。
6. **指向约束**：在 `AGENTS.md` 和 `CLAUDE.md` 补一行，要求 Agent 读 `CONSTRAINTS.md` 且绝不准降低标准凑绿灯。
7. **立即验证**：对当前分支跑一遍约束；用户不认同的失败项当场修正，别留着没人理的假门禁。

## 子命令

- `/addy-constraints check` — 对当前分支执行现有约束并汇报。
- `/addy-constraints guard` — 检查 diff 是否偷偷降低标准（调低阈值、跳过/删测试、新增忽略注释、未完成桩代码、新增例外）。
- `/addy-constraints ratchet` — 将今天实测值锁定为不准跌破的新底线。
