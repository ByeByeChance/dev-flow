import { isHardLimitedPath, type MergePath, type PolicyDecision } from 'contracts';

/**
 * Enforces the hard-limit invariant: feat->prod and prod->master paths
 * ALWAYS have autoMerge.enabled = false, regardless of any YAML configuration.
 *
 * This is the first line of defense. git-adapter provides the second.
 *
 * All other PolicyDecision fields (tier, scoreGate, reviewers, etc.) are
 * preserved intact — only autoMerge.enabled is overridden.
 */
export function enforceHardLimits(decision: PolicyDecision, path: MergePath): PolicyDecision {
  if (isHardLimitedPath(path)) {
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
