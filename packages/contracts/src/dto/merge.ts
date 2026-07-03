import { z } from 'zod';

export const MergePathSchema = z.enum([
  'feat->dev',
  'feat->test',
  'feat->prod',
  'prod->master',
]);
export type MergePath = z.infer<typeof MergePathSchema>;

export const TriggerKindSchema = z.enum([
  'gitlab_mr',
  'dingtalk_approval',
  'dingtalk_command',
]);
export type TriggerKind = z.infer<typeof TriggerKindSchema>;

export const MergeIntentSchema = z.object({
  /** 幂等键，用于去重 */
  intentId: z.string(),
  /** 仓库标识，如 'frontend/web-app' */
  repo: z.string(),
  /** 源分支，如 'feat/ID6946276' */
  sourceBranch: z.string(),
  /** 目标分支（逻辑分支名，不含环境前缀） */
  targetBranch: z.string(),
  path: MergePathSchema,
  trigger: TriggerKindSchema,
  /** 从分支命名约定解析出的需求 ID */
  requirementId: z.string().nullable(),
  /** 发起人身份（平台 userId 或 Git 用户名） */
  actor: z.string().nullable(),
  /** 原始事件载荷，保留用于审计追踪 */
  raw: z.record(z.unknown()),
  createdAt: z.date(),
});
export type MergeIntent = z.infer<typeof MergeIntentSchema>;
