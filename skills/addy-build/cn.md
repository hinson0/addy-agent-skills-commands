# `/addy-build` 中文说明

> 对应英文原版：[SKILL.md](SKILL.md)（底层联合调用 `incremental-implementation` + `test-driven-development` 技能）

增量切片 + TDD 写代码：构建、测试、验证、单独提交。加 `auto` 可在一次审批后跑完全部计划任务。

## 模式

- **`/addy-build`**（默认单任务）：实现下一个待办任务后停止（稳妥、一次一片）。
- **`/addy-build auto`**（或 `all`）：必要时先生成计划，拿一次明确批准后连续跑完所有任务（每一步仍严格走 TDD + 单独提交，只是省去任务间的人工点确认）。

## 默认模式：单个任务

挑出计划中下一个待办任务：
1. 读该任务的验收标准
2. 加载相关上下文（现有代码、模式、类型）
3. 先写预期行为的失败测试（RED）
4. 写最小代码让测试通过（GREEN）
5. 跑全量测试检查回归
6. 跑构建验证编译
7. 用清晰的提交信息单独 commit
8. 标记该任务完成并停止

## 自动模式：跑完全部计划（`/addy-build auto`）

1. **必须先有规格**：只认根目录 `SPEC.md`、增量规格 `SPEC-<change>.md`、`docs/SPEC.md` 或 `spec/` 下的文件（README 不算）。没有就停下让用户先跑 `/addy-spec`。
2. **确认干净基线**：跑 `git status --porcelain`，若存在规划文件之外的未提交改动，先停下询问怎么处理，避免提交混入无关改动。
3. **按需生成计划**：无 `tasks/plan.md` 时调用 `planning-and-task-breakdown` 生成，并在顶部记上 `Source spec: <path>`；已有计划但 `Source spec:` 不匹配时停下询问。
4. **唯一人工关卡**：展示完整计划并等待明确同意（如 "approve" / "go" / "yes"；含糊表态不算批准）。若刚生成了 `tasks/plan.md`，先单独提交一次。
5. **按依赖顺序执行全部任务**：每个任务完整走 `RED → GREEN → 回归 → 构建 → 仅暂存本任务文件单独提交 → 标记完成`（严禁盲目 `git add -A`）。
6. **遇到以下情况立即停下问用户**：
   - 测试或构建失败且无明显修法 → 转 `debugging-and-error-recovery`
   - 规格含糊或需要未涵盖的决策
   - 高危/不可逆操作（权限、破坏性数据迁移、支付、删除、部署、密钥等） → 转 `doubt-driven-development` 拿明确签字
   - 阻塞解除后重新执行 `/addy-build auto` 即可续跑。
7. **收尾总结**：列出完成任务、新增测试、提交记录以及跳过或需关注事项。

任一步骤失败均转 `debugging-and-error-recovery`。
