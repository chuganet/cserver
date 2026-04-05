import { InterpolationError } from '../errors/InterpolationError.js';

const MAX_PASSES = 32;

/**
 * Подстановка ${VAR} и $VAR в значениях. Неизвестные имена → пустая строка (как в dotenv).
 */
export function interpolateAll(vars: Record<string, string>): Record<string, string> {
  const working: Record<string, string> = { ...vars };

  for (let pass = 0; pass < MAX_PASSES; pass++) {
    let changed = false;
    const next: Record<string, string> = {};

    for (const key of Object.keys(working)) {
      const val = working[key];
      if (val === undefined) {
        continue;
      }
      const { result, changed: c } = interpolateString(val, working);
      next[key] = result;
      if (c) {
        changed = true;
      }
    }

    for (const k of Object.keys(next)) {
      working[k] = next[k] ?? '';
    }

    if (!changed) {
      return working;
    }
  }

  throw new InterpolationError(
    `Превышено число проходов интерполяции (${MAX_PASSES}), возможна циклическая ссылка`,
  );
}

export function interpolateString(
  input: string,
  env: Record<string, string>,
): { readonly result: string; readonly changed: boolean } {
  let out = '';
  let i = 0;
  let changed = false;

  while (i < input.length) {
    const c = input[i];
    if (c === undefined) {
      break;
    }

    if (c === '\\' && input[i + 1] === '$') {
      out += '$';
      i += 2;
      changed = true;
      continue;
    }

    if (c === '$') {
      const rest = input.slice(i);
      const braced = /^\$\{([A-Za-z_][A-Za-z0-9_]*)\}/.exec(rest);
      if (braced?.[1]) {
        const name = braced[1];
        const repl = env[name] ?? '';
        out += repl;
        i += braced[0].length;
        changed = true;
        continue;
      }

      const plain = /^\$([A-Za-z_][A-Za-z0-9_]*)/.exec(rest);
      if (plain?.[1]) {
        const name = plain[1];
        const repl = env[name] ?? '';
        out += repl;
        i += plain[0].length;
        changed = true;
        continue;
      }
    }

    out += c;
    i++;
  }

  return { result: out, changed };
}
