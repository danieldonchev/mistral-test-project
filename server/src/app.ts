import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { Logger } from 'pino';
import pinoHttp from 'pino-http';
import type { Database } from './db';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { createAuthRouter } from './routes/auth';
import { createHealthRouter } from './routes/health';
import { createTaskRouter } from './routes/tasks';
import { AuthService } from './services/authService';
import { TaskService } from './services/taskService';

export interface AppOptions {
  jwtSecret: string;
  clientUrl: string;
  logger: Logger;
}

export function createApp(database: Database, options: AppOptions): Express {
  const app = express();
  const authService = new AuthService(database, options.jwtSecret);
  const taskService = new TaskService(database);

  app.use(helmet());
  app.use(cors({ origin: options.clientUrl }));
  app.use(express.json({ limit: '10kb' }));
  app.use(pinoHttp({ logger: options.logger }));

  app.use('/health', createHealthRouter(database));
  app.use('/api/auth', createAuthRouter(authService));
  app.use('/api/tasks', createTaskRouter(authService, taskService));

  app.use(notFoundHandler);
  app.use(errorHandler(options.logger));

  return app;
}
