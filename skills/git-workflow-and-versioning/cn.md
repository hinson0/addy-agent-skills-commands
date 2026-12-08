# git-workflow-and-versioning 中文导读

> 精炼中文导读（提炼要点，非逐字翻译）；完整英文原版见：[SKILL.md](SKILL.md)

## 一句话定位

用主干开发、小步原子提交、Worktree 隔离、结构化变更摘要与语义化发版，把 AI 高速产出的代码管得清晰、可审、可回滚。

## 何时使用 / 何时不用

- **何时使用**：所有代码变更场景——日常提交、建/合分支、解冲突、把凌乱工作树拆成干净原子提交、提/审 PR、多 Agent 并行开发、发版定版本号、打 Tag 或写 Changelog；即使只是针对贴出的 diff 写提交信息或变更日志，也应遵循本规范。
- **何时不用**：纯只读调研、不涉及任何代码改动、分支操作或发版决策的讨论。

## 核心流程与步骤

1. **主干开发与短命分支（默认 Trunk-Based）**
   - 保持 `main` 随时可部署；按 `feature/<desc>`、`fix/<desc>`、`chore/<desc>`、`refactor/<desc>` 开短命分支，**1–3 天内合并**并删除（仅稳定发布期允许 release branch）；未完成功能用 Feature Flag 而非长寿分支。
   - 多 Agent 并行开发时用 `git worktree add -b <branch> <path>` 为每个任务开独立目录，避免切换冲突，收尾后合并并 `git worktree remove` 清理。
2. **存档点节奏（Save Point Pattern）**
   - 每完成一个独立增量就走 `实现切片 → 跑测试 → 验证 → 提交`，切忌攒一大坨再碰运气。
   - 一旦改动跑偏，立刻 `git reset --hard HEAD` 回到上一个已验证存档点，单次最大损失不超过一个切片。
3. **原子提交、关注点分离与体量控制**
   - 每次提交只做一件逻辑事；目标体量约 `~100` 行（单逻辑最多 `~300` 行，超过 `~1000` 行必须拆分）。
   - **严格拆分关注点**：格式化、代码重构、新功能分提交（最好分 PR），绝不混在同一提交里。
   - 提交信息格式为 `<type>: <short description>`（`feat`/`fix`/`refactor`/`test`/`docs`/`chore`），正文说明 **why** 而非复述 diff。
4. **提交前卫生与变更摘要**
   - 每次提交前按序检查：`git diff --staged` 核对改动 → 密钥扫描（`git diff --staged -i -G'password|secret|api_key|token' --name-only`）→ 跑测试、Lint 与类型检查（建议用 `lint-staged` + `husky` 固化）。
   - 改动后输出结构化 **Change Summary**：列出 `CHANGES MADE`、`THINGS I DIDN'T TOUCH (intentionally)`（证明未擅自扩大范围）与 `POTENTIAL CONCERNS`。
5. **发布与版本契约（有外部消费者时）**
   - 严格按 SemVer `MAJOR.MINOR.PATCH` 升版：破坏性变更升 `MAJOR`（拿不准就按破坏性算，防止误伤依赖方），兼容新增升 `MINOR`，兼容修复升 `PATCH`。
   - 用附注标签 `git tag -a vX.Y.Z -m "..."` 锚定不可变发布点，版本号统一从 Tag 派生，避免多处手改脱节。
   - 维护面向人类的 Changelog：按 `Added / Changed / Fixed / Deprecated / Removed / Security` 分组、最新置顶、写用户影响而非内部实现，并**随代码改动同步落笔**而非发版时翻历史硬凑。

## 关键原则与红线

- **Git 排障利器**：回归排查用 `git bisect`，追溯单行用 `git blame`，按关键词查历史用 `git log --grep`。
- **生成文件与 `.gitignore`**：仅提交项目约定的生成物（如 `package-lock.json`、Prisma migrations）；`.gitignore` 必须覆盖 `node_modules/`、`dist/`、`.next/`、`.env`、`.env.local`、`*.pem` 与非共享 IDE 配置。
- **核心红线**：
  - 长期堆积未提交改动，或提交信息只写 `fix` / `update` / `misc`。
  - 格式化或重构与业务行为改动混在同一提交。
  - 无 `.gitignore`，或误将密钥、依赖目录、构建产物提交入库。
  - 长寿分支长期偏离 `main`，或对共享分支执行 `force-push`。
  - 在 `MINOR` / `PATCH` 版本中偷渡破坏性变更（无视 Hyrum's Law）。
  - 发版不打 Tag、版本号与 Tag 不一致，或直接把原始 `git log` 倾倒当 Changelog。

### 验收自检

- [ ] 每次提交只做一件逻辑事、不含密钥与混杂的格式化改动，且提交前测试通过
- [ ] 提交信息遵循 `<type>: <short description>` 并解释修改原因，`.gitignore` 配置完整
- [ ] 发版版本号与改动匹配（破坏性 → `MAJOR`、兼容新增 → `MINOR`、兼容修复 → `PATCH`）
- [ ] 发布已打附注 Tag 且版本号从 Tag 派生，Changelog 按用户影响同步落笔

## 相关文件 / 联动技能

- `references/shared/agent-first-clis.md`：机器消费 Git status/diff/log 时的稳定输出格式与安全边界。
- 联动技能：`code-review-and-quality`（超大改动拆分策略）、`api-and-interface-design`（Hyrum's Law 与接口兼容边界）、`deprecation-and-migration`（破坏性变更的迁移说明与废弃窗口）、`shipping-and-launch`（实际发布上线流程）。
