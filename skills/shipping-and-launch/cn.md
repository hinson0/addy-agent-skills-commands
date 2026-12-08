# shipping-and-launch 中文导读

> 精炼中文导读（提炼要点，非逐字翻译）；完整英文原版见：[SKILL.md](SKILL.md)

## 一句话定位

生产发布保障手册：通过六维上线前检查、Feature Flag 灰度放量、SLO 错误预算门禁与预置回滚预案，确保每次上线都**可逆、可观测、渐进式**。

## 何时使用 / 何时不用

- **何时使用**：新功能首次上生产、发布重大变更、数据或基础设施迁移、开启 Beta/内测，或任何带风险的生产部署（原则上涵盖所有生产发布）。
- **何时不用**：仅影响本地开发环境、纯文档微调，或尚未通过基础研发交付门槛（需先满足 `definition-of-done`）的未完成改动。

## 核心流程与步骤

1. **过完六维 Pre-Launch Checklist**
   - **Code Quality**：单测/集成/E2E 全通过、构建零 warning、lint 与类型检查绿灯、已 CR、清理上线前必解 TODO 与 `console.log`、异常处理覆盖预期故障。
   - **Security**：无密钥入库、对应生态依赖审计（`npm audit`/`pip-audit`/`cargo audit` 等）无 Critical/High、输入校验/鉴权/安全头/登录限流/明确 CORS 已配齐。
   - **Performance**：Core Web Vitals 处于 Good 区间、核心路径无 N+1、图片与 bundle 在预算内、关键查询具备索引与缓存。
   - **Accessibility**：键盘与读屏完整可用、对比度达 WCAG 2.1 AA（正文 4.5:1）、弹窗与动态内容焦点管理正确、axe-core/Lighthouse 无告警。
   - **Infrastructure**：生产环境变量、DB migration、DNS/SSL、CDN、日志与错误上报、health check 端点均就位。
   - **Documentation**：README、API 文档、ADR、Changelog 与用户文档同步更新。
2. **用 Feature Flag 解耦部署与发布**
   - 完整生命周期：`DEPLOY (flag OFF)` → 内部/Beta 开启 → `5% → 25% → 50% → 100%` 渐进放量 → 各阶段监控 → 全量后 **2 周内清理**开关与死代码。
   - 硬约束：每个 flag 必须指定 owner 与过期时间；严禁嵌套 flag；CI 必须同时测试开关 on/off 两种状态。
3. **执行分阶段发布（Staged Rollout）**
   - Staging 跑全量测试 + 核心流程手工冒烟 → 生产部署（flag OFF，验 health 与错误看板）→ 团队内测（观察 24h）→ 5% Canary（对比 baseline，观察 24–48h）→ 25% → 50% → 100% → 全量观察 1 周后回收 flag。
4. **按量化阈值做放量/暂停/回滚决策**
   - **Error rate**：基线 +10% 内推进；+10–100% 暂停排查；**>2x baseline 立即回滚**。
   - **P95 latency**：基线 +20% 内推进；+20–50% 暂停排查；**>50% 立即回滚**。
   - **Client JS errors**：无新类型推进；新错误 <0.1% 会话暂停；**>0.1% 立即回滚**。
   - **Business metrics**：持平或正向推进；下降 <5% 暂停观察；**下降 >5% 立即回滚**。
   - 出现用户投诉激增、数据完整性异常或安全漏洞时，同样无条件立即回滚。
5. **盯住三层监控与上线首小时核验**
   - 覆盖应用指标（错误率、p50/p95/p99、请求量、业务指标）、基础设施指标（CPU/内存、DB 连接池、磁盘、队列深度）与客户端指标（LCP/INP/CLS、JS 错误、端侧 API 错误）；前后端接入错误上报，且 500 响应绝不泄露内部错误详情。
   - 上线后首小时必查：health 返回 200 → 错误/延迟看板无回归 → 手工走通主流程 → 日志持续可读 → 回滚手段就绪（可行时做 dry run）。
6. **落实 Error Budget 门禁与 Rollback Plan**
   - **Error Budget 门禁**：剩余 >20% 正常发布；0–20% 仅允许慢速灰度、禁高危变更；**耗尽即冻结新功能**，全力修可靠性；Canary 期间高 burn rate 视同黄灯暂停。
   - **Rollback Plan（部署前书面落盘）**：写明触发条件、执行步骤（关 flag <1min / `git revert` 重部署 <5min / DB 回滚 <15min）、新写入数据处置策略与团队通知动作。

## 关键原则与红线

- **回滚是负责任的工程实践，带着故障硬撑才是失败**；即使是“简单改动”也值得配 kill switch。
- **看 burn rate，不只看瞬时错误率**：哪怕单个指标暂未踩红线，预算烧得比基线快就必须先 hold。
- **典型红线**：
  - 无回滚预案、无监控/错误上报直接上生产。
  - 跳过 staging 一次性 big-bang 发布，或周五下午强行上线。
  - 上线后第一小时无人盯盘；凭记忆手配生产环境。
  - 没有 owner 或过期时间的永久 Feature Flag。
  - Error budget 已耗尽仍照常推进功能发布。

## 相关文件 / 联动技能

- `references/shared/definition-of-done.md`：进入上线检查前每项变更须先满足的项目级 DoD。
- `references/shared/security-checklist.md`、`references/shared/performance-checklist.md`、`references/shared/accessibility-checklist.md`：安全、性能与无障碍上线前核对清单。
- `observability-and-instrumentation`：告警规则与挂钩 SLO 的监控阈值设计。
