import type { Logger } from './Logger.js';

/**
 * На SIGINT/SIGTERM выполняет {@link Logger.close} и затем `process.exit(exitCode)`.
 * Используйте в приложениях с долгоживущим процессом; в serverless обычно вызывайте `close()` вручную.
 */
export function attachGracefulShutdown(logger: Logger, exitCode = 0): void {
  const handler = () => {
    void logger.close().finally(() => {
      process.exit(exitCode);
    });
  };
  process.once('SIGINT', handler);
  process.once('SIGTERM', handler);
}
