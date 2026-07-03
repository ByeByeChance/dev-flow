import type { RiskLevel } from './dto/review.js';

export interface DomainEvent {
  eventId: string;
  eventType: string;
  timestamp: Date;
  traceId: string;
}

export interface ShadowCompleted extends DomainEvent {
  eventType: 'shadow.completed';
  intentId: string;
  hasConflict: boolean;
}

export interface ReviewCompleted extends DomainEvent {
  eventType: 'review.completed';
  intentId: string;
  riskLevel: RiskLevel;
  score: number;
}

export interface DecisionMade extends DomainEvent {
  eventType: 'decision.made';
  intentId: string;
  approved: boolean;
  actor: string;
}

export interface MergeExecuted extends DomainEvent {
  eventType: 'merge.executed';
  intentId: string;
  mrId: string;
  actor: string;
}
