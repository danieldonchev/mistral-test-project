import { Router } from 'express';
import { createAuthMiddleware, getUserId } from '../middleware/auth';
import type { AuthService } from '../services/authService';
import type { TaskService } from '../services/taskService';
import {
  createTaskSchema,
  taskParamsSchema,
  taskQuerySchema,
  updateTaskSchema,
} from '../validation';

export function createTaskRouter(
  authService: AuthService,
  taskService: TaskService,
): Router {
  const router = Router();
  router.use(createAuthMiddleware(authService));

  router.get('/', (req, res) => {
    const query = taskQuerySchema.parse(req.query);
    const result = taskService.list(getUserId(req), query);
    res.json(result);
  });

  router.post('/', (req, res) => {
    const input = createTaskSchema.parse(req.body);
    const task = taskService.create(getUserId(req), input);
    res.status(201).json({ task });
  });

  router.get('/:id', (req, res) => {
    const { id } = taskParamsSchema.parse(req.params);
    const task = taskService.get(getUserId(req), id);
    res.json({ task });
  });

  router.put('/:id', (req, res) => {
    const { id } = taskParamsSchema.parse(req.params);
    const input = updateTaskSchema.parse(req.body);
    const task = taskService.update(getUserId(req), id, input);
    res.json({ task });
  });

  router.delete('/:id', (req, res) => {
    const { id } = taskParamsSchema.parse(req.params);
    taskService.delete(getUserId(req), id);
    res.status(204).send();
  });

  return router;
}
