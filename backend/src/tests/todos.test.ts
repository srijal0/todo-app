import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Todo } from '../types/todo.js';

const { mockQuery, mockConnect } = vi.hoisted(() => ({
  mockQuery: vi.fn(),
  mockConnect: vi.fn(),
}));

vi.mock('../db/pool.js', () => ({
  pool: {
    query: mockQuery,
    connect: mockConnect,
    end: vi.fn(),
  },
  checkDbConnection: async () => {
    const client = await mockConnect();
    try {
      await client.query('SELECT 1');
    } finally {
      client.release();
    }
  },
}));

import { createApp } from '../app.js';

const app = createApp();

const SAMPLE_ID = '550e8400-e29b-41d4-a716-446655440000';

const makeTodo = (overrides: Partial<Todo> = {}): Todo => ({
  id: SAMPLE_ID,
  title: 'Ship internship task',
  description: 'Complete full-stack todo app',
  completed: false,
  priority: 'high',
  category: 'Work',
  due_date: '2026-12-10',
  created_at: '2026-12-02T06:00:00.000Z',
  updated_at: '2026-12-02T06:00:00.000Z',
  ...overrides,
});

describe('Todo REST API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /api/health', () => {
    it('returns 200 when PostgreSQL is reachable', async () => {
      const release = vi.fn();
      mockConnect.mockResolvedValue({
        query: vi.fn().mockResolvedValue({ rows: [{ '?column?': 1 }] }),
        release,
      });

      const res = await request(app).get('/api/health');

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
      expect(res.body.database).toBe('connected');
      expect(release).toHaveBeenCalledTimes(1);
    });

    it('returns 503 when PostgreSQL is unreachable', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      mockConnect.mockRejectedValue(new Error('Connection refused'));

      const res = await request(app).get('/api/health');

      expect(res.status).toBe(503);
      expect(res.body.status).toBe('degraded');
      expect(res.body.database).toBe('disconnected');
    });
  });

  describe('GET /api/todos', () => {
    it('returns todos, stats, and categories', async () => {
      const todo = makeTodo();
      mockQuery
        .mockResolvedValueOnce({ rows: [todo] })
        .mockResolvedValueOnce({
          rows: [{ total: 1, active: 1, completed: 0, overdue: 0 }],
        })
        .mockResolvedValueOnce({ rows: [{ category: 'Work' }] });

      const res = await request(app).get(
        '/api/todos?status=active&priority=high&search=internship'
      );

      expect(res.status).toBe(200);
      expect(res.body.todos).toHaveLength(1);
      expect(res.body.todos[0].title).toBe('Ship internship task');
      expect(res.body.stats).toEqual({
        total: 1,
        active: 1,
        completed: 0,
        overdue: 0,
      });
      expect(res.body.categories).toEqual(['Work']);
      expect(mockQuery).toHaveBeenCalledTimes(3);
    });

    it('returns 400 on invalid query parameters', async () => {
      const res = await request(app).get('/api/todos?status=archived');

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /api/todos', () => {
    it('creates a todo with valid payload', async () => {
      const created = makeTodo();
      mockQuery.mockResolvedValueOnce({ rows: [created] });

      const res = await request(app).post('/api/todos').send({
        title: '  Ship internship task  ',
        description: 'Complete full-stack todo app',
        priority: 'high',
        category: 'Work',
        due_date: '2026-12-10',
      });

      expect(res.status).toBe(201);
      expect(res.body.todo).toEqual(created);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO todos'),
        [
          'Ship internship task',
          'Complete full-stack todo app',
          'high',
          'Work',
          '2026-12-10',
        ]
      );
    });

    it('rejects empty title and invalid calendar dates', async () => {
      const res = await request(app).post('/api/todos').send({
        title: '   ',
        due_date: '2026-02-31',
      });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(res.body.error.details.length).toBeGreaterThanOrEqual(2);
      expect(mockQuery).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/todos/:id', () => {
    it('returns 400 for malformed UUID', async () => {
      const res = await request(app).get('/api/todos/not-a-uuid');

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('returns 404 when todo does not exist', async () => {
      mockQuery.mockResolvedValueOnce({ rows: [] });

      const res = await request(app).get(`/api/todos/${SAMPLE_ID}`);

      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('TODO_NOT_FOUND');
    });
  });

  describe('PATCH /api/todos/:id & /toggle', () => {
    it('updates partial fields', async () => {
      const updated = makeTodo({ completed: true, title: 'Updated task' });
      mockQuery.mockResolvedValueOnce({ rows: [updated] });

      const res = await request(app)
        .patch(`/api/todos/${SAMPLE_ID}`)
        .send({ title: 'Updated task', completed: true });

      expect(res.status).toBe(200);
      expect(res.body.todo.completed).toBe(true);
      expect(res.body.todo.title).toBe('Updated task');
    });

    it('rejects empty update body', async () => {
      const res = await request(app).patch(`/api/todos/${SAMPLE_ID}`).send({});

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('toggles completion state', async () => {
      const toggled = makeTodo({ completed: true });
      mockQuery.mockResolvedValueOnce({ rows: [toggled] });

      const res = await request(app).patch(`/api/todos/${SAMPLE_ID}/toggle`);

      expect(res.status).toBe(200);
      expect(res.body.todo.completed).toBe(true);
    });
  });

  describe('DELETE /api/todos/:id & /completed', () => {
    it('deletes a todo by id', async () => {
      mockQuery.mockResolvedValueOnce({ rows: [{ id: SAMPLE_ID }], rowCount: 1 });

      const res = await request(app).delete(`/api/todos/${SAMPLE_ID}`);

      expect(res.status).toBe(200);
      expect(res.body.id).toBe(SAMPLE_ID);
    });

    it('clears completed todos', async () => {
      mockQuery.mockResolvedValueOnce({ rowCount: 3 });

      const res = await request(app).delete('/api/todos/completed');

      expect(res.status).toBe(200);
      expect(res.body.deletedCount).toBe(3);
    });
  });

  it('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/api/unknown');

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
