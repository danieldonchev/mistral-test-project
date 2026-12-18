import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { Database } from '../db';
import type { AuthResult, User, UserRow } from '../types';
import { HttpError } from '../utils/httpError';

export class AuthService {
  constructor(
    private readonly database: Database,
    private readonly jwtSecret: string,
  ) {}

  async register(email: string, password: string): Promise<AuthResult> {
    const existingUser = this.database
      .prepare('SELECT id FROM users WHERE email = ?')
      .get(email) as { id: number } | undefined;

    if (existingUser !== undefined) {
      throw new HttpError(409, 'EMAIL_EXISTS', 'An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const createdAt = new Date().toISOString();

    try {
      const result = this.database
        .prepare('INSERT INTO users (email, password_hash, created_at) VALUES (?, ?, ?)')
        .run(email, passwordHash, createdAt);
      const user: User = { id: Number(result.lastInsertRowid), email };
      return { user, token: this.createToken(user) };
    } catch (error: unknown) {
      if (isUniqueConstraint(error)) {
        throw new HttpError(409, 'EMAIL_EXISTS', 'An account with this email already exists');
      }
      throw error;
    }
  }

  async login(email: string, password: string): Promise<AuthResult> {
    const row = this.database
      .prepare('SELECT * FROM users WHERE email = ?')
      .get(email) as UserRow | undefined;

    if (row === undefined || !(await bcrypt.compare(password, row.password_hash))) {
      throw new HttpError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
    }

    const user: User = { id: row.id, email: row.email };
    return { user, token: this.createToken(user) };
  }

  verifyToken(token: string): User {
    let payload: unknown;

    try {
      payload = jwt.verify(token, this.jwtSecret);
    } catch {
      throw new HttpError(401, 'INVALID_TOKEN', 'Invalid or expired token');
    }

    if (typeof payload !== 'object' || payload === null) {
      throw new HttpError(401, 'INVALID_TOKEN', 'Invalid or expired token');
    }

    const claims = payload as Record<string, unknown>;
    if (
      typeof claims.userId !== 'number' ||
      !Number.isInteger(claims.userId) ||
      claims.userId <= 0 ||
      typeof claims.email !== 'string'
    ) {
      throw new HttpError(401, 'INVALID_TOKEN', 'Invalid or expired token');
    }

    return { id: claims.userId, email: claims.email };
  }

  private createToken(user: User): string {
    return jwt.sign(
      { userId: user.id, email: user.email },
      this.jwtSecret,
      { expiresIn: '7d' },
    );
  }
}

function isUniqueConstraint(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    Reflect.get(error, 'code') === 'SQLITE_CONSTRAINT_UNIQUE'
  );
}
