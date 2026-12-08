# `/addy-review` 中文说明

> 对应英文原版：[SKILL.md](SKILL.md)（底层调用 `code-review-and-quality` 技能）

对当前变更（暂存区或最近提交）执行五维 Code Review：

1. **正确性（Correctness）** — 是否符合规格？边界条件处理了吗？测试充分吗？
2. **可读性（Readability）** — 命名清晰吗？控制流直白吗？结构合理吗？
3. **架构（Architecture）** — 符合现有模式吗？模块边界干净吗？抽象层级合适吗？
4. **安全（Security）** — 输入校验、密钥安全、权限检查到位吗？（配合 `security-and-hardening`）
5. **性能（Performance）** — 有没有 N+1 查询或无界操作？（配合 `performance-optimization`）

所有发现按 **Critical / Required / Optional / Nit** 分级，输出带 `file:line` 定位和具体修复建议的结构化评审报告。
