import { EnvLoaderError } from './EnvLoaderError.js';

export class InterpolationError extends EnvLoaderError {
  constructor(message: string, options?: { cause?: unknown }) {
    super('INTERPOLATION', message, options);
    this.name = 'InterpolationError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
