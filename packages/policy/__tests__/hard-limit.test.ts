import { describe, it, expect } from 'vitest';
import type { MergePath, PolicyDecision } from 'contracts';
import { enforceHardLimits } from '../src/hard-limit.js';

function makeDecision(autoMergeEnabled: boolean): PolicyDecision {
  return {
    tier: 'strict',
    scoreGate: 85,
    onBelowGate: 'reject',
    autoMerge: {
      enabled: autoMergeEnabled,
      gates: {
        requireNoConflict: true,
        requireScore: true,
        minScore: 90,
        requireNotDegraded: true,
        requirePredecessorMerged: true,
      },
    },
    reviewers: ['lead-reviewer'],
    slaMinutes: 30,
    notifyChannels: ['dingtalk_card', 'email'],
  };
}

describe('hard-limit', () => {
  // 1. feat->prod forces autoMerge.enabled=false
  it('feat->prod forces autoMerge.enabled=false', () => {
    const decision = makeDecision(true);
    const result = enforceHardLimits(decision, 'feat->prod' as MergePath);

    expect(result.autoMerge.enabled).toBe(false);
  });

  // 2. prod->master forces autoMerge.enabled=false
  it('prod->master forces autoMerge.enabled=false', () => {
    const decision = makeDecision(true);
    const result = enforceHardLimits(decision, 'prod->master' as MergePath);

    expect(result.autoMerge.enabled).toBe(false);
  });

  // 3. feat->dev does NOT have hard limit applied
  it('feat->dev does NOT have hard limit applied', () => {
    const decision = makeDecision(true);
    const result = enforceHardLimits(decision, 'feat->dev' as MergePath);

    expect(result.autoMerge.enabled).toBe(true);
  });

  // 4. feat->test does NOT have hard limit applied
  it('feat->test does NOT have hard limit applied', () => {
    const decision = makeDecision(true);
    const result = enforceHardLimits(decision, 'feat->test' as MergePath);

    expect(result.autoMerge.enabled).toBe(true);
  });

  // 5. other fields preserved through hard limit
  it('other fields preserved through hard limit', () => {
    const decision = makeDecision(true);
    const result = enforceHardLimits(decision, 'feat->prod' as MergePath);

    // autoMerge.enabled should be forced to false
    expect(result.autoMerge.enabled).toBe(false);

    // All other fields should be preserved
    expect(result.tier).toBe('strict');
    expect(result.scoreGate).toBe(85);
    expect(result.onBelowGate).toBe('reject');
    expect(result.autoMerge.gates.requireNoConflict).toBe(true);
    expect(result.autoMerge.gates.requireScore).toBe(true);
    expect(result.autoMerge.gates.minScore).toBe(90);
    expect(result.autoMerge.gates.requireNotDegraded).toBe(true);
    expect(result.autoMerge.gates.requirePredecessorMerged).toBe(true);
    expect(result.reviewers).toEqual(['lead-reviewer']);
    expect(result.slaMinutes).toBe(30);
    expect(result.notifyChannels).toEqual(['dingtalk_card', 'email']);
  });
});
