import type { Express } from 'express';
import pino from 'pino';
import request from 'supertest';
import { createApp } from '../src/app';
import { createDatabase, type Database } from '../src/db';

export const TEST_JWT_SECRET = 'test-secret-that-is-long-enough-32-characters';

export function createTestApp(): { app: Express; database: Database } {
  const database = createDatabase(':memory:');
  const app = createApp(database, {
    jwtSecret: TEST_JWT_SECRET,
    clientUrl: 'http://localhost:5173',
    logger: pino({ level: 'silent' }),
  });
  return { app, database };
}

export async function registerUser(
  app: Express,
  email = 'user@example.com',
  password = 'password123',
): Promise<string> {
  const response = await request(app)
    .post('/api/auth/register')
    .send({ email, password });

  if (response.status !== 201) {
    throw new Error(`Registration failed with status ${response.status}`);
  }

  const body = response.body as { token?: unknown };
  if (typeof body.token !== 'string') {
    throw new Error('Registration did not return a token');
  }
  return body.token;
}
