import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { Express } from 'express';
import type { Database } from '../src/db';
import { createTestApp } from './helpers';

describe('authentication and health routes', () => {
  let app: Express;
  let database: Database;

  beforeEach(() => {
    const context = createTestApp();
    app = context.app;
    database = context.database;
  });

  afterEach(() => {
    database.close();
  });

  it('registers and logs in a user', async () => {
    const registration = await request(app)
      .post('/api/auth/register')
      .send({ email: 'User@Example.com', password: 'password123' });

    expect(registration.status).toBe(201);
    expect(registration.body).toMatchObject({
      user: { email: 'user@example.com' },
    });
    expect(typeof registration.body.token).toBe('string');

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user@example.com', password: 'password123' });
    expect(login.status).toBe(200);
    expect(typeof login.body.token).toBe('string');
  });

  it('returns validation and conflict errors', async () => {
    const invalid = await request(app)
      .post('/api/auth/register')
      .send({ email: 'not-an-email', password: 'short' });
    expect(invalid.status).toBe(400);
    expect(invalid.body.error.code).toBe('VALIDATION_ERROR');

    const credentials = { email: 'user@example.com', password: 'password123' };
    await request(app).post('/api/auth/register').send(credentials);
    const duplicate = await request(app).post('/api/auth/register').send(credentials);
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.code).toBe('EMAIL_EXISTS');
  });

  it('reports database health', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok', database: 'connected' });
  });
});
