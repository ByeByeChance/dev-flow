import { z } from 'zod';
import { ReviewTierSchema } from './review.js';
import type { MergePath } from './merge.js';

export const AutoMergePolicySchema = z.object({
  /** 系统是否可代表人工执行合并（需事先策略授权） */
  enabled: z.boolean(),
  /** 必须同时满足的所有门禁条件 */
  gates: z.object({
    requireNoConflict: z.boolean(),
    requireScore: z.boolean(),
    minScore: z.number().min(0).max(100).optional(),
    requireNotDegraded: z.boolean(),
    requirePredecessorMerged: z.boolean(),
  }),
});
export type AutoMergePolicy = z.infer<typeof AutoMergePolicySchema>;

export const PolicyDecisionSchema = z.object({
  /** 应用的评审等级 */
  tier: ReviewTierSchema,
  /** 评分门禁阈值 */
  scoreGate: z.number().min(0).max(100),
  /** 评分低于阈值时的行为 */
  onBelowGate: z.enum(['reject', 'force_human', 'notify_only']),
  autoMerge: AutoMergePolicySchema,
  /** 指定评审人（轮转/负载均衡结果） */
  reviewers: z.array(z.string()),
  /** SLA 提醒间隔，单位分钟 */
  slaMinutes: z.number().nullable(),
  /** 通知渠道 */
  notifyChannels: z.array(z.enum(['dingtalk_card', 'dingtalk_markdown', 'email'])),
});
export type PolicyDecision = z.infer<typeof PolicyDecisionSchema>;

/**
 * Merge paths that are hard-limited: auto-merge is always disabled,
 * regardless of any YAML configuration or policy rules.
 *
 * These paths require explicit human authorization with the 'human:' prefix.
 * This is the single source of truth — policy AND git-adapter BOTH derive
 * their hard-limit checks from this constant.
 *
 * @see docs/dev/经验教训参考.md 陷阱4 — hard limit branch names must NOT be
 *      hand-written in multiple places.
 */
export const HARD_LIMIT_PATHS: readonly MergePath[] = ['feat->prod', 'prod->master'] as const;

/**
 * Returns true if the given MergePath is subject to the hard-limit invariant.
 * All callers that need to check whether a path forbids auto-merging MUST
 * call this function rather than inlining the comparison.
 */
export function isHardLimitedPath(path: MergePath): boolean {
  return (HARD_LIMIT_PATHS as readonly string[]).includes(path);
}
