# performance-optimization 中文导读

> 精炼中文导读（提炼要点，非逐字翻译）；完整英文原版见：[SKILL.md](SKILL.md)

## 一句话定位

坚持“先量测、再定位、单点修复、同口径复测、防回退”的实证闭环，只优化被测量数据证实的真实瓶颈。

## 何时使用 / 何时不用

- **适用**：
  - 规格明确了加载预算或响应时间 SLA
  - 用户或监控反馈变慢、Core Web Vitals 不达标（Good 线：LCP ≤ 2.5s、INP ≤ 200ms、CLS ≤ 0.1）
  - 怀疑改动引入性能回退、处理大数据集/高流量，或被问及“为什么慢/怎么提速”（哪怕代码直接贴在对话里且修法看似显而易见）
- **不适用**：没有任何证据表明存在性能问题时的过早优化。

## 核心流程与步骤

核心 Web 指标参考线（Core Web Vitals）：

| 指标 | Good | Needs Improvement | Poor |
|---|---|---|---|
| **LCP**（最大内容绘制） | ≤ 2.5s | ≤ 4.0s | > 4.0s |
| **INP**（交互到下次绘制） | ≤ 200ms | ≤ 500ms | > 500ms |
| **CLS**（累计布局偏移） | ≤ 0.1 | ≤ 0.25 | > 0.25 |

严格按五步推进：**1. MEASURE → 2. IDENTIFY → 3. FIX → 4. VERIFY → 5. GUARD**

1. **Measure（建立基线）**
   - 结合 **Synthetic**（Lighthouse、Chrome DevTools Performance / MCP trace，适合复现与 CI 回归）与 **RUM**（`web-vitals`、CrUX，验证真实用户收益）；后端配合耗时日志、APM 与数据库查询耗时。
   - 按症状定位首查项：首屏慢查 bundle/TTFB/阻塞资源；交互卡查主线程 >50ms long tasks、重渲染与强制回流；单接口慢查 SQL/索引，全接口慢查连接池/CPU/内存，间歇慢查锁竞争/GC/外部依赖。
2. **Identify（锁定真实瓶颈）**：借瀑布图、Performance trace、SQL 日志、堆快照或 CPU profile 找出真凶，不靠猜测。
3. **Fix（只修 Step 2 认定的单点）**（具体修复范例按需打开 `references/optimization-patterns.md`）：
   - **后端**：消灭 N+1（改 join/include）；列表接口强制分页+稳定排序；索引优化必须先看 `EXPLAIN ANALYZE`（区分 `Seq Scan`、统计信息过时需跑 `ANALYZE`、`Sort` 节点；等值列在前、范围/排序列在后；低选择性用部分索引、前导通配符用 trigram/全文、函数列建表达式索引，并考量写入税）；连接池耗尽先查谁占着连接，保证 `instances × max` 不超库上限（无上限扩容改用 pgbouncer / RDS Proxy）；缓存只用于“生成贵且读远多于写”的数据，key 必含所有影响响应的维度（tenant、locale、权限、feature flag），明确失效策略、容忍陈旧窗口与热点防击穿，绝不缓存强一致数据（余额/权限/结账库存）。
   - **前端**：图片声明 `width`/`height`（防 CLS），LCP 图加 `fetchpriority="high"` + AVIF/WebP + `srcset`/`sizes`，首屏外用 `loading="lazy"` + `decoding="async"`；提取 render 内常量减少重渲染，`React.memo`/`useMemo` 仅用于 profile 证实昂贵的开销；靠路由级 code splitting 与 `Suspense` 控包体。
4. **Verify（留或撤）**
   - **同口径复测**（同命令、同冷热缓存、同预算），一次只测一个改动；重复采样确认收益**超过运行间噪声波动**而非仅看均值。
   - 决策硬规：超阈值且测试全绿 → **Keep**（commit 记录前后数据）；在噪声内（中性）/变差/任意测试变红 → **一律 Revert**。
   - **记录全部尝试（含已回滚方案）**至 PR 描述或 `PERF.md`（方案 / 基线→结果 / 结论 / 原因），避免死路被反复重试。
5. **Guard（防回退）**
   - 围绕用户真实感知的核心指标建双层防线：**Synthetic CI 预算门禁**（如 `bundlesize`、`npx --package=@lhci/cli lhci autorun`，参考预算 JS <200KB gzip、CSS <50KB、首屏图 <200KB、API p95 <200ms、Lighthouse ≥90）+ **RUM 线上告警**（盯 p75 变动与 `web-vitals` 归因，CrUX 作确认）。告警即回到 Step 1。

## 关键原则与红线

- **无数据不优化**：没基线、没前后数字对比的优化一律是红线。
- **“中性”即回滚**：测不出收益就立刻撤回，不为沉没成本背负永久维护债。
- **正确性一票否决**：跳过校验、缓存强一致数据、删掉关键 `await` 或修改/跳过测试换来的“提速”都是回归。
- **高频反模式红线**：不看执行计划瞎加索引、盲目调大连接池、缓存键漏掉租户/视角维度、无失效策略、遍地滥用 `React.memo`/`useMemo`、多个优化打包成一次无法归因的测量。
- **完结核对**：
  - 有前后具体测量数字、复测口径与基线一致、改善幅值超过运行噪声
  - 未跑赢基线的改动已回滚，且保留/回滚尝试均已记录在案
  - 新索引有前后执行计划并评估写成本；新缓存写明 key 维度与过期策略
  - 用户感知核心指标已设 CI 预算或线上监控，且全部既有测试通过

## 相关文件 / 联动技能

- 同目录参考：[references/optimization-patterns.md](references/optimization-patterns.md)（前后端常见瓶颈修复范例）、[references/shared/performance-checklist.md](references/shared/performance-checklist.md)（完整核对清单、请求合并、写策略与负缓存指南）。
