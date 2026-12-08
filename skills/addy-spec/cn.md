# `/addy-spec` 中文说明

> 对应英文原版：[SKILL.md](SKILL.md)（底层调用 `spec-driven-development` 技能）

启动规格驱动开发：写代码前先产出结构化规格说明。

## 流程判断

先检查项目根目录是否已存在 `SPEC.md`，以此决定走哪条分支：

### 新建规格（无 `SPEC.md`，或本次需求与现有 `SPEC.md` 无关）

先弄清用户想做什么，围绕以下 4 点澄清：
1. 目标与目标用户
2. 核心功能与验收标准
3. 技术栈偏好与约束
4. 已知边界（始终要做的、必须先问的、严禁做的）

随后生成覆盖 6 大核心板块的结构化规格：目标（objective）、命令（commands）、项目结构（project structure）、代码风格（code style）、测试策略（testing strategy）与边界（boundaries）。

如果需求打包了多个可独立测试的能力，先按技能的 Phase 0 提出能力地图（模块 ID、依赖方向、构建顺序），待确认后再按依赖顺序逐个写规格。

保存到项目根目录 `SPEC.md`，经用户确认后再继续。

### 增量规格（已存在 `SPEC.md`，本次是对其内容的变更）

**不要覆盖原 `SPEC.md`**——按技能的 Spec Evolution 章节写一份只涵盖本次变更的增量规格（如 `SPEC-<change-slug>.md`），经用户确认后再继续。
