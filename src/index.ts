import 'reflect-metadata';

import { defineSchema, loadEnv } from '@env-loader';

const env = loadEnv(
  defineSchema({
    PORT: { type: 'number', default: 3000 },
    NODE_ENV: {
      type: 'enum',
      values: ['development', 'production'] as const,
      required: true,
    },
    API_KEY: { type: 'string', required: true, minLength: 1 },
  }),
);

console.log(env);
