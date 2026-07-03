export class ShadowMergeError extends Error {
  constructor(
    message: string,
    override readonly cause?: Error,
  ) {
    super(message);
    this.name = 'ShadowMergeError';
  }
}

export class ReviewProviderError extends Error {
  constructor(
    message: string,
    override readonly cause?: Error,
  ) {
    super(message);
    this.name = 'ReviewProviderError';
  }
}

export class GitPlatformApiError extends Error {
  constructor(
    message: string,
    readonly statusCode?: number,
  ) {
    super(message);
    this.name = 'GitPlatformApiError';
  }
}

export class HardLimitViolationError extends Error {
  constructor(
    readonly targetBranch: string,
    readonly actor: string,
  ) {
    super(
      `Hard limit: cannot auto-merge to '${targetBranch}'. Actor was '${actor}', human: prefix required.`,
    );
    this.name = 'HardLimitViolationError';
  }
}

export class DingTalkApiError extends Error {
  constructor(
    message: string,
    readonly errorCode?: string,
  ) {
    super(message);
    this.name = 'DingTalkApiError';
  }
}
