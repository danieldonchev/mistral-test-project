import 'dotenv/config';
import { z } from 'zod';

const configSchema = z.object({
  nodeEnv: z.enum(['development', 'test', 'production']).default('development'),
  port: z.coerce.number().int().min(1).max(65535).default(3001),
  jwtSecret: z.string().min(32),
  databasePath: z.string().min(1).default('./data/tasks.db'),
  clientUrl: z.string().url().default('http://localhost:5173'),
  logLevel: z
    .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
    .default('info'),
});

const environmentSchema = z.object({
  NODE_ENV: configSchema.shape.nodeEnv,
  PORT: configSchema.shape.port,
  JWT_SECRET: configSchema.shape.jwtSecret,
  DATABASE_PATH: configSchema.shape.databasePath,
  CLIENT_URL: configSchema.shape.clientUrl,
  LOG_LEVEL: configSchema.shape.logLevel,
});

const environment = environmentSchema.parse(process.env);

export const config = {
  nodeEnv: environment.NODE_ENV,
  port: environment.PORT,
  jwtSecret: environment.JWT_SECRET,
  databasePath: environment.DATABASE_PATH,
  clientUrl: environment.CLIENT_URL,
  logLevel: environment.LOG_LEVEL,
} as const;
