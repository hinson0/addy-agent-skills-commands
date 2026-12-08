# observability-and-instrumentation 中文导读

> 精炼中文导读（提炼要点，非逐字翻译）；完整英文原版见：[SKILL.md](SKILL.md)

## 一句话定位

在开发生产功能的同时植入结构化日志、指标、分布式追踪与症状告警，让系统行为从外部即可见、可排障，而不是上线出事后再“考古”。

## 何时使用 / 何时不用

- **适用**：
  - 开发任何将运行在生产环境的功能
  - 新增服务、接口、后台任务或外部依赖集成
  - 复盘线上事故时发现“看不出当时发生了什么”
  - 制定或评审告警规则；Review 包含 I/O、重试、队列或跨服务调用的 PR
- **不适用**：
  - 排查正在发生的线上故障 → 用 `debugging-and-error-recovery`
  - 性能剖析与慢查询优化 → 用 `performance-optimization`
  - 上线日监控核对与回滚触发 → 见 `shipping-and-launch`（本技能负责提供底层遥测）

## 核心流程与步骤

1. **先定义“正常”与值班问题清单**：动代码前先写下 2–4 个 on-call 会问的具体问题（如重试成功率、永久失败原因、第三方是否变慢）；每条埋点必须能回答其中一个问题。
2. **按问题选信号**：口诀——**Metrics 告诉你“出了事”（聚合频率/耗时），Traces 告诉你“卡在哪”（跨服务跳转），Logs 告诉你“为什么”（单次事件细节）**。
3. **结构化日志（Structured Logging）**
   - 只输出 JSON 事件（稳定 `event` 名 + 机器可查字段），严禁字符串拼接散文日志。
   - 严格区分级别：`error`（不变量破坏需介入）、`warn`（降级但已处理）、`info`（关键业务事件）、`debug`（生产默认关闭）。
   - **强制挂 Correlation ID**（在边界生成或接收 `x-request-id`，绑定到 child logger 并透传所有日志、span 与出站调用）。
   - **多入口写同一日志流必须显式打入口字段**：例如用 `entryPoint`（如 `'scheduler' | 'replay_endpoint' | 'cli'`，避开 ECS 保留前缀 `source.*`），在运行起点与 `requestId` 一并注入并跨队列/HTTP 边界透传，绝不在下游靠猜反推。
4. **指标（Metrics）**
   - 请求驱动接口与外部依赖打 **RED**（Rate / Errors / Duration）；队列、连接池、主机等资源打 **USE**（Utilization / Saturation / Errors）；推荐厂商中立的 OpenTelemetry Metrics API。
   - 延迟一律用 **Histogram** 看 p50/p95/p99，严禁用平均值掩盖长尾。
5. **分布式追踪（Distributed Tracing）**
   - 用 OpenTelemetry 自动埋点（`tracing.ts` 必须在应用最先导入），仅对关键内部业务步骤补手动 span 并附筛选属性；所有异步/HTTP/队列边界务必透传上下文；默认低比例头部采样，后端支持尾部采样时保留 100% 错误。
6. **告警与 Runbook**
   - **只对用户感知的“症状”告警**（错误率、p99 延迟、队列堆积年龄），CPU/内存等“原因”只放看板不寻呼。
   - 每条告警必守四规：可操作、必附 `docs/runbooks/` 排障手册（至少三行：含义 / 首查命令 / 升级路径，事故结案时顺手更新）、阈值与时长有 SLO/历史依据、只分 **page**（立刻处理）和 **ticket**（本周处理）两级。
7. **实测验证遥测本身**：在 staging 主动造错按 `requestId` 验 JSON 日志、发流量验指标标签、在 tracing UI 走通单请求无断 span、调低阈值实测触发新告警并验证 runbook 链接。

## 关键原则与红线

- **埋点与功能同行**：含重试、队列、外部调用的 PR 零遥测是红线，别等“跑通了再补”。
- **严防高基数爆炸（Cardinality Bomb）**：指标标签仅限小而固定的枚举集（`route` 模板、`status_class="5xx"`、`provider`）；**严禁把 `user_id`、email、`request_id`、完整 URL 或报错文案当指标标签**。
- **严防凭据与 PII 泄漏**：绝不记录密钥、Token、密码或完整请求体，字段须白名单放行（对齐 `security-and-hardening`）。
- **杜绝噪声告警**：每天响却无人处理的告警必须删掉或整改；避免按原因寻呼却漏监用户错误率。
- **验收硬标准**：在 staging 人为触发一次失败，必须能**仅凭遥测数据（不翻源码）**定位原因。

## 相关文件 / 联动技能

- 同目录参考：[references/shared/observability-checklist.md](references/shared/observability-checklist.md)（速查清单与上线前埋点门禁）。
- 联动技能：`security-and-hardening`（日志脱敏红线）、`debugging-and-error-recovery`、`performance-optimization`、`shipping-and-launch`。
