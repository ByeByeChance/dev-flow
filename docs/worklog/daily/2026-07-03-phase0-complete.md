# 工作日志 · 2026-07-03 · Phase 0 完成

> Phase 0 基础搭建全部完成。Monorepo 骨架、11 个 packages、app/web 骨架、工程工具链、部署配置全部就绪，质量门禁全绿。

---

## Phase 0 交付总结

### Monorepo 骨架

- `pnpm-workspace.yaml` — 定义 workspace 包（`packages/*` + `app` + `web`）
- `turbo.json` — Turborepo 任务编排（build / typecheck / lint / test）
- `tsconfig.base.json` — 共享 TypeScript 严格模式配置
- 根级 `package.json` — 统一脚本入口（`pnpm typecheck` / `pnpm lint` / `pnpm test`）

### 11 个 packages

| 包名              | 位置                          | 说明                                                                 |
| ----------------- | ----------------------------- | -------------------------------------------------------------------- |
| contracts         | `packages/contracts/`         | Zod schema + TypeScript 类型（含完整 DTO + Ports + Errors + Events） |
| policy            | `packages/policy/`            | 规则引擎（空壳占位）                                                 |
| shadow            | `packages/shadow/`            | 影子合并引擎（空壳占位）                                             |
| review            | `packages/review/`            | AI 评审引擎（空壳占位）                                              |
| git-adapter       | `packages/git-adapter/`       | Git 平台适配器（空壳占位）                                           |
| report            | `packages/report/`            | 报告渲染器（空壳占位）                                               |
| dingtalk-bot      | `packages/dingtalk-bot/`      | 钉钉机器人通知（空壳占位）                                           |
| dingtalk-approval | `packages/dingtalk-approval/` | 钉钉 OA 审批集成（空壳占位）                                         |
| dingtalk-org      | `packages/dingtalk-org/`      | 钉钉通讯录同步（空壳占位）                                           |
| patrol            | `packages/patrol/`            | 漏合检测/归档提醒（空壳占位）                                        |
| databoard         | `packages/databoard/`         | 数据看板/AI 日报（空壳占位）                                         |

### app/ — Fastify + Composition Root + Orchestrator 骨架

- Fastify 入口骨架，含热身路由和健康检查
- Composition Root（`buildApp()`）作为唯一装配点
- Orchestrator 骨架（薄编排层，空策略对象）

### web/ — Next.js 15 项目骨架

- Next.js 15 + React 19 + TypeScript
- 占位首页

### 工程工具链

- **ESLint flat config**：`eslint.config.mjs`，含 `@eslint/js` + `typescript-eslint` + `eslint-plugin-import` + `import/no-restricted-paths` 强制执行 `packages/*` 之间禁止互相 import 的依赖纪律
- **Prettier**：统一代码格式化配置
- **Vitest workspace**：`vitest.workspace.ts` 覆盖所有包
- **lefthook**：`lefthook.yml` 配置 pre-commit hooks（lint + typecheck）

### deploy/

- `Dockerfile` — 多阶段构建（builder → production）
- `docker-compose.yml` — PostgreSQL + Redis + app + web 服务编排

---

## 踩坑记录

1. **lefthook install 需要先 git init**：lefthook 依赖 `.git` 目录存在，空项目需先 `git init` 再 `pnpm lefthook install`。

2. **pnpm approve-builds 需要 package.json 配置**：`pnpm.onlyBuiltDependencies` 需在根 `package.json` 中声明需审批的原生依赖（如 `esbuild`、`@swc/core` 等），否则 `pnpm install` 会交互式阻塞。

3. **web tsconfig 的 rootDir 与 next.config.ts 位置冲突**：Next.js 要求 `next.config.ts` 在项目根目录，但 `tsconfig.json` 的 `rootDir` 默认为 `src/`，需显式覆盖 `compilerOptions.rootDir` 为 `"."` 避免 TS 报错。

4. **app 顶层 await 需要 `"type": "module"`**：Fastify 入口使用顶层 `await` 启动服务器，需在 `package.json` 中声明 `"type": "module"`，否则 Node.js 解析为 CommonJS 报语法错误。

5. **eslint-plugin-import 需要 eslint-import-resolver-typescript**：`import/no-restricted-paths` 依赖 TypeScript 路径解析，需安装 `eslint-import-resolver-typescript` 并在 ESLint 配置中声明 `import/resolver` 设置。

6. **子 Agent 派发纪律**：所有写文件操作必须通过派发子 Agent（Backend Developer / Frontend Developer）执行，主线程只做编排和验收，不直接写代码文件。这确保了每个包的一致性。

---

## 验收结果

| 检查项           | 结果                                      |
| ---------------- | ----------------------------------------- |
| `pnpm install`   | ✅ 成功，零错误                           |
| `pnpm typecheck` | ✅ 通过（14/14 包）                       |
| `pnpm lint`      | ✅ 通过（14/14 包，0 errors, 0 warnings） |
| `pnpm test`      | ✅ 通过（13/13 测试，均为占位 echo 测试） |

---

## 下一步

**Phase 1.0** — contracts 全量 DTO + Port 接口 + 领域异常 + 领域事件

参考：`docs/design/05-落地路线.md` Phase 1
