export default () => {
  // Parse and validate API_PORT (must be between 1-65535)
  const portEnv = process.env.API_PORT;
  let port = 3000;
  if (portEnv) {
    const parsed = Number(portEnv);
    if (!isNaN(parsed) && Number.isInteger(parsed) && parsed >= 1 && parsed <= 65535) {
      port = parsed;
    }
  }

  // Validate CORS_ORIGIN (must be non-empty and valid URL)
  const corsEnv = process.env.CORS_ORIGIN;
  let corsOrigin = 'http://localhost:5173';
  if (corsEnv && corsEnv.trim()) {
    try {
      new URL(corsEnv);
      corsOrigin = corsEnv;
    } catch {
      // Invalid URL, use default
    }
  }

  return {
    port,
    corsOrigin
  };
};
