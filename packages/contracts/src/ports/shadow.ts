import type { MergeIntent } from '../dto/merge.js';
import type { ShadowResult } from '../dto/shadow.js';

export interface ShadowRunner {
  run(intent: MergeIntent): Promise<ShadowResult>;
}
