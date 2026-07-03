# CLAUDE.md · Dev Flow

> 每次新会话自动加载。铁的规矩放这里；详细参考见对应文档。

---

## 一、架构铁律（不可破）

1. **契约优先 + 单向依赖**：`packages/*` 只 import `contracts`，禁止互相 import。CI 用 ESLint `import/no-restricted-paths` 强制执行。
2. **模块化单体 + 可服务化接缝**：单进程运行，跨模块只传 Zod DTO。将来提服务只加 HTTP Adapter，调用方不变。
3. **Port-Adapter 隔离**：Git 平台/钉钉/AI/PostgreSQL/Redis 全在接口后。默认实现即生产级，测试用 fake 注入。
4. **策略与机制分离**：可变业务规则进 `policy`，代码只查询"是否允许"。编排器不内联规则判断。
5. **安全红线（代码级兜底）**：AI 不自动合并（编排器无自动合并路径）+ 关键分支硬上限（`feat→prod`/`prod→master` 在 `git-adapter.mergeMR` 和 `policy` 双重强制）+ shadow 零 push + 全链路审计。
6. **单栈 TypeScript**：前后端共享 contracts 的 Zod schema → TS 类型推导链。

## 二、工作模式

- **先理解再动手**：先 Read 相关代码/文档，不凭印象回答。
- **设计→实现→测试→集成**：不跳步。每模块完成 = 契约对齐 + 实现 + 测试通过 + 接入 Composition Root。
- **加功能前过防臃肿自问**：规则/配置？→ policy。已有模块扩展？→ 进该模块。新触发入口？→ 加 TriggerSource。跨模块编排？→ 编排器策略对象。全新职责？→ 新建模块（必须先写 ADR）。
- **如实汇报**：收尾跑 `pnpm test && pnpm typecheck && pnpm lint`，报真实数字。区分"测试绿"≠"真实跑通"。

## 三、开工/收工固定动作

> 完整 Loop 流程见 `docs/worklog/LOOP-WORKFLOW.md`。

- **开工**：读 `TODO.md` + 最近 `daily/` + `05-落地路线.md` 进度区。
- **收工**：更新 `daily/`（做了什么+为什么+结果+踩坑）+ 更新 `TODO.md` + 路线进度区。落盘是收工动作的一部分。

## 四、Agent 协作

角色定义见 `.codex/agency-agents/`（8 个角色：Software Architect / Backend Developer / Frontend Developer / Code Reviewer / DevOps Engineer / QA Engineer / Product Manager / Security Reviewer）。

复杂任务派发子 Agent 独立执行 → 主线程集成验证（测试+契约对齐）。代码完成必须经 Code Reviewer 审查。

## 五、质量门禁

```bash
pnpm test && pnpm typecheck && pnpm lint
```

**零失败方可进入下一阶段。无例外。**

## 六、常见踩坑（详见 `docs/dev/经验教训参考.md`）

最易犯：① `.env` 污染测试隔离 ② 硬上限检查忘 strip 前缀（`DT_TEST_prod` ≠ `prod`）③ 跨模块 import ④ `mergeMR` 位置参数错位 ⑤ 给 contracts 接口加方法后忘同步 fake。

## 七、速查

| 想了解                                 | 去                         |
| -------------------------------------- | -------------------------- |
| 项目定位/架构/选型/契约/路线/测试/风险 | `docs/design/`             |
| 架构决策及理由                         | `docs/design/adr/`         |
| 当前任务状态                           | `docs/worklog/TODO.md`     |
| 今天/昨天做了什么                      | `docs/worklog/daily/`      |
| 踩坑大全                               | `docs/dev/经验教训参考.md` |
| 本地环境/调试                          | `docs/dev/本地开发环境.md` |
| 部署/联调排查                          | `docs/ops/`                |
| Agent 角色                             | `.codex/agency-agents/`    |
