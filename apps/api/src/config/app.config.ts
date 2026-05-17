const DEFAULT_PORT = 3000;
const DEFAULT_CORS_ORIGIN = 'http://localhost:5173';
const DEFAULT_DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/app';

export default () => {
  const portEnv = process.env.API_PORT;
  let port = DEFAULT_PORT;
  if (portEnv) {
    const parsed = Number(portEnv);
    if (!Number.isNaN(parsed) && Number.isInteger(parsed) && parsed >= 1 && parsed <= 65535) {
      port = parsed;
    }
  }

  const corsEnv = process.env.CORS_ORIGIN;
  let corsOrigin = DEFAULT_CORS_ORIGIN;
  if (corsEnv && corsEnv.trim()) {
    try {
      new URL(corsEnv);
      corsOrigin = corsEnv;
    } catch {
      // Invalid URL, use default
    }
  }

  const databaseUrl = process.env.DATABASE_URL?.trim() || DEFAULT_DATABASE_URL;

  return {
    port,
    corsOrigin,
    databaseUrl
  };
};
