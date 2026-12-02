import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { config } from './config/env';
import { healthController } from './controllers/health.controller';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { createApiRouter } from './routes';
import { createWebhookRouter } from './webhooks';

export function createApp(): Express {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        if (
          config.corsOrigins.includes(origin) ||
          origin.endsWith('.app.github.dev') ||
          config.nodeEnv !== 'production'
        ) {
          callback(null, true);
          return;
        }
        callback(new Error(`Origin ${origin} not allowed by CORS policy`));
      },
      credentials: true,
    }),
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(cookieParser());

  app.get('/health', healthController.getHealth);
  app.use('/api/v1', createApiRouter());
  app.use('/webhooks', createWebhookRouter());

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
