import { z } from 'zod';
import { TASK_STATUSES } from '../types';

export const loginSchema = z
  .object({
    email: z.string().trim().email('Enter a valid email address'),
    password: z.string().min(1, 'Password is required'),
  })
  .strict();

export const registerSchema = z
  .object({
    email: z.string().trim().email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(72, 'Password must be at most 72 characters'),
  })
  .strict();

export const taskFormSchema = z
  .object({
    title: z.string().trim().min(1, 'Title is required').max(200, 'Title is too long'),
    description: z
      .string()
      .trim()
      .max(2000, 'Description is too long')
      .optional()
      .default(''),
    status: z.enum(TASK_STATUSES),
  })
  .strict();

export const statusFilterSchema = z.enum(['all', ...TASK_STATUSES]);

export type TaskFormValues = z.infer<typeof taskFormSchema>;
export type StatusFilter = z.infer<typeof statusFilterSchema>;
