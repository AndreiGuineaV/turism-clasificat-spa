import cors from 'cors';
import express from 'express';
import morgan from 'morgan';

import { createErrorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';
import { healthRouter } from './routes/health.js';

export function createApp({
  corsOrigin = 'http://localhost:5173',
  nodeEnv = process.env.NODE_ENV || 'development',
  enableLogging = nodeEnv !== 'test',
} = {}) {
  const app = express();

  app.disable('x-powered-by');
  app.use(cors({ origin: [corsOrigin] }));
  if (enableLogging) {
    app.use(morgan(nodeEnv === 'production' ? 'combined' : 'dev'));
  }
  app.use(express.json({ limit: '100kb' }));

  app.use('/api/health', healthRouter);

  app.use(notFound);
  app.use(createErrorHandler({ logErrors: enableLogging }));

  return app;
}
