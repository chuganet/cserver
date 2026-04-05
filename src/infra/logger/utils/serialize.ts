import { inspect } from 'node:util';

import { DEFAULT_MAX_ARRAY_ITEMS, DEFAULT_MAX_DEPTH } from '../constants.js';

export interface SerializeOptions {
  readonly maxDepth: number;
  readonly maxArrayItems: number;
}

const DEFAULT_OPTS: SerializeOptions = {
  maxDepth: DEFAULT_MAX_DEPTH,
  maxArrayItems: DEFAULT_MAX_ARRAY_ITEMS,
};

function isPromiseLike(v: unknown): v is Promise<unknown> {
  return (
    v !== null && typeof v === 'object' && typeof (v as { then?: unknown }).then === 'function'
  );
}

/**
 * Сериализует произвольное значение в строку для логов (без выбросов).
 */
export function formatUnknown(value: unknown, options?: Partial<SerializeOptions>): string {
  const o = { ...DEFAULT_OPTS, ...options };
  return formatInner(value, o, 0);
}

function formatInner(value: unknown, o: SerializeOptions, depth: number): string {
  if (value === null) {
    return 'null';
  }
  if (value === undefined) {
    return 'undefined';
  }

  if (typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number') {
    return String(value);
  }
  if (typeof value === 'boolean') {
    return value ? 'true' : 'false';
  }
  if (typeof value === 'bigint') {
    return `${value.toString()}n`;
  }
  if (typeof value === 'symbol') {
    return Symbol.prototype.toString.call(value);
  }

  const t = typeof value;

  if (t === 'function') {
    const fn = value as (...args: unknown[]) => unknown;
    const name = fn.name ? `: ${fn.name}` : '';
    return `[Function${name}]`;
  }

  if (isPromiseLike(value)) {
    return '[Promise]';
  }

  if (value instanceof Error) {
    const parts: string[] = [`${value.name}: ${value.message}`];
    if (value.stack) {
      parts.push(value.stack);
    }
    if ('cause' in value && value.cause !== undefined) {
      parts.push(`cause: ${formatInner(value.cause, o, depth + 1)}`);
    }
    return parts.join('\n');
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (value instanceof RegExp) {
    return String(value);
  }

  if (typeof Buffer !== 'undefined' && Buffer.isBuffer(value)) {
    const buf = value;
    const hex = buf.subarray(0, 16).toString('hex');
    const suffix = buf.length > 16 ? '…' : '';
    return `Buffer(len=${buf.length}, head=${hex}${suffix})`;
  }

  if (ArrayBuffer.isView(value) && !(value instanceof DataView)) {
    const view = value;
    return `TypedArray(${view.constructor.name}, len=${view.byteLength})`;
  }

  if (t === 'object') {
    if (depth >= o.maxDepth) {
      return '[Object depth limit]';
    }
    return inspect(value, {
      depth: Math.max(0, o.maxDepth - depth),
      maxArrayLength: o.maxArrayItems,
      maxStringLength: 10_000,
      breakLength: 100,
      colors: false,
    });
  }

  return inspect(value, { depth: 0, colors: false });
}

/**
 * Извлекает основное сообщение и хвост metadata из аргументов логгера.
 */
export function extractMessageParts(
  args: readonly unknown[],
  serializeOpts?: Partial<SerializeOptions>,
): {
  readonly message: string;
  readonly metadata: readonly unknown[];
} {
  if (args.length === 0) {
    return { message: '', metadata: [] };
  }
  if (args.length === 1) {
    const a = args[0];
    if (typeof a === 'string') {
      return { message: a, metadata: [] };
    }
    return { message: formatUnknown(a, serializeOpts), metadata: [] };
  }
  const [first, ...rest] = args;
  const message = typeof first === 'string' ? first : formatUnknown(first, serializeOpts);
  return { message, metadata: rest };
}
