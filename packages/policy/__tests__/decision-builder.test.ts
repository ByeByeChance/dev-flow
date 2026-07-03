import { describe, it, expect } from 'vitest';
import type { ShadowResult } from 'contracts';
import { buildPolicyDecision, adjustForShadow } from '../src/decision-builder.js';
import type { PathPolicyConfig } from '../src/config-schema.js';

function makeFullConfig(): PathPolicyConfig {
  return {
    tier: 'standard',
    scoreGate: 75,
    onBelowGate: 'force_human',
    autoMerge: {
      enabled: true,
      gates: {
        requireNoConflict: true,
        requireScore: true,
        minScore: 80,
        requireNotDegraded: true,
        requirePredecessorMerged: true,
      },
    },
    reviewers: ['reviewer-1', 'reviewer-2'],
    slaMinutes: 60,
    notifyChannels: ['dingtalk_card'],
  };
}

function makeShadowResult(hasConflict: boolean): ShadowResult {
  return {
    intentId: 'intent-001',
    hasConflict,
    conflicts: hasConflict
      ? [
          {
            file: 'src/index.ts',
            hunks: [],
            blames: [
              {
                file: 'src/index.ts',
                line: 10,
                author: 'dev1',
                commit: 'abc123',
                side: 'source',
              },
            ],
          },
        ]
      : [],
    diffFiles: [
      {
        path: 'src/index.ts',
        changeType: 'modified',
        additions: 5,
        deletions: 2,
        patch: null,
      },
    ],
    totalAdditions: 5,
    totalDeletions: 2,
    mergeBase: 'def456',
    finishedAt: new Date(),
  };
}

describe('decision-builder', () => {
  // 1. builds complete PolicyDecision from full config
  it('builds complete PolicyDecision from full config', () => {
    const config = makeFullConfig();
    const decision = buildPolicyDecision(config);

    expect(decision.tier).toBe('standard');
    expect(decision.scoreGate).toBe(75);
    expect(decision.onBelowGate).toBe('force_human');
    expect(decision.autoMerge.enabled).toBe(true);
    expect(decision.autoMerge.gates.requireNoConflict).toBe(true);
    expect(decision.autoMerge.gates.requireScore).toBe(true);
    expect(decision.autoMerge.gates.minScore).toBe(80);
    expect(decision.autoMerge.gates.requireNotDegraded).toBe(true);
    expect(decision.autoMerge.gates.requirePredecessorMerged).toBe(true);
    expect(decision.reviewers).toEqual(['reviewer-1', 'reviewer-2']);
    expect(decision.slaMinutes).toBe(60);
    expect(decision.notifyChannels).toEqual(['dingtalk_card']);
  });

  // 2. shadow conflict disables autoMerge when requireNoConflict gate is on
  it('shadow conflict disables autoMerge when requireNoConflict gate is on', () => {
    const config = makeFullConfig();
    const decision = buildPolicyDecision(config);
    const shadow = makeShadowResult(true);

    const result = adjustForShadow(decision, shadow);
    expect(result.autoMerge.enabled).toBe(false);
  });

  // 3. shadow conflict does NOT disable autoMerge when requireNoConflict gate is off
  it('shadow conflict does NOT disable autoMerge when requireNoConflict gate is off', () => {
    const config: PathPolicyConfig = {
      ...makeFullConfig(),
      autoMerge: {
        enabled: true,
        gates: {
          requireNoConflict: false,
          requireScore: true,
          minScore: 80,
          requireNotDegraded: true,
          requirePredecessorMerged: true,
        },
      },
    };
    const decision = buildPolicyDecision(config);
    const shadow = makeShadowResult(true);

    const result = adjustForShadow(decision, shadow);
    expect(result.autoMerge.enabled).toBe(true);
  });

  // 4. missing shadow returns config-only decision
  it('missing shadow returns config-only decision', () => {
    // adjustForShadow is only called when shadow is provided.
    // This test verifies that buildPolicyDecision alone returns the config
    const config = makeFullConfig();
    const decision = buildPolicyDecision(config);
    expect(decision.autoMerge.enabled).toBe(true);
    expect(decision.tier).toBe('standard');
  });

  // 5. empty reviewers array preserved
  it('empty reviewers array preserved', () => {
    const config: PathPolicyConfig = {
      ...makeFullConfig(),
      reviewers: [],
    };
    const decision = buildPolicyDecision(config);
    expect(decision.reviewers).toEqual([]);
  });

  // 6. null slaMinutes preserved
  it('null slaMinutes preserved', () => {
    const config: PathPolicyConfig = {
      ...makeFullConfig(),
      slaMinutes: null,
    };
    const decision = buildPolicyDecision(config);
    expect(decision.slaMinutes).toBeNull();
  });
});
