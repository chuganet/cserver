import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { DEFAULT_ENCODING } from '../constants.js';
import { EnvLoaderError } from '../errors/EnvLoaderError.js';

export function findEnvPaths(cwd: string, fileNames: readonly string[]): string[] {
  const paths: string[] = [];
  for (const name of fileNames) {
    const p = resolve(cwd, name);
    if (existsSync(p)) {
      paths.push(p);
    }
  }
  return paths;
}

export function readEnvFile(path: string, encoding: BufferEncoding = DEFAULT_ENCODING): string {
  try {
    return readFileSync(path, { encoding });
  } catch (e) {
    throw new EnvLoaderError('READ', `Не удалось прочитать ${JSON.stringify(path)}`, {
      cause: e,
    });
  }
}
