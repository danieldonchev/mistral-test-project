import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createDatabase, type Database } from '../src/db';
import { AuthService } from '../src/services/authService';
import { TaskService } from '../src/services/taskService';
import { TEST_JWT_SECRET } from './helpers';

describe('TaskService', () => {
  let database: Database;
  let service: TaskService;
  let userId: number;

  beforeEach(async () => {
    database = createDatabase(':memory:');
    const authService = new AuthService(database, TEST_JWT_SECRET);
    const result = await authService.register('user@example.com', 'password123');
    userId = result.user.id;
    service = new TaskService(database);
  });

  afterEach(() => {
    database.close();
  });

  it('filters and paginates tasks', async () => {
    const pendingTask = service.create(userId, {
      title: 'Pending task',
      description: '',
      status: 'pending',
    });
    const completedTask = service.create(userId, {
      title: 'Completed task',
      description: '',
      status: 'completed',
    });

    const firstPage = service.list(userId, { page: 1, limit: 1 });
    expect(firstPage.data).toHaveLength(1);
    expect(firstPage.pagination).toMatchObject({ total: 2, totalPages: 2, page: 1, limit: 1 });

    const completed = service.list(userId, { status: 'completed', page: 1, limit: 20 });
    expect(completed.data.map((task) => task.id)).toEqual([completedTask.id]);
    expect(completed.data.map((task) => task.id)).not.toContain(pendingTask.id);
  });

  it('updates and deletes a task', () => {
    const task = service.create(userId, {
      title: 'Original title',
      description: 'Original description',
      status: 'pending',
    });

    const updated = service.update(userId, task.id, {
      title: 'Updated title',
      description: 'Updated description',
      status: 'completed',
    });
    expect(updated).toMatchObject({
      title: 'Updated title',
      description: 'Updated description',
      status: 'completed',
    });

    service.delete(userId, task.id);
    expect(() => service.get(userId, task.id)).toThrow('Task not found');
  });

  it('does not expose tasks owned by another user', async () => {
    const authService = new AuthService(database, TEST_JWT_SECRET);
    const otherUser = await authService.register('other@example.com', 'password123');
    const otherTask = service.create(otherUser.user.id, {
      title: 'Private task',
      description: '',
      status: 'pending',
    });

    expect(() => service.get(userId, otherTask.id)).toThrow('Task not found');
    expect(() => service.update(userId, otherTask.id, {
      title: 'Stolen',
      description: '',
      status: 'completed',
    })).toThrow('Task not found');
    expect(() => service.delete(userId, otherTask.id)).toThrow('Task not found');
  });
});
