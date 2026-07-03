import { describe, it, expect } from 'vitest';
import type { MergePath } from 'contracts';
import {
  resolveEffectivePolicy,
  getRepoCommands,
  getRepoActors,
  type ResolvedConfig,
} from '../src/config-merger.js';
import type { PolicyConfig, PathPolicyConfig } from '../src/config-schema.js';

function makeDefaultFullConfig(): PathPolicyConfig {
  return {
    tier: 'standard',
    scoreGate: 70,
    onBelowGate: 'force_human',
    autoMerge: {
      enabled: false,
      gates: {
        requireNoConflict: true,
        requireScore: true,
        minScore: 80,
        requireNotDegraded: true,
        requirePredecessorMerged: true,
      },
    },
    reviewers: [],
    slaMinutes: 120,
    notifyChannels: ['dingtalk_card'],
  };
}

function makeDefaultPolicyConfig(): PolicyConfig {
  return {
    defaults: {
      tier: 'standard',
      scoreGate: 70,
      onBelowGate: 'force_human',
      autoMerge: {
        enabled: false,
        gates: {
          requireNoConflict: true,
          requireScore: true,
          minScore: 80,
          requireNotDegraded: true,
          requirePredecessorMerged: true,
        },
      },
      reviewers: [],
      slaMinutes: 120,
      notifyChannels: ['dingtalk_card'],
    },
    paths: {
      'feat->dev': {
        tier: 'light',
        scoreGate: 60,
        onBelowGate: 'notify_only',
        autoMerge: {
          enabled: true,
          gates: {
            requireNoConflict: true,
            requireScore: false,
            requireNotDegraded: false,
            requirePredecessorMerged: false,
          },
        },
        slaMinutes: null,
        notifyChannels: ['dingtalk_card', 'dingtalk_markdown'],
      },
      'feat->test': {
        tier: 'standard',
        scoreGate: 70,
        onBelowGate: 'force_human',
        autoMerge: {
          enabled: false,
          gates: {
            requireNoConflict: true,
            requireScore: true,
            minScore: 75,
            requireNotDegraded: true,
            requirePredecessorMerged: true,
          },
        },
        slaMinutes: 60,
        notifyChannels: ['dingtalk_card'],
      },
      'feat->prod': {
        tier: 'strict',
        scoreGate: 85,
        onBelowGate: 'reject',
        autoMerge: {
          enabled: false,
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
      },
      'prod->master': {
        tier: 'archive',
        scoreGate: 0,
        onBelowGate: 'notify_only',
        autoMerge: {
          enabled: false,
          gates: {
            requireNoConflict: true,
            requireScore: false,
            requireNotDegraded: false,
            requirePredecessorMerged: true,
          },
        },
        slaMinutes: null,
        notifyChannels: ['dingtalk_card'],
      },
    },
  };
}

function makeResolvedConfig(overrides?: Partial<Record<string, PolicyConfig>>): ResolvedConfig {
  const defaultConfig = makeDefaultPolicyConfig();
  return {
    default: defaultConfig,
    repoOverrides: overrides ?? {},
  };
}

describe('config-merger', () => {
  // 1. merges repo path overrides onto defaults
  it('merges repo path overrides onto defaults', () => {
    const repoConfig: PolicyConfig = {
      paths: {
        'feat->dev': {
          scoreGate: 70,
          reviewers: ['frontend-lead', 'frontend-reviewer-1'],
        },
        'feat->test': {
          autoMerge: {
            enabled: true,
            gates: {
              minScore: 85,
            },
          },
        },
        'feat->prod': {
          reviewers: ['frontend-lead', 'frontend-reviewer-1', 'architect'],
        },
        'prod->master': {},
      },
    };

    const config = makeResolvedConfig({ 'frontend/web-app': repoConfig });
    const result = resolveEffectivePolicy(config, 'frontend/web-app', 'feat->dev' as MergePath);

    // Repo override values should take precedence
    expect(result.pathConfig.scoreGate).toBe(70);
    expect(result.pathConfig.reviewers).toEqual(['frontend-lead', 'frontend-reviewer-1']);

    // Values not overridden should fall through to defaults
    expect(result.pathConfig.tier).toBe('light');
    expect(result.pathConfig.autoMerge.enabled).toBe(true);
    expect(result.pathConfig.notifyChannels).toEqual(['dingtalk_card', 'dingtalk_markdown']);
  });

  // 2. uses default path when repo has no entry
  it('uses default path when repo has no entry', () => {
    const config = makeResolvedConfig();
    const result = resolveEffectivePolicy(config, 'nonexistent-repo', 'feat->dev' as MergePath);

    expect(result.pathConfig.tier).toBe('light');
    expect(result.pathConfig.scoreGate).toBe(60);
    expect(result.pathConfig.autoMerge.enabled).toBe(true);
    expect(result.repo).toBe('nonexistent-repo');
  });

  // 3. uses defaults block when path not defined anywhere
  it('uses defaults block when path not defined anywhere', () => {
    const defaultConfig: PolicyConfig = {
      defaults: makeDefaultFullConfig(),
      paths: {
        // Only define feat->dev; feat->test is NOT defined in paths
        'feat->dev': {
          tier: 'light',
          scoreGate: 60,
          onBelowGate: 'notify_only',
          autoMerge: {
            enabled: true,
            gates: {
              requireNoConflict: true,
              requireScore: false,
              requireNotDegraded: false,
              requirePredecessorMerged: false,
            },
          },
          slaMinutes: null,
          notifyChannels: ['dingtalk_card'],
        },
        'feat->test': {},
        'feat->prod': {},
        'prod->master': {},
      },
    };

    const config: ResolvedConfig = { default: defaultConfig, repoOverrides: {} };

    // feat->test is not defined, should get defaults filled in
    const result = resolveEffectivePolicy(config, 'any-repo', 'feat->test' as MergePath);
    const defaults = makeDefaultFullConfig();

    // Since the path exists as an empty object, it gets defaults
    expect(result.pathConfig.tier).toBe('standard');
    expect(result.pathConfig.scoreGate).toBe(70);
    expect(result.pathConfig.slaMinutes).toBe(120);
  });

  // 4. repo commands override default commands
  it('repo commands override default commands', () => {
    const config = makeResolvedConfig({
      'frontend/web-app': {
        paths: {
          'feat->dev': {},
          'feat->test': {},
          'feat->prod': {},
          'prod->master': {},
        },
        commands: {
          '#deploy': 'feat->prod' as MergePath,
        },
      },
    });

    // Add default commands
    config.default.commands = {
      '#merge-dev': 'feat->dev' as MergePath,
      '#merge-test': 'feat->test' as MergePath,
    };

    const commands = getRepoCommands(config, 'frontend/web-app');
    expect(commands['#merge-dev']).toBe('feat->dev');
    expect(commands['#merge-test']).toBe('feat->test');
    expect(commands['#deploy']).toBe('feat->prod');
  });

  // 5. repo actors replace default actors
  it('repo actors replace default actors', () => {
    const config = makeResolvedConfig({
      'frontend/web-app': {
        paths: {
          'feat->dev': {},
          'feat->test': {},
          'feat->prod': {},
          'prod->master': {},
        },
        actors: ['frontend-lead', 'architect'],
        allowAllActors: false,
      },
    });

    config.default.actors = [];
    config.default.allowAllActors = true;

    const { actors, allowAllActors } = getRepoActors(config, 'frontend/web-app');
    expect(actors).toEqual(['frontend-lead', 'architect']);
    expect(allowAllActors).toBe(false);
  });

  // 6. repo allowAllActors overrides default
  it('repo allowAllActors overrides default', () => {
    const config = makeResolvedConfig({
      'restricted-repo': {
        paths: {
          'feat->dev': {},
          'feat->test': {},
          'feat->prod': {},
          'prod->master': {},
        },
        allowAllActors: false,
        actors: ['admin'],
      },
    });

    config.default.allowAllActors = true;

    const { allowAllActors } = getRepoActors(config, 'restricted-repo');
    expect(allowAllActors).toBe(false);
  });

  // 7. missing repo file does not error (falls back to defaults)
  it('missing repo file does not error', () => {
    const config = makeResolvedConfig();
    const result = resolveEffectivePolicy(config, 'unknown-repo', 'feat->dev' as MergePath);

    expect(result.pathConfig).toBeDefined();
    expect(result.pathConfig.tier).toBe('light');
    expect(result.repo).toBe('unknown-repo');
  });

  // 8. repo-level slaMinutes apply to all paths
  it('repo-level slaMinutes apply to all paths', () => {
    const repoConfig: PolicyConfig = {
      defaults: {
        tier: 'standard',
        scoreGate: 75,
        onBelowGate: 'force_human',
        autoMerge: {
          enabled: false,
          gates: {
            requireNoConflict: true,
            requireScore: true,
            requireNotDegraded: true,
            requirePredecessorMerged: true,
          },
        },
        reviewers: [],
        slaMinutes: 30,
        notifyChannels: ['dingtalk_card'],
      },
      paths: {
        'feat->dev': {},
        'feat->test': {},
        'feat->prod': {},
        'prod->master': {},
      },
    };

    const config = makeResolvedConfig({ 'fast-repo': repoConfig });

    const result = resolveEffectivePolicy(config, 'fast-repo', 'feat->prod' as MergePath);
    // The repo's defaults.slaMinutes should be inherited
    // feat->prod in default has slaMinutes: 30, but repo default overrides to 30
    // Actually, the repo defaults override the base defaults, and then path-specific
    // overrides (none in this case) are applied on top
    expect(result.pathConfig.slaMinutes).toBe(30);
  });
});
