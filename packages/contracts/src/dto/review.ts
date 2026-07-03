import { z } from 'zod';

export const RiskLevelSchema = z.enum(['low', 'medium', 'high']);
export type RiskLevel = z.infer<typeof RiskLevelSchema>;

export const ReviewTierSchema = z.enum(['light', 'standard', 'strict', 'archive']);
export type ReviewTier = z.infer<typeof ReviewTierSchema>;

export const IssueSchema = z.object({
  category: z.enum(['quality', 'security', 'logic', 'conflict']),
  severity: RiskLevelSchema,
  file: z.string().nullable(),
  line: z.number().nullable(),
  message: z.string(),
  suggestion: z.string().nullable(),
  reason: z.string().nullable(),
  impact: z.string().nullable(),
});
export type Issue = z.infer<typeof IssueSchema>;

export const ReviewReportSchema = z.object({
  intentId: z.string(),
  tier: ReviewTierSchema,
  riskLevel: RiskLevelSchema,
  /** 综合评分 0-100 */
  score: z.number().min(0).max(100),
  issues: z.array(IssueSchema),
  /** 冲突解决建议 */
  conflictAdvice: z.array(z.string()),
  /** 与需求描述的匹配度 */
  requirementMatch: z.string().nullable(),
  /** 执行摘要 */
  summary: z.string(),
  /** AI 快速通过信号（仅建议 — 不触发自动合并） */
  fastPassSuggested: z.boolean(),
  modelUsed: z.string(),
  createdAt: z.date(),
});
export type ReviewReport = z.infer<typeof ReviewReportSchema>;
