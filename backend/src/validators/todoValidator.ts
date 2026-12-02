import { z } from 'zod';

const priorityEnum = z.enum(['low', 'medium', 'high']);

const optionalNullableText = (maxLength: number) =>
  z.preprocess(
    (val) => {
      if (typeof val === 'string') {
        const trimmed = val.trim();
        return trimmed.length === 0 ? null : trimmed;
      }
      return val;
    },
    z.string().max(maxLength).nullable().optional()
  );

const optionalNullableDate = z.preprocess(
  (val) => {
    if (typeof val === 'string' && val.trim() === '') return null;
    return val;
  },
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Due date must be in YYYY-MM-DD format')
    .refine((dateStr) => {
      const [y, m, d] = dateStr.split('-').map(Number);
      const parsed = new Date(Date.UTC(y, m - 1, d));
      return (
        parsed.getUTCFullYear() === y &&
        parsed.getUTCMonth() === m - 1 &&
        parsed.getUTCDate() === d
      );
    }, 'Due date must be a valid calendar date')
    .nullable()
    .optional()
);

export const uuidParamSchema = z.object({
  id: z.string().uuid('Invalid todo ID format'),
});

export const createTodoSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(1, 'Title cannot be empty')
    .max(200, 'Title must be at most 200 characters'),
  description: optionalNullableText(2000),
  priority: priorityEnum.optional().default('medium'),
  category: optionalNullableText(50),
  due_date: optionalNullableDate,
});

export const updateTodoSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Title cannot be empty')
      .max(200, 'Title must be at most 200 characters')
      .optional(),
    description: optionalNullableText(2000),
    completed: z.boolean().optional(),
    priority: priorityEnum.optional(),
    category: optionalNullableText(50),
    due_date: optionalNullableDate,
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const listTodosQuerySchema = z.object({
  status: z.enum(['all', 'active', 'completed']).optional().default('all'),
  priority: priorityEnum.optional(),
  category: z
    .string()
    .trim()
    .max(50)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  search: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  sortBy: z
    .enum(['created_at', 'due_date', 'priority'])
    .optional()
    .default('created_at'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
});
