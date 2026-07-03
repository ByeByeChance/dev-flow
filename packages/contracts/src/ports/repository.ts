import type { MergeIntent } from '../dto/merge.js';
import type { ShadowResult } from '../dto/shadow.js';
import type { ReviewReport } from '../dto/review.js';
import type { ReviewState } from '../dto/lifecycle.js';

export interface Repository {
  isDuplicate(intentId: string): Promise<boolean>;
  saveIntent(intent: MergeIntent): Promise<void>;
  saveShadow(result: ShadowResult): Promise<void>;
  saveReport(report: ReviewReport): Promise<void>;
  getReport(intentId: string): Promise<ReviewReport | null>;
  transitionState(
    intentId: string,
    from: ReviewState,
    to: ReviewState,
    actor: string | null,
    reason?: string,
  ): Promise<void>;
  getState(intentId: string): Promise<ReviewState | null>;
}
