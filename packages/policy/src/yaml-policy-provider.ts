import type {
  MergeIntent,
  MergePath,
  PolicyDecision,
  PolicyProvider,
  ShadowResult,
} from 'contracts';
import { loadAllConfigs } from './config-loader.js';
import {
  resolveEffectivePolicy,
  getRepoCommands,
  getRepoActors,
  type ResolvedConfig,
} from './config-merger.js';
import { enforceHardLimits } from './hard-limit.js';
import { buildPolicyDecision, adjustForShadow } from './decision-builder.js';

export interface YamlPolicyProviderOptions {
  configDir: string;
  logger?: {
    info: (msg: string, data?: Record<string, unknown>) => void;
    warn: (msg: string, data?: Record<string, unknown>) => void;
  };
}

export class YamlPolicyProvider implements PolicyProvider {
  private readonly configDir: string;
  private readonly logger: YamlPolicyProviderOptions['logger'];
  private resolvedConfig: ResolvedConfig | null = null;

  constructor(options: YamlPolicyProviderOptions) {
    this.configDir = options.configDir;
    this.logger = options.logger;
  }

  async decide(intent: MergeIntent, shadow?: ShadowResult): Promise<PolicyDecision> {
    const config = await this.getConfig();
    const resolved = resolveEffectivePolicy(config, intent.repo, intent.path);
    let decision = buildPolicyDecision(resolved.pathConfig);
    if (shadow) {
      decision = adjustForShadow(decision, shadow);
    }
    decision = enforceHardLimits(decision, intent.path);
    this.logger?.info('Policy decision made', {
      intentId: intent.intentId,
      repo: intent.repo,
      path: intent.path,
      tier: decision.tier,
      scoreGate: decision.scoreGate,
      autoMergeEnabled: decision.autoMerge.enabled,
    });
    return decision;
  }

  async commitCommandMap(repo: string): Promise<Record<string, MergePath>> {
    const config = await this.getConfig();
    const commands = getRepoCommands(config, repo);
    return commands as Record<string, MergePath>;
  }

  async canTrigger(repo: string, actor: string | null): Promise<boolean> {
    const config = await this.getConfig();
    const { actors, allowAllActors } = getRepoActors(config, repo);
    if (allowAllActors) return true;
    if (!actor) return false;
    return actors.includes(actor);
  }

  private async getConfig(): Promise<ResolvedConfig> {
    if (!this.resolvedConfig) {
      this.resolvedConfig = await loadAllConfigs(this.configDir);
    }
    return this.resolvedConfig;
  }
}
