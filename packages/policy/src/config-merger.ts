import type { MergePath } from 'contracts';
import type { PathPolicyConfig, PartialPathPolicyConfig } from './config-schema.js';
import type { LoadedConfig } from './config-loader.js';

function fillDefaults(
  partial: PartialPathPolicyConfig,
  defaults: PathPolicyConfig,
): PathPolicyConfig {
  return {
    tier: partial.tier ?? defaults.tier,
    scoreGate: partial.scoreGate ?? defaults.scoreGate,
    onBelowGate: partial.onBelowGate ?? defaults.onBelowGate,
    autoMerge: {
      enabled: partial.autoMerge?.enabled ?? defaults.autoMerge.enabled,
      gates: {
        requireNoConflict:
          partial.autoMerge?.gates?.requireNoConflict ?? defaults.autoMerge.gates.requireNoConflict,
        requireScore:
          partial.autoMerge?.gates?.requireScore ?? defaults.autoMerge.gates.requireScore,
        minScore: partial.autoMerge?.gates?.minScore ?? defaults.autoMerge.gates.minScore,
        requireNotDegraded:
          partial.autoMerge?.gates?.requireNotDegraded ??
          defaults.autoMerge.gates.requireNotDegraded,
        requirePredecessorMerged:
          partial.autoMerge?.gates?.requirePredecessorMerged ??
          defaults.autoMerge.gates.requirePredecessorMerged,
      },
    },
    reviewers: partial.reviewers ?? defaults.reviewers,
    slaMinutes: partial.slaMinutes ?? defaults.slaMinutes,
    notifyChannels: partial.notifyChannels ?? defaults.notifyChannels,
  };
}

export interface ResolvedPathPolicy {
  pathConfig: PathPolicyConfig;
  repo: string;
}

export interface ResolvedConfig {
  default: LoadedConfig['default'];
  repoOverrides: LoadedConfig['repoOverrides'];
}

export function resolveEffectivePolicy(
  config: ResolvedConfig,
  repo: string,
  path: MergePath,
): ResolvedPathPolicy {
  // Build the full default path config from defaults block
  const defaultFullConfig = fillDefaults(
    config.default.paths?.[path] ?? {},
    config.default.defaults as PathPolicyConfig,
  );

  // Apply repo override if exists
  const repoOverride = config.repoOverrides[repo];
  if (!repoOverride) {
    return { pathConfig: defaultFullConfig, repo };
  }

  const repoFullDefaults = repoOverride.defaults
    ? fillDefaults(repoOverride.defaults, defaultFullConfig)
    : defaultFullConfig;

  const repoPathPartial = repoOverride.paths?.[path] ?? {};
  const repoPathConfig = fillDefaults(repoPathPartial, repoFullDefaults);

  return { pathConfig: repoPathConfig, repo };
}

export function getRepoCommands(config: ResolvedConfig, repo: string): Record<string, string> {
  const defaultCommands = config.default.commands ?? {};
  const repoCommands = config.repoOverrides[repo]?.commands ?? {};
  return { ...defaultCommands, ...repoCommands };
}

export function getRepoActors(
  config: ResolvedConfig,
  repo: string,
): { actors: string[]; allowAllActors: boolean } {
  const repoConfig = config.repoOverrides[repo];
  const allowAll = repoConfig?.allowAllActors ?? config.default.allowAllActors ?? true;
  const actors = repoConfig?.actors ?? config.default.actors ?? [];
  return { actors, allowAllActors: allowAll };
}
