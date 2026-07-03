import type { MergeIntent, MergePath } from '../dto/merge.js';
import type { ShadowResult } from '../dto/shadow.js';
import type { PolicyDecision } from '../dto/policy.js';

export interface PolicyProvider {
  decide(intent: MergeIntent, shadow?: ShadowResult): Promise<PolicyDecision>;
  commitCommandMap(repo: string): Promise<Record<string, MergePath>>;
  canTrigger(repo: string, actor: string | null): Promise<boolean>;
}
