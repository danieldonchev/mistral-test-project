import { Router } from 'express';
import type { Database } from '../db';

export function createHealthRouter(database: Database): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    database.prepare('SELECT 1').get();
    res.json({ status: 'ok', database: 'connected' });
  });

  return router;
}
