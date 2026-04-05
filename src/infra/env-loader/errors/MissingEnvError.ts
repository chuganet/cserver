import { EnvLoaderError } from './EnvLoaderError.js';

export class MissingEnvError extends EnvLoaderError {
  constructor(
    readonly keys: readonly string[],
    message?: string,
  ) {
    super('MISSING', message ?? `Отсутствуют обязательные переменные: ${keys.join(', ')}`);
    this.name = 'MissingEnvError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
