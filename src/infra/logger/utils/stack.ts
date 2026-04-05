/**
 * Распознанное место вызова из стека V8 / Node.
 */
export interface CallSiteInfo {
  readonly file: string;
  readonly function: string;
  readonly line: string;
}

const LINE_RE = /^\s*at (?:async )?(?:(.+?)\s+\()?(?:(.+?):(\d+):(\d+))\)?$/;
const LINE_RE_SIMPLE = /^\s*at (.+?):(\d+):(\d+)$/;

/**
 * Парсит стек и возвращает первый кадр вне внутренних фреймов логгера.
 *
 * @param stack — значение `error.stack`
 * @param skipPackagePath — подстрока пути пакета logger (кадры с ней пропускаются)
 */
export function parseCallSite(stack: string | undefined, skipPackagePath: string): CallSiteInfo {
  if (!stack) {
    return { file: '', function: '', line: '' };
  }

  const lines = stack.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    if (raw === undefined) {
      continue;
    }

    let m = LINE_RE.exec(raw);
    if (m) {
      const fn = (m[1] ?? '').trim();
      const file = m[2] ?? '';
      const line = m[3] ?? '';
      if (file.includes(skipPackagePath) || file.includes('node:internal')) {
        continue;
      }
      return {
        file: basename(file),
        function: cleanFunctionName(fn),
        line,
      };
    }

    m = LINE_RE_SIMPLE.exec(raw);
    if (m) {
      const file = m[1] ?? '';
      const line = m[2] ?? '';
      if (file.includes(skipPackagePath) || file.includes('node:internal')) {
        continue;
      }
      return { file: basename(file), function: '', line };
    }
  }

  return { file: '', function: '', line: '' };
}

function basename(p: string): string {
  const normalized = p.replace(/^file:\/\//, '');
  const parts = normalized.split(/[/\\]/);
  return parts[parts.length - 1] ?? normalized;
}

function cleanFunctionName(fn: string): string {
  if (fn === 'Object.<anonymous>' || fn === '<anonymous>') {
    return '';
  }
  return fn;
}
