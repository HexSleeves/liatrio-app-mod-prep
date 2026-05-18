import { resolve } from 'node:path';
import { defineConfig } from 'drizzle-kit';

process.loadEnvFile(resolve(__dirname, '../../../../.env'));

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is not set');
}

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/database/schema/index.ts',
  out: './drizzle',
  dbCredentials: { url: databaseUrl },
  strict: true,
  verbose: true
});
