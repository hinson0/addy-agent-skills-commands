# `/addy-ship` 中文说明

> 对应英文原版：[SKILL.md](SKILL.md)（底层调用 `shipping-and-launch` 技能 + 并行 3 子代理）

上线前门禁编排器：并行拉起 3 个专项子代理审查当前变更，汇总出 **GO / NO-GO** 决议与强制回滚方案。

## Phase A — 并行扇出（单回合同时拉起 3 个子代理）

通过 `invoke_subagent` 按 `TypeName` **并发**派出（不可串行）：
1. **`code-reviewer`** — 五维代码审查（正确性、可读性、架构、安全、性能）
2. **`security-auditor`** — 漏洞与威胁建模审计（OWASP Top 10、密钥、鉴权、依赖 CVE）
3. **`test-engineer`** — 测试覆盖分析（主路径、边界、错误路径、并发缺口）

约束：子代理彼此隔离、互不委派；若宿主不支持子代理，则在主上下文依次执行后合并。

## Phase B — 主上下文汇总

主代理综合三份报告与直接核查项：代码质量、安全（Critical/High 升级为上线阻断）、性能、无障碍、基础设施（环境变量/迁移/监控/开关）、文档（README/ADR/changelog）。

## Phase C — 决议与回滚方案

输出统一模板：`Ship Decision: GO | NO-GO`、Blockers、Recommended fixes、Acknowledged risks、**强制 Rollback plan**（触发条件 / 精确回滚步骤 / RTO）以及三份完整专项报告。

## 核心规则

- 三个子代理必须并行、禁止互调；
- 做出任何 `GO` 决定前必须有回滚方案；
- 任一子代理报 Critical 默认 `NO-GO`（除非用户明确签字担责）；
- **仅当同时满足**「改动 ≤2 文件、diff <50 行、且不碰鉴权/支付/数据访问/配置环境变量」时才可跳过并行扇出。
