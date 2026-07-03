import type { NotifyTarget, NotifyCard, NotifyResult } from '../dto/notify.js';

export interface CardAction {
  action: 'approve' | 'reject';
  intentId: string;
  actor: string;
  timestamp: Date;
}

export type CardActionHandler = (action: CardAction) => Promise<{
  toast?: string;
  card?: NotifyCard;
}>;

export interface Notifier {
  pushCard(targets: NotifyTarget[], card: NotifyCard): Promise<NotifyResult[]>;
  pushMarkdown(targets: NotifyTarget[], content: string, title?: string): Promise<NotifyResult[]>;
  onCardAction(handler: CardActionHandler): void;
}
