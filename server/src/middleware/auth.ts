import type { Request, RequestHandler } from 'express';
import type { AuthService } from '../services/authService';
import { HttpError } from '../utils/httpError';

export function createAuthMiddleware(authService: AuthService): RequestHandler {
  return (req, _res, next) => {
    const authorization = req.get('authorization');
    const match = authorization === undefined ? null : /^Bearer\s+(\S+)$/.exec(authorization);

    if (match === null || match[1] === undefined) {
      next(new HttpError(401, 'AUTH_REQUIRED', 'Authentication required'));
      return;
    }

    try {
      const user = authService.verifyToken(match[1]);
      req.userId = user.id;
      next();
    } catch (error: unknown) {
      next(error);
    }
  };
}

export function getUserId(req: Request): number {
  if (typeof req.userId !== 'number') {
    throw new HttpError(401, 'AUTH_REQUIRED', 'Authentication required');
  }
  return req.userId;
}
