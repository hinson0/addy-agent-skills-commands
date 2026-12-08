# `/addy-test` 中文说明

> 对应英文原版：[SKILL.md](SKILL.md)（底层调用 `test-driven-development` 技能）

执行 TDD 红 → 绿 → 重构流程；修 Bug / Review 缺陷时采用 Prove-It 模式（先复现红灯再修）。

## 新功能

1. 先写描述预期行为的测试（必须失败 / RED）
2. 写最小实现让测试通过（GREEN）
3. 在绿灯保护下重构代码

## 修 Bug / 修 Review 缺陷（Prove-It 模式）

1. 先写一个能复现该 Bug 的测试（必须失败）
2. 跑一遍确认测试真的失败
3. 实现修复
4. 确认该测试变绿
5. 跑全量测试防止回归

涉及浏览器交互问题时，同时调用 `browser-testing-with-devtools` 配合 Chrome DevTools MCP 实测验证。
