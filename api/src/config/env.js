const DEFAULT_PORT = 3000;
const DEFAULT_CORS_ORIGIN = 'http://localhost:5173';
const DEFAULT_NODE_ENV = 'development';

export function loadConfig(env = process.env) {
  const rawPort = env.PORT === undefined ? '' : String(env.PORT).trim();
  let port = DEFAULT_PORT;

  if (rawPort) {
    if (!/^\d+$/.test(rawPort)) {
      throw new Error('Invalid PORT environment variable');
    }
    port = Number(rawPort);
    if (port < 1 || port > 65535) {
      throw new Error('Invalid PORT environment variable');
    }
  }

  const rawCorsOrigin = env.CORS_ORIGIN === undefined ? '' : String(env.CORS_ORIGIN).trim();
  const corsOrigin = rawCorsOrigin || DEFAULT_CORS_ORIGIN;
  const rawNodeEnv = env.NODE_ENV === undefined ? '' : String(env.NODE_ENV).trim();
  const nodeEnv = rawNodeEnv || DEFAULT_NODE_ENV;

  return { port, corsOrigin, nodeEnv };
}
