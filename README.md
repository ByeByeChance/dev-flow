# Dev Flow · 研发工作流编排平台

> 一个 AI 驱动的研发工作流编排系统。连接 Git 仓库与团队协作平台，在安全不变量约束下自动完成代码审查、合并审批、需求核对、数据沉淀与定向通知，将研发流程中的异步等待转化为异步决策。

---

## 产品定位

**Dev Flow** 是一个通用型研发工作流编排平台，解决以下团队普遍存在的问题：

- **代码合并靠人工协调**：MR/PR 创建后依赖即时通讯工具逐一通知审核人，缺乏统一的中转与追踪机制
- **多环境推进依赖开发者记忆**：dev → test → prod 的分支推进需人工发起，跨环境漏合频发
- **审批流与研发流割裂**：协作平台上的审批通过后需手动操作 Git/CI，两套系统之间没有自动化衔接
- **跨平台运营数据散落**：业务数据分布在多个外部平台，运营需逐一登录各后台查看
- **日报依赖人工汇总**：格式不统一、时效性差

**核心价值主张**：在 AI 禁止自主执行高风险操作的安全约束下，将协作平台的消息卡片作为唯一的审批与通知界面，让研发管理者在卡片上完成决策，其余环节由编排引擎自动衔接。

---

## 架构原则

1. **Modular Monolith + Contract-First**：模块仅通过 `contracts`（TypeScript interface + Zod DTO）通信，单进程运维成本低，将来提取独立服务仅需添加 HTTP Adapter
2. **Policy-Mechanism Separation**：可变业务规则集中到规则中心，代码路径只查询"是否允许"，不内联规则判断
3. **Port-Adapter Isolation**：协作平台 / Git 平台 / AI / Database 全部通过端口（Port）抽象隔离
4. **Architectural Invariants**：AI 禁止自主合并、关键分支硬上限代码级兜底等安全约束作为系统级不变量编码

---

## 快速开始

```bash
pnpm install
pnpm dev          # 启动 Fastify 后端 + Next.js 前端
pnpm test         # 全量测试
pnpm typecheck    # 类型检查
```

> 详细设计文档见 `docs/design/`。

---

## 仓库结构

```
dev-flow/
├── README.md
├── CLAUDE.md                     # 开发宪法（架构铁律 + 工作模式 + Agent 规范）
├── .env.example                  # 环境变量模板
├── .codex/agency-agents/         # Agent 角色定义
│   ├── senior-architect.md       #   资深架构师
│   ├── senior-backend.md         #   资深后端开发
│   ├── senior-frontend.md        #   资深前端开发
│   ├── senior-qa.md              #   资深测试工程师
│   ├── senior-reviewer.md        #   资深代码审核专家
│   ├── senior-pm.md              #   资深产品经理
│   └── devops.md                 #   DevOps 工程师
├── docs/
│   ├── design/                   # 设计文档（长期维护）
│   │   ├── 00-项目总览.md
│   │   ├── 01-架构设计.md
│   │   ├── 02-技术选型.md
│   │   ├── 03-目录与工程规范.md
│   │   ├── 04-模块契约草案.md
│   │   ├── 05-落地路线.md
│   │   ├── 06-测试策略与方案.md   #   分层测试策略 + 各模块方案 + 红线专项
│   │   ├── 07-风险评估与缓解.md   #   12 项风险登记 + 缓解措施 + 热力图
│   │   ├── adr/                  #   架构决策记录
│   │   │   ├── 0001-初始架构决策.md
│   │   │   ├── 0002-钉钉平台适配策略.md
│   │   │   ├── 0003-环境分支隔离策略.md
│   │   │   └── 0004-卡片审批回调与可配门禁代合.md
│   │   └── specs/                #   功能规格文档
│   ├── dev/                      # 开发指南
│   │   └── 本地开发环境.md
│   ├── ops/                      # 运维手册
│   │   ├── 部署指南.md
│   │   └── 真实联调排查清单.md
│   └── worklog/                  # 工作记录（防上下文丢失）
│       ├── README.md             #   上下文恢复入口
│       ├── TODO.md               #   全局待办视图
│       ├── daily/                #   工作日志（YYYY-MM-DD.md）
│       └── stages/               #   阶段总结
├── notes/                        # 过程产物（调研/草稿）
├── packages/                     # 各模块（monorepo）
│   ├── contracts/          # 共享契约层（Zod schema + TS interface）
│   ├── policy/             # 规则中心
│   ├── shadow/             # 隔离合并模拟 ⭐
│   ├── review/             # AI 审查引擎 ⭐
│   ├── git-adapter/        # Git 平台 Adapter
│   ├── dingtalk-bot/       # 协作平台通知 ⭐
│   ├── dingtalk-approval/  # 审批流对接
│   ├── dingtalk-org/       # 组织架构同步
│   ├── patrol/             # 漏合巡检
│   ├── report/             # 报告渲染
│   └── databoard/          # 数据看板 + AI 日报
├── app/                       # Fastify 主入口 + 编排器 + Composition Root
├── web/                       # Next.js 前端（审核工作台 + 数据看板 + 规则管理）
└── deploy/                    # Docker Compose + 部署脚本
```

## 文档索引

| 文档                               | 用途                                                                   |
| ---------------------------------- | ---------------------------------------------------------------------- |
| `CLAUDE.md`                        | 开发宪法——架构铁律、工作模式、Agent 规范、经验教训（**每次开工必读**） |
| `.codex/agency-agents/`            | Agent 角色定义——7 个专业角色分工                                       |
| `docs/design/00-项目总览.md`       | 产品定位、目标用户、核心能力与差异化                                   |
| `docs/design/01-架构设计.md`       | 架构范式、模块地图、依赖规则、架构不变量                               |
| `docs/design/02-技术选型.md`       | 技术选型基线、备选方案评估、风险缓解                                   |
| `docs/design/03-目录与工程规范.md` | 仓库结构、命名约定、编码标准、测试策略                                 |
| `docs/design/04-模块契约草案.md`   | DTO 定义与模块端口接口规范                                             |
| `docs/design/05-落地路线.md`       | 分阶段交付路线图与验收标准                                             |
| `docs/design/06-测试策略与方案.md` | 分层测试策略、各模块方案、红线专项测试                                 |
| `docs/design/07-风险评估与缓解.md` | 12 项风险登记、缓解措施、各阶段热力图                                  |
| `docs/design/adr/`                 | 架构决策记录（ADR）——关键决策及理由                                    |
| `docs/dev/本地开发环境.md`         | 本地开发环境搭建与常见问题                                             |
| `docs/ops/部署指南.md`             | Docker Compose 部署、环境变量、备份恢复                                |
| `docs/ops/真实联调排查清单.md`     | 钉钉/Git/AI 真实环境联调逐项检查                                       |
| `docs/worklog/TODO.md`             | 全局待办视图——当前进行中与待办                                         |
| `docs/worklog/daily/`              | 工作日志——每天做了什么                                                 |
