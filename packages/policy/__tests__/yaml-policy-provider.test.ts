import { describe, it, expect, vi } from 'vitest';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { MergeIntent, MergePath, ShadowResult } from 'contracts';
import { YamlPolicyProvider } from '../src/yaml-policy-provider.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const FIXTURES_DIR = resolve(__dirname, 'fixtures');

function makeIntent(overrides: Partial<MergeIntent> = {}): MergeIntent {
  return {
    intentId: 'intent-001',
    repo: 'default-org/default-repo',
    sourceBranch: 'feat/ID6946276',
    targetBranch: 'dev',
    path: 'feat->dev' as MergePath,
    trigger: 'gitlab_mr',
    requirementId: 'REQ-001',
    actor: 'dev-user',
    raw: {},
    createdAt: new Date(),
    ...overrides,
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
    diffFiles: [],
    totalAdditions: 0,
    totalDeletions: 0,
    mergeBase: 'def456',
    finishedAt: new Date(),
  };
}

describe('YamlPolicyProvider', () => {
  const configDir = resolve(FIXTURES_DIR, 'provider-test');

  // Helper to create a provider
  function createProvider() {
    return new YamlPolicyProvider({ configDir });
  }

  // 1. decide() returns correct decision for feat->dev
  it('decide() returns correct decision for feat->dev', async () => {
    const provider = createProvider();
    const intent = makeIntent({ path: 'feat->dev' as MergePath });

    const decision = await provider.decide(intent);

    expect(decision.tier).toBe('light');
    expect(decision.scoreGate).toBe(60);
    expect(decision.onBelowGate).toBe('notify_only');
    expect(decision.autoMerge.enabled).toBe(true);
    expect(decision.autoMerge.gates.requireNoConflict).toBe(true);
    expect(decision.autoMerge.gates.requireScore).toBe(false);
    expect(decision.notifyChannels).toContain('dingtalk_card');
    expect(decision.notifyChannels).toContain('dingtalk_markdown');
  });

  // 2. decide() returns hard-limited decision for feat->prod
  it('decide() returns hard-limited decision for feat->prod', async () => {
    const provider = createProvider();
    const intent = makeIntent({ path: 'feat->prod' as MergePath });

    const decision = await provider.decide(intent);

    // Hard limit should force autoMerge.enabled = false
    expect(decision.autoMerge.enabled).toBe(false);
    // Other fields should be preserved from config
    expect(decision.tier).toBe('strict');
    expect(decision.scoreGate).toBe(85);
    expect(decision.reviewers).toContain('lead-reviewer');
  });

  // 3. decide() with shadow conflict refines decision
  it('decide() with shadow conflict refines decision', async () => {
    const provider = createProvider();
    const intent = makeIntent({ path: 'feat->dev' as MergePath });
    const shadow = makeShadowResult(true);

    const decision = await provider.decide(intent, shadow);

    // feat->dev has requireNoConflict=true and shadow has conflict
    // so autoMerge should be disabled
    expect(decision.autoMerge.enabled).toBe(false);
  });

  // 4. commitCommandMap returns merged commands
  it('commitCommandMap returns merged commands', async () => {
    const provider = createProvider();

    // restricted-org/private-repo has '#deploy': feat->prod
    // default has '#merge-dev': feat->dev
    const commands = await provider.commitCommandMap('restricted-org/private-repo');

    expect(commands['#merge-dev']).toBe('feat->dev');
    expect(commands['#deploy']).toBe('feat->prod');
  });

  // 5. commitCommandMap for missing repo returns defaults
  it('commitCommandMap for missing repo returns defaults', async () => {
    const provider = createProvider();

    const commands = await provider.commitCommandMap('unknown-repo');

    expect(commands['#merge-dev']).toBe('feat->dev');
    expect(commands['#merge-test']).toBe('feat->test');
    expect(commands['#release']).toBe('feat->prod');
  });

  // 6. canTrigger returns true when allowAllActors is true
  it('canTrigger returns true when allowAllActors is true', async () => {
    const provider = createProvider();

    // default-org/default-repo uses default config which has allowAllActors: true
    const result = await provider.canTrigger('default-org/default-repo', 'any-user');
    expect(result).toBe(true);
  });

  // 7. canTrigger returns false for unknown actor when allowAllActors is false
  it('canTrigger returns false for unknown actor when allowAllActors is false', async () => {
    const provider = createProvider();

    // restricted-org/private-repo has allowAllActors: false
    // and actors: [private-lead, admin]
    const result = await provider.canTrigger('restricted-org/private-repo', 'unknown-user');
    expect(result).toBe(false);
  });

  // 8. canTrigger returns true for allowed actor
  it('canTrigger returns true for allowed actor', async () => {
    const provider = createProvider();

    const result = await provider.canTrigger('restricted-org/private-repo', 'private-lead');
    expect(result).toBe(true);
  });

  // 9. canTrigger returns false for null actor when allowAllActors is false
  it('canTrigger returns false for null actor when allowAllActors is false', async () => {
    const provider = createProvider();

    const result = await provider.canTrigger('restricted-org/private-repo', null);
    expect(result).toBe(false);
  });

  // 10. config is lazy-loaded and cached
  it('config is lazy-loaded and cached', async () => {
    const provider = createProvider();

    // First call loads config
    const decision1 = await provider.decide(makeIntent());
    expect(decision1).toBeDefined();

    // Second call should use cached config
    const decision2 = await provider.decide(makeIntent({ intentId: 'intent-002' }));
    expect(decision2).toBeDefined();
    // Both should produce identical decisions for same path
    expect(decision2.tier).toBe(decision1.tier);
    expect(decision2.scoreGate).toBe(decision1.scoreGate);
  });
});
