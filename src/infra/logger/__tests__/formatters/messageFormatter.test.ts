import { describe, expect, it } from 'vitest';

import { MessageFormatter } from '../../formatters/messageFormatter.js';
import type { LogEntry } from '../../types/entry.js';

function entry(partial: Partial<LogEntry> & Pick<LogEntry, 'level' | 'message'>): LogEntry {
  return {
    timestamp: '2026-01-01T00:00:00.000Z',
    file: 'f.ts',
    function: 'fn',
    line: '10',
    metadata: [],
    context: {},
    ...partial,
  };
}

describe('MessageFormatter', () => {
  it('подставляет поля шаблона', () => {
    const f = new MessageFormatter({
      template: '{level}|{message}|{file}',
    });
    const s = f.format(entry({ level: 'info', message: 'x' }), false);
    expect(s).toBe('info|x|f.ts');
  });

  it('metadata и context', () => {
    const f = new MessageFormatter({
      template: '{message}{metadata}{context}',
      metadataPrefix: ' M:',
      contextPrefix: ' C:',
    });
    const s = f.format(
      entry({
        level: 'warn',
        message: 'm',
        metadata: [1],
        context: { k: 'v' },
      }),
      false,
    );
    expect(s).toContain('m');
    expect(s).toContain('M:');
    expect(s).toContain('C:');
  });
});
