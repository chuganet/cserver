export type EnvLoaderErrorCode = 'PARSE' | 'MISSING' | 'INVALID' | 'INTERPOLATION' | 'READ';

export class EnvLoaderError extends Error {
  override readonly cause?: unknown;

  constructor(
    readonly code: EnvLoaderErrorCode,
    message: string,
    options?: { cause?: unknown },
  ) {
    super(message);
    this.name = 'EnvLoaderError';
    this.cause = options?.cause;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
