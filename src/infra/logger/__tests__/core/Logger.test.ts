import { afterEach, describe, expect, it, vi } from 'vitest';

import { Logger } from '../../core/Logger.js';
import { ConsoleTransport } from '../../transports/ConsoleTransport.js';

describe('Logger', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('пишет в stdout и flush завершается', async () => {
    const write = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);

    const log = new Logger({
      minLevel: 'info',
      transports: [new ConsoleTransport()],
    });

    log.info('ping');
    await log.flush();

    expect(write).toHaveBeenCalled();
    const out = write.mock.calls.map((c) => String(c[0])).join('');
    expect(out).toContain('ping');
    expect(out.toLowerCase()).toContain('info');
  });

  it('child добавляет context', async () => {
    const write = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);

    const log = new Logger({ minLevel: 'debug', transports: [new ConsoleTransport()] });
    const c = log.child({ rid: '1' });
    c.info('x');
    await c.flush();

    const out = write.mock.calls.map((c) => String(c[0])).join('');
    expect(out).toContain('rid');
  });

  it('фильтр minLevel', async () => {
    const write = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);

    const log = new Logger({ minLevel: 'warn', transports: [new ConsoleTransport()] });
    log.info('hidden');
    log.warn('shown');
    await log.flush();

    const out = write.mock.calls.map((c) => String(c[0])).join('');
    expect(out).not.toContain('hidden');
    expect(out).toContain('shown');
  });
});
