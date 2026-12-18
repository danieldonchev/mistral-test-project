import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createApp } from './app';
import { config } from './config';
import { createDatabase } from './db';
import { createLogger } from './utils/logger';

const databasePath =
  config.databasePath === ':memory:' ? ':memory:' : resolve(config.databasePath);

if (databasePath !== ':memory:') {
  mkdirSync(dirname(databasePath), { recursive: true });
}

const database = createDatabase(databasePath);
const logger = createLogger(config.logLevel);
const app = createApp(database, {
  jwtSecret: config.jwtSecret,
  clientUrl: config.clientUrl,
  logger,
});

const server = app.listen(config.port, () => {
  logger.info({ port: config.port, database: databasePath }, 'Task Manager API listening');
});

function shutdown(signal: string): void {
  logger.info({ signal }, 'Shutting down');
  server.close(() => {
    database.close();
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
