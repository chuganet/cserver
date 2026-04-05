import { mkdir, appendFile, rename, stat, unlink } from 'node:fs/promises';
import { dirname } from 'node:path';

import type { LogEntry } from '../types/entry.js';
import type { Transport } from '../types/transport.js';

export interface FileTransportOptions {
  /** Путь к файлу лога. */
  readonly filename: string;
  /** Макс. размер файла в байтах перед ротацией. */
  readonly maxSize?: number;
  /** Сколько архивных файлов хранить (`name.1` … `name.N`). */
  readonly maxFiles?: number;
  readonly encoding?: BufferEncoding;
}

/**
 * Асинхронная запись в файл с опциональной ротацией по размеру.
 */
export class FileTransport implements Transport {
  private readonly filename: string;
  private readonly maxSize: number | undefined;
  private readonly maxFiles: number;
  private readonly encoding: BufferEncoding;
  private chain: Promise<void> = Promise.resolve();

  constructor(options: FileTransportOptions) {
    this.filename = options.filename;
    this.maxSize = options.maxSize;
    this.maxFiles = Math.max(1, options.maxFiles ?? 5);
    this.encoding = options.encoding ?? 'utf8';
  }

  write(line: string, entry: LogEntry): void {
    void entry;
    const data = `${line}\n`;
    const buf = Buffer.byteLength(data, this.encoding);
    this.chain = this.chain
      .then(() => this.ensureDir())
      .then(() => this.maybeRotate(buf))
      .then(() => appendFile(this.filename, data, this.encoding))
      .catch(() => {});
  }

  async flush(): Promise<void> {
    await this.chain;
  }

  async close(): Promise<void> {
    await this.flush();
  }

  private async ensureDir(): Promise<void> {
    const dir = dirname(this.filename);
    await mkdir(dir, { recursive: true });
  }

  private async maybeRotate(incomingBytes: number): Promise<void> {
    if (this.maxSize === undefined) {
      return;
    }
    try {
      const s = await stat(this.filename);
      if (s.size + incomingBytes <= this.maxSize) {
        return;
      }
    } catch {
      return;
    }
    await this.rotate();
  }

  private async rotate(): Promise<void> {
    const base = this.filename;
    const oldest = `${base}.${this.maxFiles}`;
    try {
      await unlink(oldest);
    } catch {
      /* нет файла */
    }
    for (let i = this.maxFiles - 1; i >= 1; i--) {
      try {
        await rename(`${base}.${i}`, `${base}.${i + 1}`);
      } catch {
        /* нет источника */
      }
    }
    try {
      await rename(base, `${base}.1`);
    } catch {
      /* нет текущего */
    }
  }
}
