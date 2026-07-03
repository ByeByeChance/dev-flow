import type { PolicyDecision, ShadowResult } from 'contracts';
import type { PathPolicyConfig } from './config-schema.js';

export function buildPolicyDecision(config: PathPolicyConfig): PolicyDecision {
  return {
    tier: config.tier,
    scoreGate: config.scoreGate,
    onBelowGate: config.onBelowGate,
    autoMerge: {
      enabled: config.autoMerge.enabled,
      gates: {
        requireNoConflict: config.autoMerge.gates.requireNoConflict,
        requireScore: config.autoMerge.gates.requireScore,
        minScore: config.autoMerge.gates.minScore ?? undefined,
        requireNotDegraded: config.autoMerge.gates.requireNotDegraded,
        requirePredecessorMerged: config.autoMerge.gates.requirePredecessorMerged,
      },
    },
    reviewers: config.reviewers,
    slaMinutes: config.slaMinutes,
    notifyChannels: config.notifyChannels,
  };
}

export function adjustForShadow(decision: PolicyDecision, shadow: ShadowResult): PolicyDecision {
  if (shadow.hasConflict && decision.autoMerge.gates.requireNoConflict) {
    return {
      ...decision,
      autoMerge: {
        ...decision.autoMerge,
        enabled: false,
      },
    };
  }
  return decision;
}
