import type { Express } from 'express';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { Database } from '../src/db';
import { createTestApp, registerUser } from './helpers';

describe('task routes', () => {
  let app: Express;
  let database: Database;
  let token: string;

  beforeEach(async () => {
    const context = createTestApp();
    app = context.app;
    database = context.database;
    token = await registerUser(app);
  });

  afterEach(() => {
    database.close();
  });

  function authorized(method: 'get' | 'post' | 'put' | 'delete', path: string) {
    return request(app)[method](path).set('Authorization', `Bearer ${token}`);
  }

  it('supports the complete task CRUD flow with filtering and pagination', async () => {
    const creation = await authorized('post', '/api/tasks').send({
      title: 'Write tests',
      description: 'Cover the API',
      status: 'pending',
    });
    expect(creation.status).toBe(201);
    const task = creation.body.task as { id: number };

    const list = await authorized('get', '/api/tasks?status=pending&page=1&limit=1');
    expect(list.status).toBe(200);
    expect(list.body.pagination).toMatchObject({ total: 1, totalPages: 1, page: 1, limit: 1 });
    expect(list.body.data[0].title).toBe('Write tests');

    const fetched = await authorized('get', `/api/tasks/${task.id}`);
    expect(fetched.status).toBe(200);
    expect(fetched.body.task.title).toBe('Write tests');

    const updated = await authorized('put', `/api/tasks/${task.id}`).send({
      title: 'Write more tests',
      description: 'Cover routes and services',
      status: 'completed',
    });
    expect(updated.status).toBe(200);
    expect(updated.body.task).toMatchObject({
      title: 'Write more tests',
      status: 'completed',
    });

    const removed = await authorized('delete', `/api/tasks/${task.id}`);
    expect(removed.status).toBe(204);

    const missing = await authorized('get', `/api/tasks/${task.id}`);
    expect(missing.status).toBe(404);
  });

  it('requires authentication and enforces task ownership', async () => {
    const unauthorized = await request(app).get('/api/tasks');
    expect(unauthorized.status).toBe(401);

    const otherToken = await registerUser(app, 'other@example.com');
    const otherCreation = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ title: 'Private task', status: 'pending' });
    const otherTask = otherCreation.body.task as { id: number };

    const hidden = await authorized('get', `/api/tasks/${otherTask.id}`);
    expect(hidden.status).toBe(404);
  });

  it('rejects invalid task input and query parameters', async () => {
    const invalidBody = await authorized('post', '/api/tasks').send({ title: '' });
    expect(invalidBody.status).toBe(400);
    expect(invalidBody.body.error.code).toBe('VALIDATION_ERROR');

    const invalidQuery = await authorized('get', '/api/tasks?page=0');
    expect(invalidQuery.status).toBe(400);
  });
});
