import { EnvLoaderError } from './EnvLoaderError.js';

export class EnvParseError extends EnvLoaderError {
  constructor(
    message: string,
    readonly line?: number,
    options?: { cause?: unknown },
  ) {
    const prefix = line !== undefined ? `Строка ${line}: ` : '';
    super('PARSE', `${prefix}${message}`, options);
    this.name = 'EnvParseError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
