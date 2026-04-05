import { EnvParseError } from '../errors/EnvParseError.js';

export interface ParseEnvResult {
  readonly vars: Record<string, string>;
}

/**
 * Разбор содержимого .env: KEY=VALUE, кавычки, export, продолжение строки через \\ в конце.
 */
export function parseEnvContent(content: string, fileHint?: string): ParseEnvResult {
  const vars: Record<string, string> = {};
  const lines = normalizeNewlines(content).split('\n');

  let carry = '';
  let logicalLineStart = 1;

  for (let i = 0; i < lines.length; i++) {
    const physicalLine = i + 1;
    let line = lines[i];
    if (line === undefined) {
      continue;
    }

    if (carry !== '') {
      line = `${carry}\n${line}`;
    }

    if (isContinuationLine(line)) {
      carry = line.slice(0, -1);
      continue;
    }

    carry = '';
    const start = logicalLineStart;
    logicalLineStart = physicalLine + 1;

    const trimmed = line.trim();
    if (trimmed === '' || trimmed.startsWith('#')) {
      continue;
    }

    const eq = findFirstUnquotedEquals(trimmed);
    if (eq < 0) {
      throw new EnvParseError(
        `Ожидалась запись KEY=VALUE${fileHint ? ` (${fileHint})` : ''}`,
        start,
      );
    }

    let keyPart = trimmed.slice(0, eq).trim();
    if (keyPart.startsWith('export ')) {
      keyPart = keyPart.slice('export '.length).trim();
    }

    if (!isValidKey(keyPart)) {
      throw new EnvParseError(`Недопустимое имя переменной: ${JSON.stringify(keyPart)}`, start);
    }

    let rawValue = trimmed.slice(eq + 1);
    rawValue = stripInlineComment(rawValue);
    const value = parseValue(rawValue, start, fileHint);
    vars[keyPart] = value;
  }

  if (carry !== '') {
    throw new EnvParseError('Незавершённая строка с продолжением (\\) в конце файла', lines.length);
  }

  return { vars };
}

function normalizeNewlines(s: string): string {
  return s.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

function isContinuationLine(line: string): boolean {
  const t = line.trimEnd();
  return t.endsWith('\\') && !t.endsWith('\\\\');
}

function isValidKey(key: string): boolean {
  if (key.length === 0) {
    return false;
  }
  return /^[A-Za-z_][A-Za-z0-9_]*$/.test(key);
}

function findFirstUnquotedEquals(s: string): number {
  let q: "'" | '"' | null = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === undefined) {
      break;
    }
    if (q) {
      if (c === '\\' && q === '"') {
        i++;
        continue;
      }
      if (c === q) {
        q = null;
      }
      continue;
    }
    if (c === '"' || c === "'") {
      q = c;
      continue;
    }
    if (c === '=') {
      return i;
    }
  }
  return -1;
}

function stripInlineComment(valuePart: string): string {
  const t = valuePart.trimStart();
  if (t.startsWith('"') || t.startsWith("'")) {
    return valuePart;
  }
  const hash = valuePart.indexOf(' #');
  if (hash >= 0) {
    return valuePart.slice(0, hash);
  }
  return valuePart;
}

export function parseValue(raw: string, line?: number, fileHint?: string): string {
  const v = raw.trim();
  if (v.length === 0) {
    return '';
  }

  const q = v[0];
  if (q === '"' || q === "'") {
    if (v.length < 2 || v[v.length - 1] !== q) {
      throw new EnvParseError(
        `Несбалансированные кавычки${fileHint ? ` (${fileHint})` : ''}`,
        line,
      );
    }
    const inner = v.slice(1, -1);
    return q === '"'
      ? unescapeDoubleQuoted(inner)
      : inner.replace(/\\'/g, "'").replace(/\\\\/g, '\\');
  }

  return v;
}

function unescapeDoubleQuoted(s: string): string {
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '\\') {
      const n = s[i + 1];
      if (n === 'n') {
        out += '\n';
        i++;
        continue;
      }
      if (n === 'r') {
        out += '\r';
        i++;
        continue;
      }
      if (n === 't') {
        out += '\t';
        i++;
        continue;
      }
      if (n !== undefined) {
        out += n;
        i++;
        continue;
      }
    }
    out += c ?? '';
  }
  return out;
}
