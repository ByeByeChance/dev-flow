import type { MergeIntent } from '../dto/merge.js';
import type { ShadowResult } from '../dto/shadow.js';
import type { ReviewReport, ReviewTier } from '../dto/review.js';
import type { RequirementContext } from '../dto/requirement.js';

export interface ReviewProvider {
  review(
    intent: MergeIntent,
    shadow: ShadowResult,
    requirement: RequirementContext | null,
    tier: ReviewTier,
  ): Promise<ReviewReport>;

  reviewIncremental?(
    intent: MergeIntent,
    shadow: ShadowResult,
    prev: ReviewReport,
  ): Promise<ReviewReport>;
}
