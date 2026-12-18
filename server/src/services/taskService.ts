import type { Database } from '../db';
import type { Task, TaskListResult, TaskRow } from '../types';
import type { CreateTaskInput, TaskQuery, UpdateTaskInput } from '../validation';
import { HttpError } from '../utils/httpError';

export class TaskService {
  constructor(private readonly database: Database) {}

  create(userId: number, input: CreateTaskInput): Task {
    const now = new Date().toISOString();
    const result = this.database
      .prepare(
        `INSERT INTO tasks
          (user_id, title, description, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .run(
        userId,
        input.title,
        input.description,
        input.status,
        now,
        now,
      );

    return this.get(userId, Number(result.lastInsertRowid));
  }

  list(userId: number, options: TaskQuery): TaskListResult {
    const conditions = ['user_id = ?'];
    const parameters: Array<string | number> = [userId];

    if (options.status !== undefined) {
      conditions.push('status = ?');
      parameters.push(options.status);
    }

    const whereClause = conditions.join(' AND ');
    const countRow = this.database
      .prepare(`SELECT COUNT(*) AS total FROM tasks WHERE ${whereClause}`)
      .get(...parameters) as { total: number };
    const offset = (options.page - 1) * options.limit;
    const rows = this.database
      .prepare(
        `SELECT id, user_id, title, description, status, created_at, updated_at
         FROM tasks
         WHERE ${whereClause}
         ORDER BY created_at DESC, id DESC
         LIMIT ? OFFSET ?`,
      )
      .all(...parameters, options.limit, offset) as TaskRow[];

    return {
      data: rows.map((row) => this.toTask(row)),
      pagination: {
        page: options.page,
        limit: options.limit,
        total: countRow.total,
        totalPages: Math.ceil(countRow.total / options.limit),
      },
    };
  }

  get(userId: number, id: number): Task {
    const row = this.database
      .prepare(
        `SELECT id, user_id, title, description, status, created_at, updated_at
         FROM tasks
         WHERE id = ? AND user_id = ?`,
      )
      .get(id, userId) as TaskRow | undefined;

    if (row === undefined) {
      throw new HttpError(404, 'TASK_NOT_FOUND', 'Task not found');
    }

    return this.toTask(row);
  }

  update(userId: number, id: number, input: UpdateTaskInput): Task {
    this.get(userId, id);
    const now = new Date().toISOString();

    this.database
      .prepare(
        `UPDATE tasks
         SET title = ?, description = ?, status = ?, updated_at = ?
         WHERE id = ? AND user_id = ?`,
      )
      .run(input.title, input.description, input.status, now, id, userId);

    return this.get(userId, id);
  }

  delete(userId: number, id: number): void {
    const result = this.database
      .prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?')
      .run(id, userId);

    if (result.changes === 0) {
      throw new HttpError(404, 'TASK_NOT_FOUND', 'Task not found');
    }
  }

  private toTask(row: TaskRow): Task {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
