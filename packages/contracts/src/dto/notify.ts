import { z } from 'zod';
import { RiskLevelSchema } from './review.js';

export const NotifyTargetSchema = z.object({
  /** 平台用户标识 */
  userId: z.string().nullable(),
  email: z.string().nullable(),
});
export type NotifyTarget = z.infer<typeof NotifyTargetSchema>;

export const NotifyCardSchema = z.object({
  title: z.string(),
  riskLevel: RiskLevelSchema,
  summary: z.string(),
  /** 跳转至详细报告页面的深链 */
  reportUrl: z.string(),
  /** 跳转至 Git 平台 MR 的深链 */
  gitUrl: z.string(),
  /** 可选需求元数据 */
  requirement: z
    .object({
      name: z.string().nullable(),
      assignee: z.string().nullable(),
    })
    .nullable(),
  /** 评审发现摘要列表（用于卡片展示） */
  findings: z
    .array(
      z.object({
        severity: RiskLevelSchema,
        file: z.string().nullable(),
        line: z.number().nullable(),
        message: z.string(),
        /** 预构造的行级深链 */
        url: z.string().nullable(),
      }),
    )
    .optional(),
  /** 卡片操作按钮 */
  actions: z.array(z.enum(['approve', 'reject', 'detail'])),
});
export type NotifyCard = z.infer<typeof NotifyCardSchema>;

export const NotifyResultSchema = z.object({
  delivered: z.boolean(),
  channel: z.string(),
  error: z.string().nullable(),
});
export type NotifyResult = z.infer<typeof NotifyResultSchema>;
