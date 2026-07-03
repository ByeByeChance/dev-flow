import { z } from 'zod';

export const RequirementContextSchema = z.object({
  requirementId: z.string(),
  title: z.string().nullable(),
  description: z.string().nullable(),
  status: z.string().nullable(),
  assignee: z.string().nullable(),
  docUrl: z.string().nullable(),
  fetchedAt: z.date(),
});
export type RequirementContext = z.infer<typeof RequirementContextSchema>;
