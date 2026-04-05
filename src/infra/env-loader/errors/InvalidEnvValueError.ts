import { EnvLoaderError } from './EnvLoaderError.js';

export class InvalidEnvValueError extends EnvLoaderError {
  constructor(
    readonly key: string,
    message: string,
    options?: { cause?: unknown },
  ) {
    super('INVALID', `Переменная ${JSON.stringify(key)}: ${message}`, options);
    this.name = 'InvalidEnvValueError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
