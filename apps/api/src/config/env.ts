import { z } from 'zod';

const DEFAULT_PORT = 3000;
const DEFAULT_CORS_ORIGIN = 'http://localhost:5173';
const DEFAULT_DATABASE_URL =
  'postgresql://postgres:postgres@localhost:5432/app';
const DEFAULT_HOURLY_RATE_CENTS = 250;

const EnvSchema = z.object({
  API_PORT: z.coerce.number().int().min(1).max(65535).default(DEFAULT_PORT),
  CORS_ORIGIN: z.string().url().default(DEFAULT_CORS_ORIGIN),
  DATABASE_URL: z.string().url().default(DEFAULT_DATABASE_URL),
  HOURLY_RATE_CENTS: z.coerce
    .number()
    .int()
    .nonnegative()
    .default(DEFAULT_HOURLY_RATE_CENTS)
});

export const env = EnvSchema.parse(process.env);
