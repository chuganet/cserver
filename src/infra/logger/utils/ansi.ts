/** Встроенные ANSI-цвета без внешних зависимостей. */

export const ansi = {
  reset: '\u001b[0m',
  dim: '\u001b[2m',
  bold: '\u001b[1m',

  black: '\u001b[30m',
  red: '\u001b[31m',
  green: '\u001b[32m',
  yellow: '\u001b[33m',
  blue: '\u001b[34m',
  magenta: '\u001b[35m',
  cyan: '\u001b[36m',
  gray: '\u001b[90m',
} as const;

/**
 * Оборачивает строку в коды ANSI.
 */
export function paint(code: string, text: string): string {
  return `${code}${text}${ansi.reset}`;
}
