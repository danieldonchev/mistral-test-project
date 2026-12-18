import type { ErrorRequestHandler, RequestHandler } from 'express';
import type { Logger } from 'pino';
import { ZodError } from 'zod';
import { HttpError } from '../utils/httpError';

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new HttpError(404, 'NOT_FOUND', `Route ${req.method} ${req.originalUrl} not found`));
};

export function errorHandler(logger: Logger): ErrorRequestHandler {
  return (error: unknown, req, res, _next) => {
    if (error instanceof ZodError) {
      const details = error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }));
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details,
        },
      });
      return;
    }

    if (error instanceof HttpError) {
      const log = error.statusCode >= 500 ? logger.error.bind(logger) : logger.warn.bind(logger);
      log(
        {
          err: error,
          req: { method: req.method, path: req.originalUrl },
        },
        'Request failed',
      );
      res.status(error.statusCode).json({
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
        },
      });
      return;
    }

    if (isJsonSyntaxError(error)) {
      res.status(400).json({
        error: { code: 'INVALID_JSON', message: 'Request body must be valid JSON' },
      });
      return;
    }

    logger.error(
      {
        err: error,
        req: { method: req.method, path: req.originalUrl },
      },
      'Unhandled error',
    );
    res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Internal server error' },
    });
  };
}

function isJsonSyntaxError(error: unknown): boolean {
  return error instanceof SyntaxError && 'status' in error && error.status === 400;
}
