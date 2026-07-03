import { z } from 'zod';

export const BlameInfoSchema = z.object({
  file: z.string(),
  line: z.number(),
  author: z.string(),
  commit: z.string(),
  side: z.enum(['source', 'target']),
});
export type BlameInfo = z.infer<typeof BlameInfoSchema>;

export const ConflictInfoSchema = z.object({
  file: z.string(),
  hunks: z.array(z.record(z.unknown())),
  blames: z.array(BlameInfoSchema),
});
export type ConflictInfo = z.infer<typeof ConflictInfoSchema>;

export const DiffFileSchema = z.object({
  path: z.string(),
  changeType: z.enum(['added', 'modified', 'deleted', 'renamed']),
  additions: z.number(),
  deletions: z.number(),
  patch: z.string().nullable(),
});
export type DiffFile = z.infer<typeof DiffFileSchema>;

export const ShadowResultSchema = z.object({
  /** 关联的合并意图 ID */
  intentId: z.string(),
  /** 是否存在合并冲突 */
  hasConflict: z.boolean(),
  conflicts: z.array(ConflictInfoSchema),
  diffFiles: z.array(DiffFileSchema),
  totalAdditions: z.number(),
  totalDeletions: z.number(),
  /** 合并基 commit SHA */
  mergeBase: z.string(),
  finishedAt: z.date(),
});
export type ShadowResult = z.infer<typeof ShadowResultSchema>;
