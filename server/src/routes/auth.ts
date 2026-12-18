import { Router } from 'express';
import type { AuthService } from '../services/authService';
import { asyncHandler } from '../utils/asyncHandler';
import { loginSchema, registerSchema } from '../validation';

export function createAuthRouter(authService: AuthService): Router {
  const router = Router();

  router.post(
    '/register',
    asyncHandler(async (req, res) => {
      const input = registerSchema.parse(req.body);
      const result = await authService.register(input.email, input.password);
      res.status(201).json(result);
    }),
  );

  router.post(
    '/login',
    asyncHandler(async (req, res) => {
      const input = loginSchema.parse(req.body);
      const result = await authService.login(input.email, input.password);
      res.json(result);
    }),
  );

  return router;
}
