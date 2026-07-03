# Loop 工作流规范

> Dev Flow 项目的自驱动执行规范。定义了从开工到收工的完整闭环流程。
> 配套文件：`CLAUDE.md`（铁律）、`TODO.md`（任务）、`05-落地路线.md`（阶段计划）。

---

## 一、核心概念

Loop 工作流 = **每次会话是一个迭代周期**，在周期内完成"恢复状态 → 执行任务 → 质量验证 → 收工落盘"的闭环。

```
┌─────────────────────────────────────────────────────┐
│                  一个 Loop 周期                       │
│                                                     │
│  ① 开工恢复                  ② 确定任务              │
│  读 TODO + daily             看 TODO.md 🚧           │
│  + 路线进度                                         │
│         │                         │                 │
│         └─────────┬───────────────┘                 │
│                   ▼                                 │
│           ③ 执行任务                                 │
│           按需派发 Agent                             │
│           设计→实现→测试→集成                         │
│                   │                                 │
│                   ▼                                 │
│           ④ 质量验证                                 │
│           test + typecheck + lint                   │
│           派发 Code Reviewer                        │
│                   │                                 │
│                   ▼                                 │
│           ⑤ 收工落盘                                 │
│           更新 daily + TODO + 路线                   │
│                                                     │
│   → 下一个 Loop 从 ① 开始 ←                          │
└─────────────────────────────────────────────────────┘
```

---

## 二、触发方式

用户通过简单指令触发 Loop：

| 指令 | 行为 | 说明 |
|------|------|------|
| `开始` / `开始 Phase N` | 从指定阶段开始执行 | 跳过已完成的任务 |
| `继续` / `接着干` | 从 TODO.md 当前 🚧 任务继续 | 最常用的日常指令 |
| `做 [模块名]` | 只做指定的那个模块 | 不自动推进到下一任务 |
| `今天做什么？` | 只汇报当前进度，不执行 | 状态同步 |

---

## 三、详细流程

### 第 1 步：开工恢复状态

每次新会话开始，**必须先读以下 3 个文件**恢复状态（不信任跨会话记忆）：

```
1. docs/worklog/TODO.md          ← 全局待办（✅已完成 / 🚧进行中 / ⬜待办）
2. docs/worklog/daily/ 最近一篇    ← 昨天做了什么、做到哪了
3. docs/design/05-落地路线.md     ← 当前阶段、验收标准、整体进度
```

恢复完成后，向用户汇报：
```
📋 当前状态：
  阶段：Phase 0 - 基础搭建
  进度：设计文档 ✅ | Agent 框架 ✅ | Monorepo 骨架 ⬜
  下一步：搭建 pnpm workspace + contracts 空壳
  预计：创建 15+ 个文件，验收标准 6 项
```

### 第 2 步：确定任务范围

从 TODO.md 取当前 🚧 的任务（或认领下一个 ⬜）。

**任务粒度规则**：
- 一个模块（如 `contracts` 全量 DTO 定义）= 一个 Loop 周期
- 一次 bug 修复 = 一个 Loop 周期
- 一篇 ADR 编写 = 一个 Loop 周期
- 如果任务太大（预估 >2 小时），在 TODO.md 中拆成子任务

### 第 3 步：执行任务

按 CLAUDE.md §二 的工作模式执行：

```
设计（如需 spec/plan）  ← 主 Agent 做
  ↓
实现（派发子 Agent 写文件）  ← 必须派发！
  ↓
测试（派发 QA Agent 写测试）  ← 必须派发！
  ↓
集成（主 Agent 验证装配）  ← 主 Agent 做
```

#### 3.1 核心规则：涉及文件写入必须派发子 Agent

**主 Agent（我）的职责**：规划、协调、读文件做决策、验证集成结果、跑质量门禁。
**子 Agent 的职责**：执行文件写入——写代码、写测试、写文档、写配置。

**为什么？** 子 Agent 拥有独立上下文窗口。如果主 Agent 自己写文件，每个文件的内容都会进入主 Agent 上下文，几轮迭代后上下文就被代码文件占满，无力做规划和协调。

```
主 Agent 上下文（保持精简）              子 Agent 上下文（用完即释放）
┌──────────────────────┐              ┌──────────────────────┐
│ CLAUDE.md            │              │ 用户需求             │
│ TODO.md              │              │ contracts 接口定义    │
│ 路线进度              │   派发→      │ 参考实现代码          │
│ 架构设计文档          │   ←返回      │ 要修改/新建的文件     │
│ 测试结果汇总          │              │ 写完的代码文件        │
│                      │              │ 写完的测试文件        │
│  精简！始终精简！      │              │  用完丢弃！           │
└──────────────────────┘              └──────────────────────┘
```

**派发规则**：

| 有文件写入 → 必须派发 | 无文件写入 → 主 Agent 自己做 |
|---------------------|---------------------------|
| 编写模块实现代码 | 阅读文档恢复状态 |
| 编写测试代码 | 跑 `pnpm test` 验证结果 |
| 编写/修改配置文件 | 设计决策（规划、ADR） |
| 编写文档 | 读代码做分析判断 |
| 所有需要 Write/Edit 工具的任务 | 集成验证和装配 |

#### 3.2 Agent 派发表

| 任务类型 | 派发 Agent | 可并行？ |
|---------|-----------|---------|
| 架构设计/ADR | Software Architect | 不可并行（影响全局） |
| 后端模块实现（写 packages/*/src/） | Backend Developer | 可与其他后端模块并行 |
| 前端页面/组件（写 web/） | Frontend Developer | 可与后端并行 |
| 测试编写（写 __tests__/） | QA Engineer | 等实现完成后派发 |
| 代码审查 | Code Reviewer | 实现+测试完成后必须派发 |
| 基础设施/部署配置 | DevOps Engineer | Phase 0 做一次 |
| 需求澄清/Spec | Product Manager | 新功能定义时 |
| 安全审计 | Security Reviewer | 阶段关卡前 |

#### 3.3 主 Agent 集成验证

子 Agent 返回后，主 Agent 做：
1. **契约对齐检查**：实现是否符合 contracts 接口？跨模块是否只传 DTO？
2. **依赖纪律检查**：`packages/*/package.json` 是否只依赖 contracts？
3. **质量门禁**：`pnpm test && pnpm typecheck && pnpm lint`
4. **红线回归**：已有红线测试仍全绿？
| 安全审计 | Security Reviewer | 阶段关卡前 |

**并行示例**（Phase 1 的 7 个模块）：

```
可并行轨道：contracts → policy ←┐
                               ├→ review →  app（串行收口）
            contracts → shadow ←┘

            contracts → git-adapter ←┐
            contracts → report ←─────┤
                                     ├→ dingtalk-bot → app（串行收口）
            contracts → (dingtalk-*) ←┘
```

### 第 4 步：质量验证

```
pnpm test        ← 全量测试通过
pnpm typecheck   ← 零类型错误
pnpm lint        ← 零 lint 违规
```

然后派发 Code Reviewer Agent 审查。

**红线专项检查**（阶段关卡时必做）：

| 检查项 | 验证方式 |
|--------|---------|
| AI 路径无自动合并 | 编排器代码搜索 `mergeMR` 调用，确认只从审批路径来 |
| 硬上限双重兜底 | policy + git-adapter 各有专门测试 |
| shadow 零 push | 搜索 `push`/`pushRemote` 关键词 |
| 跨模块 import 为零 | ESLint `import/no-restricted-paths` 检查 |

### 第 5 步：收工落盘

**这是收工动作的一部分，不可跳过。**

#### 5.1 更新日报

追加到 `docs/worklog/daily/YYYY-MM-DD.md`：

```markdown
## 任务：contracts 全量 DTO 定义

### 做了什么
- MergeIntent / ShadowResult / ReviewReport 等 7 个 DTO 的 Zod schema
- 9 个 Port 接口（TriggerSource / ShadowRunner / ReviewProvider ...）
- 5 个领域异常类 + 4 个领域事件

### 为什么
- 硬上限真相源放在 contracts/hard-limits.ts，policy 和 git-adapter 共用

### 结果
- pnpm test: 25 passed / pnpm typecheck: 通过 / pnpm lint: 通过

### 踩的坑
- Zod 4.x 的 z.record(z.unknown()) 语法与文档略有出入
```

#### 5.2 更新 TODO.md

```markdown
- [x] contracts — 7 DTO + 9 Port + 异常 + 事件 ✅
- [ ] policy — YamlPolicyProvider 🚧  ← 新标
```

#### 5.3 更新路线进度区

修改 `docs/design/05-落地路线.md` 的进展跟踪表。

#### 5.4 留给下次开工

在 TODO.md 底部写下：

```markdown
## 👉 下次开工
1. 当前 🚧 任务：policy 模块
2. 下一步：YamlPolicyProvider + 硬上限第一道兜底
3. 注意：YAML 解析库的选择需要确认
```

---

## 四、跨会话衔接

```
Session 1 收工                     Session 2 开工
┌──────────────┐                  ┌──────────────┐
│ daily/07-03  │ ────读取────→   │ 恢复完整上下文 │
│ TODO.md 🚧   │                  │ 确认当前任务   │
│ 路线进度区    │                  │ 开始执行       │
│ 下次开工提示  │                  │               │
└──────────────┘                  └──────────────┘
```

**关键原则**：Session 2 不需要 Session 1 的记忆。所有信息都在落盘文件中。

---

## 五、中断与恢复

| 场景 | 处理方式 |
|------|---------|
| 任务进行中被中断 | 当前进度写到 daily，TODO 保持 🚧，下次从断点继续 |
| 发现 bug 需要先修 | 原任务保持 🚧，bug 修复作为独立子任务插入 |
| 外部依赖阻塞（等 API 权限等） | 标 ⛔ 暂缓 + 写清楚复工条件 |
| 用户改变方向 | 当前任务收尾落盘，新方向标为新 🚧 |
| 长期暂停后恢复 | 完整走开工三步读，比短期暂停多花时间理解上下文 |

---

## 六、文件职责速查

| 文件 | 职责 | 更新频率 |
|------|------|---------|
| `CLAUDE.md` | 铁律（不改的规矩） | 几乎不变 |
| `LOOP-WORKFLOW.md`（本文档） | 怎么干活 | 几乎不变 |
| `TODO.md` | 当前任务状态（✅/🚧/⬜/⛔） | 每次收工 |
| `daily/YYYY-MM-DD.md` | 每天做了什么 | 每完成一步 |
| `stages/stage-N-*.md` | 阶段复盘 | 每阶段收尾 |
| `05-落地路线.md` 进度区 | 整体进度 | 每次收工 |
| `adr/*.md` | 架构决策 | 做决策时 |
| `specs/*.md` | 功能规格 | 新功能定义时 |
