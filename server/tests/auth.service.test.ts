import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createDatabase, type Database } from '../src/db';
import { AuthService } from '../src/services/authService';
import { TEST_JWT_SECRET } from './helpers';

describe('AuthService', () => {
  let database: Database;
  let service: AuthService;

  beforeEach(() => {
    database = createDatabase(':memory:');
    service = new AuthService(database, TEST_JWT_SECRET);
  });

  afterEach(() => {
    database.close();
  });

  it('registers a user and verifies the returned token', async () => {
    const result = await service.register('user@example.com', 'password123');

    expect(result.user.email).toBe('user@example.com');
    expect(service.verifyToken(result.token)).toEqual(result.user);
  });

  it('rejects duplicate email addresses', async () => {
    await service.register('user@example.com', 'password123');

    await expect(service.register('user@example.com', 'password123')).rejects.toMatchObject({
      statusCode: 409,
      code: 'EMAIL_EXISTS',
    });
  });

  it('rejects invalid credentials without revealing which field failed', async () => {
    await service.register('user@example.com', 'password123');

    await expect(service.login('user@example.com', 'wrong-password')).rejects.toMatchObject({
      statusCode: 401,
      code: 'INVALID_CREDENTIALS',
    });
  });
});
