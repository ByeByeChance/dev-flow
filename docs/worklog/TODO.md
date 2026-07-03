# TODO · 工作计划

> 全局待办视图。开工认领（标 🚧 进行中）、收工勾选（✅）。
> 详细进度见 `docs/design/05-落地路线.md`，每日明细见 `docs/worklog/daily/`。

最后更新：2026-07-03（Phase 0 基础搭建完成，进入 Phase 1）

---

## ✅ 已完成

### 项目初始化

- [x] 设计文档 v1 起草（`docs/design/` 6 篇 + `adr/0001`）
- [x] 开发宪法 `CLAUDE.md`（20 条铁律，含 transfer-station 经验教训）
- [x] Agent 角色框架搭建（`.codex/agency-agents/` 7 个角色）
- [x] 工作记录体系建立（`docs/worklog/` README + TODO）
- [x] 设计文档全面完善（测试方案 + 验收标准 + 风险评估 + 实施细节 + ADR 补充）
- [x] 支撑文档创建（dev/ops 指南、.env.example、notes/）

### Phase 0 · 基础搭建

- [x] Monorepo 骨架（`pnpm-workspace.yaml` + `turbo.json` + `tsconfig.base.json`）
- [x] `packages/contracts/` — Zod schema + TypeScript 接口（含完整 DTO + Ports + Errors + Events）
- [x] 其余 `packages/*/` — 11 个包脚手架（各含 `package.json`、`tsconfig.json`、`src/index.ts`）
- [x] `app/` — Fastify 入口骨架 + Composition Root + Orchestrator 骨架
- [x] `web/` — Next.js 15 项目骨架
- [x] 工程工具链（ESLint flat config + Prettier + Vitest workspace + lefthook pre-commit hooks）
- [x] `deploy/` — Dockerfile（多阶段构建）+ docker-compose.yml
- [x] Phase 0 验收：`pnpm install && pnpm typecheck && pnpm lint && pnpm test` 全绿 ✅

---

## 🚧 进行中

**Phase 1 · 核心流水线闭环** — 详见 `docs/design/05-落地路线.md` Phase 1

---

## ⬜ 待办

### Phase 1 · 核心流水线闭环（按构建顺序）

- [ ] 1.0 `contracts` — 全量 DTO + Port 接口 + 领域异常 + 领域事件
- [ ] 1.1 `policy` — YamlPolicyProvider + 硬上限第一道兜底
- [ ] 1.2 `shadow` — GitShadowRunner（本地 bare 镜像 merge 模拟）
- [ ] 1.3 `review` — AIReviewProvider（LLM 抽象 + 降级 + 安全收敛）
- [ ] 1.4 `git-adapter` — Git 平台 Webhook 解析 + REST API 封装（硬上限第二道兜底）
- [ ] 1.5 `report` — 通知卡片/Markdown/HTML 渲染（XSS 防护）
- [ ] 1.6 `dingtalk-bot` — 钉钉机器人（卡片推送 + 回调 + Webhook 验证）
- [ ] 1.7 `app` — Orchestrator（薄）+ Composition Root + Fastify 路由

### Phase 2 · 审批集成与可观测性

- [ ] `dingtalk-approval` — 钉钉 OA 审批流集成
- [ ] `dingtalk-org` — 钉钉通讯录同步
- [ ] `patrol` — 漏合检测 + 归档提醒（BullMQ cron）
- [ ] `databoard` — 数据看板 + AI 日报 + 异常预警
- [ ] 运维便利功能（SLA 提醒/审核人轮值/增量审查/指令双向操作）

### Phase 3 · 平台化与规模化

- [ ] `web` 前端完善（审核工作台 + 策略编辑器 + 回顾报告）
- [ ] 多 Git 平台适配器（GitHub、Gitee 等）
- [ ] 多语言仓库支持（Java、Go、Python）
- [ ] 服务提取验证（shadow/review/dingtalk-bot 之一独立成 HTTP 服务）
- [ ] Push 前本地评审（可选 pre-push hook）

### 基础设施升级（真实部署前）

- [ ] `PgRepository` — 替换 InMemoryRepository（PostgreSQL + Drizzle ORM）
- [ ] `RedisDispatcher` — 替换 InlineTaskDispatcher（Redis + BullMQ）
- [ ] Webhook 后台处理改走 BullMQ 队列
- [ ] BullMQ cron 接入 patrol 定时任务

---

## 📌 已知技术债 / 待澄清

- [ ] 确认钉钉开放平台 SDK 版本与 API 权限申请状态
- [ ] 确认钉钉卡片回调鉴权方式（token / 签名 / 其他）
- [ ] 确认目标 Git 平台（GitLab / GitHub / Gitee）及 API 版本
- [ ] 确认 AI 提供商（Claude API / Dify / 其他）及可用模型
- [ ] 确认部署环境（内网 / 公网 / 混合）及网络可达性要求
- [ ] 钉钉机器人 Webhook 回调 URL 的公网可达性（内网部署需 ngrok 或反代）

---

## 👉 下次开工

1. 读 `CLAUDE.md` + 本文件 + 最近 `daily/` 日志
2. 确认当前阶段：Phase 1
3. 下一步动作：Phase 1.0 — contracts 全量 DTO + Port 接口 + 领域异常 + 领域事件
