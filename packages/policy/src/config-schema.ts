import { z } from 'zod';
import { MergePathSchema } from 'contracts';

export const AutoMergeGateConfigSchema = z.object({
  requireNoConflict: z.boolean(),
  requireScore: z.boolean(),
  minScore: z.number().min(0).max(100).nullable().optional(),
  requireNotDegraded: z.boolean(),
  requirePredecessorMerged: z.boolean(),
});

export const AutoMergeConfigSchema = z.object({
  enabled: z.boolean(),
  gates: AutoMergeGateConfigSchema,
});

export const PathPolicyConfigSchema = z.object({
  tier: z.enum(['light', 'standard', 'strict', 'archive']),
  scoreGate: z.number().min(0).max(100),
  onBelowGate: z.enum(['reject', 'force_human', 'notify_only']),
  autoMerge: AutoMergeConfigSchema,
  reviewers: z.array(z.string()),
  slaMinutes: z.number().nullable(),
  notifyChannels: z.array(z.enum(['dingtalk_card', 'dingtalk_markdown', 'email'])),
});

export const PartialAutoMergeGateConfigSchema = AutoMergeGateConfigSchema.partial();
export const PartialAutoMergeConfigSchema = z.object({
  enabled: z.boolean().optional(),
  gates: PartialAutoMergeGateConfigSchema.optional(),
});

export const PartialPathPolicyConfigSchema = PathPolicyConfigSchema.extend({
  autoMerge: PartialAutoMergeConfigSchema.optional(),
}).partial();

export const PolicyConfigSchema = z.object({
  repo: z.string().optional(),
  description: z.string().optional(),
  defaults: PartialPathPolicyConfigSchema.optional(),
  paths: z.record(MergePathSchema, PartialPathPolicyConfigSchema),
  commands: z.record(z.string(), MergePathSchema).optional(),
  actors: z.array(z.string()).optional(),
  allowAllActors: z.boolean().optional(),
  slaMinutes: z.number().nullable().optional(),
});

export type PolicyConfig = z.infer<typeof PolicyConfigSchema>;
export type PathPolicyConfig = z.infer<typeof PathPolicyConfigSchema>;
export type PartialPathPolicyConfig = z.infer<typeof PartialPathPolicyConfigSchema>;
