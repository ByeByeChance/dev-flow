// DTOs
export * from './dto/merge.js';
export * from './dto/shadow.js';
export * from './dto/review.js';
export * from './dto/policy.js';
export * from './dto/requirement.js';
export * from './dto/notify.js';
export * from './dto/lifecycle.js';

// Ports
export type { TriggerSource } from './ports/trigger.js';
export type { PolicyProvider } from './ports/policy.js';
export type { ShadowRunner } from './ports/shadow.js';
export type { ReviewProvider } from './ports/review.js';
export type { GitPlatformPort } from './ports/git-platform.js';
export type { Notifier, CardAction, CardActionHandler } from './ports/notify.js';
export type { Repository } from './ports/repository.js';
export type { TaskDispatcher } from './ports/dispatcher.js';

// Errors
export {
  ShadowMergeError,
  ReviewProviderError,
  GitPlatformApiError,
  HardLimitViolationError,
  DingTalkApiError,
} from './errors.js';

// Events
export type {
  DomainEvent,
  ShadowCompleted,
  ReviewCompleted,
  DecisionMade,
  MergeExecuted,
} from './events.js';
