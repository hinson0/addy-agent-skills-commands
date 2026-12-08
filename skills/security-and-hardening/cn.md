# security-and-hardening 中文导读

> 精炼中文导读（提炼要点，非逐字翻译）；完整英文原版见：[SKILL.md](SKILL.md)

## 一句话定位

安全优先（security-first）的 Web 与 AI 应用加固指南：将所有外部输入（含 LLM 输出与派生本地路径）视为不可信，通过先建模后加固与三层边界管控，系统性防御 OWASP Top 10、供应链投毒与隐私合规风险。

## 何时使用 / 何时不用

- **何时使用**：接收用户输入、文件上传、Webhook 或回调；实现认证、授权或 Session Cookie；存储或传输 PII、支付等敏感数据；集成第三方服务或 LLM/RAG 能力；审计依赖漏洞、评估新包供应链风险或处理 GDPR/CCPA 合规。
- **何时不用**：完全不触碰外部输入、敏感数据、依赖变更或文件系统破坏性操作的纯内部计算（注意：不要以“内部工具”或“只是原型”为由跳过真实风险面）。

## 核心流程与步骤

1. **先做 5 分钟威胁建模（Threat Model First）**
   - **划定信任边界**：HTTP 请求、表单、上传、Webhook、第三方 API、消息队列、**LLM 输出**，以及看似本地实则外部可控的进程命令行、环境变量、共享卷文件名与任务路径（信任随*写入者*而非传递渠道）。
   - **点名核心资产**：凭据、PII、支付数据、管理员动作、资金流转。
   - **按 STRIDE 快速扫一遍**：Spoofing（伪造）、Tampering（篡改）、Repudiation（抵赖）、Information disclosure（信息泄露）、Denial of service（拒绝服务）、Elevation of privilege（提权）。
   - **写滥用用例（Abuse Cases）**：为每个正常功能补一条“如何滥用”，并作为首条测试。
2. **严格执行三层边界制度**
   - **Always Do**：边界做 schema 校验；全参数化查询；靠框架自动转义防 XSS；外部通信全 HTTPS；密码用 bcrypt(≥12 rounds)/scrypt/argon2 哈希；配全安全头（CSP、HSTS、`X-Frame-Options`、`X-Content-Type-Options`）；Session Cookie 设 `httpOnly`、`secure`、`sameSite`（`lax`/`strict`）与 `maxAge`；发版前基于已提交 lockfile 跑包管理器原生 audit。
   - **Ask First（须人工审批）**：新增/改动认证流程、新增敏感数据类别、接入新外部服务、修改 CORS、新增文件上传、调整限流、授予高权限或角色。
   - **Never Do**：提交密钥、日志打印敏感信息、把前端校验当安全边界、关掉安全头、对用户输入用 `eval()`/`innerHTML`、在 `localStorage` 存认证 token、向用户暴露堆栈或内部错误。
3. **按高危控制面逐项加固**
   - **注入 / XSS / 越权**：严禁拼接 SQL/NoSQL/Shell；不可避免渲染原始 HTML 时须先过 allowlist sanitizer；每个受保护接口必查**授权**（对象级所有权，防 IDOR / A01:2025），不能只查登录态。
   - **输入校验与上传**：入口用 allowlist schema 校验并返回 `422`，下游只用解析后的强类型值；上传限制 MIME 与大小，必要时校验 magic bytes（扩展名不可信）。
   - **SSRF 防护**：用户可控 URL 须校验允许的 scheme/host，解析**全部** DNS 记录并拒绝私有/保留段（IPv4/IPv6、loopback、`169.254.169.254` 等），禁止重定向；高风险面绑定已解析 IP 防 DNS rebinding TOCTOU。
   - **派生路径破坏性操作（删除/移动/覆盖）**：解析 symlink 后须同时满足三条件——位于 allowlist root 下、至少低一级目录、操作前已核实所有权证据；不满足则记日志并中止，绝不回退到更宽默认路径。
   - **限流与密钥**：接口通用限流 + 认证端点严格限流（约 10 次/15 分钟），多实例或 serverless 必须使用共享存储；密钥仅来自环境变量，**一旦推送到远端立刻先轮换密钥，再清 Git 历史**。
   - **依赖与供应链**：定位唯一 lockfile 边界并锁定包管理器版本；首次安装先禁用或 fail-closed 拦截 install scripts，审阅源码后最小化放行并提交策略；发版前跑原生 audit 并按**可达性**分诊 Critical/High，禁止盲跑 `npm audit fix --force`；引入新包须结合维护状态、发布年龄、provenance 与签名校验（`npm audit signatures` / `pnpm audit signatures`）防 typosquatting。
   - **个人数据与隐私**：新增字段即分类（non-personal / PII / sensitive），仅按明确目的最小化采集、不进遥测，预设 TTL 与端到端删除路径（覆盖备份、缓存、索引与分析副本），支持导出/更正/删除权；向分析/广告/LLM 厂商发送 PII 须具备同意记录与 DPA。
   - **AI / LLM（OWASP LLM Top 10 2025）**：模型输出即不可信输入（LLM05）；system prompt 不是安全边界，权限必须在代码层强制执行（LLM01）；上下文禁放密钥、跨租户数据与完整 system prompt（LLM02/07）；工具参数逐项校验且破坏性操作需确认（LLM06）；限制 token、速率与递归深度（LLM10）；RAG 向量按租户隔离（LLM08）。
4. **签收核验**：逐项核对 `references/shared/security-checklist.md` 与 `SKILL.md` 文末 Verification 清单。

## 关键原则与红线

- **设计缺陷最难后补**：说不清信任边界就不算准备好加固（OWASP A06:2025 Insecure Design）。
- **识破高频借口**：“内部工具/原型以后再补”“audit 通过就安全”“先存着以后可能有用”“删号到时手动删”“合规归法务管”全属高危误区。
- **典型红线**：
  - CORS 配 `*` 同时开启 credentials；多实例前挂内存限流器。
  - 只检查路径格式就执行 delete/move/overwrite。
  - 同一安装边界存在多个竞争 lockfile，或全量批准依赖安装脚本。
  - “删除账号”仅翻软删标志，未真正清除存储、缓存与备份中的个人数据。

## 相关文件 / 联动技能

- `references/hardening-patterns.md`：各控制面具体代码范式、数据分类表与依赖分诊决策树（按需查阅）。
- `references/shared/security-checklist.md`：签收清单、OWASP 速查表、包管理器矩阵与安装脚本门禁。
- `observability-and-instrumentation`：遥测与日志剥离 PII 的运维侧约束。
- `debugging-and-error-recovery`：发生隐私或安全事故后的复盘（postmortem）流程。
