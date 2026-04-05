import path from 'node:path';
import { defineConfig } from 'vitest/config';

const envLoaderRoot = path.resolve(__dirname, 'src/infra/env-loader');

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
  resolve: {
    alias: [
      {
        find: /^@env-loader\/(.+)$/,
        replacement: `${envLoaderRoot}/$1`,
      },
      {
        find: '@env-loader',
        replacement: path.join(envLoaderRoot, 'index.ts'),
      },
      {
        find: '@',
        replacement: path.resolve(__dirname, 'src'),
      },
    ],
  },
});
