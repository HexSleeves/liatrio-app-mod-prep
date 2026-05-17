import { env } from './env';

export default () => ({
  port: env.API_PORT,
  corsOrigin: env.CORS_ORIGIN,
  databaseUrl: env.DATABASE_URL
});
