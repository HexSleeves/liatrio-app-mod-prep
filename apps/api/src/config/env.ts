import { createEnv } from '@t3-oss/env-core';
import { z } from 'zod';

const DEFAULT_PORT = 3000;
const DEFAULT_CORS_ORIGIN = 'http://localhost:5173';
const DEFAULT_DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/app';

export const env = createEnv({
  server: {
    API_PORT: z.coerce.number().int().min(1).max(65535).default(DEFAULT_PORT),
    CORS_ORIGIN: z.url().default(DEFAULT_CORS_ORIGIN),
    DATABASE_URL: z.string().url().default(DEFAULT_DATABASE_URL)
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true
});
