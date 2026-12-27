import { createApp } from './app.js';
import { loadConfig } from './config/env.js';

const config = loadConfig();
const app = createApp({
  corsOrigin: config.corsOrigin,
  nodeEnv: config.nodeEnv,
});

app.listen(config.port, () => {
  console.log(`TurismClasificat API listening on http://localhost:${config.port}`);
});
