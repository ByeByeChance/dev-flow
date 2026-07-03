export interface TaskDispatcher {
  enqueue(taskType: string, payload: Record<string, unknown>): Promise<string>;
  register(taskType: string, handler: (payload: Record<string, unknown>) => Promise<void>): void;
}
