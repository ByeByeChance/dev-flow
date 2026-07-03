import { z } from 'zod';

export const ReviewStateSchema = z.enum([
  'received',
  'shadow_running',
  'reviewing',
  'reported',
  'awaiting_decision',
  'approved',
  'rejected',
  'merged',
  'failed',
]);
export type ReviewState = z.infer<typeof ReviewStateSchema>;
