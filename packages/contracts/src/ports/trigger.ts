import type { TriggerKind, MergeIntent } from '../dto/merge.js';

export interface TriggerSource {
  readonly kind: TriggerKind;
  parse(rawEvent: Record<string, unknown>): Promise<MergeIntent[]>;
}
