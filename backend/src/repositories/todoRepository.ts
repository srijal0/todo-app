import { pool } from '../db/pool.js';
import type {
  CreateTodoInput,
  ListTodosQuery,
  Todo,
  TodoStats,
  UpdateTodoInput,
} from '../types/todo.js';

const TODO_COLUMNS = `
  id,
  title,
  description,
  completed,
  priority,
  category,
  due_date,
  created_at,
  updated_at
`;

const SORT_COLUMNS: Record<ListTodosQuery['sortBy'], string> = {
  created_at: 'created_at',
  due_date: 'due_date',
  priority: "CASE priority WHEN 'high' THEN 3 WHEN 'medium' THEN 2 ELSE 1 END",
};

const SORT_ORDERS: Record<ListTodosQuery['order'], string> = {
  asc: 'ASC',
  desc: 'DESC',
};

export async function findAllTodos(query: ListTodosQuery): Promise<Todo[]> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (query.status === 'active') {
    conditions.push('completed = FALSE');
  } else if (query.status === 'completed') {
    conditions.push('completed = TRUE');
  }

  if (query.priority) {
    params.push(query.priority);
    conditions.push(`priority = $${params.length}`);
  }

  if (query.category) {
    params.push(query.category);
    conditions.push(`LOWER(category) = LOWER($${params.length})`);
  }

  if (query.search) {
    params.push(`%${query.search}%`);
    conditions.push(
      `(title ILIKE $${params.length} OR COALESCE(description, '') ILIKE $${params.length})`
    );
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const sortExpr = SORT_COLUMNS[query.sortBy];
  const sortOrder = SORT_ORDERS[query.order];
  const nullsClause = query.sortBy === 'due_date' ? ' NULLS LAST' : '';
  const secondaryOrder =
    query.sortBy === 'created_at' ? '' : ', created_at DESC';

  const sql = `
    SELECT ${TODO_COLUMNS}
    FROM todos
    ${whereClause}
    ORDER BY ${sortExpr} ${sortOrder}${nullsClause}${secondaryOrder}
  `;

  const result = await pool.query<Todo>(sql, params);
  return result.rows;
}

export async function getTodoStats(): Promise<TodoStats> {
  const sql = `
    SELECT
      COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE NOT completed)::int AS active,
      COUNT(*) FILTER (WHERE completed)::int AS completed,
      COUNT(*) FILTER (
        WHERE NOT completed AND due_date IS NOT NULL AND due_date < CURRENT_DATE
      )::int AS overdue
    FROM todos
  `;
  const result = await pool.query<TodoStats>(sql);
  return result.rows[0];
}

export async function getDistinctCategories(): Promise<string[]> {
  const sql = `
    SELECT DISTINCT category
    FROM todos
    WHERE category IS NOT NULL AND char_length(trim(category)) > 0
    ORDER BY category ASC
  `;
  const result = await pool.query<{ category: string }>(sql);
  return result.rows.map((row) => row.category);
}

export async function findTodoById(id: string): Promise<Todo | null> {
  const sql = `SELECT ${TODO_COLUMNS} FROM todos WHERE id = $1`;
  const result = await pool.query<Todo>(sql, [id]);
  return result.rows[0] ?? null;
}

export async function createTodo(input: CreateTodoInput): Promise<Todo> {
  const sql = `
    INSERT INTO todos (title, description, priority, category, due_date)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING ${TODO_COLUMNS}
  `;
  const params = [
    input.title,
    input.description ?? null,
    input.priority ?? 'medium',
    input.category ?? null,
    input.due_date ?? null,
  ];
  const result = await pool.query<Todo>(sql, params);
  return result.rows[0];
}

const UPDATABLE_FIELDS: Array<keyof UpdateTodoInput> = [
  'title',
  'description',
  'completed',
  'priority',
  'category',
  'due_date',
];

export async function updateTodo(
  id: string,
  input: UpdateTodoInput
): Promise<Todo | null> {
  const setClauses: string[] = [];
  const params: unknown[] = [];

  for (const field of UPDATABLE_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(input, field)) {
      params.push(input[field] ?? null);
      setClauses.push(`${field} = $${params.length}`);
    }
  }

  if (setClauses.length === 0) {
    return findTodoById(id);
  }

  params.push(id);
  const sql = `
    UPDATE todos
    SET ${setClauses.join(', ')}
    WHERE id = $${params.length}
    RETURNING ${TODO_COLUMNS}
  `;

  const result = await pool.query<Todo>(sql, params);
  return result.rows[0] ?? null;
}

export async function toggleTodoCompleted(id: string): Promise<Todo | null> {
  const sql = `
    UPDATE todos
    SET completed = NOT completed
    WHERE id = $1
    RETURNING ${TODO_COLUMNS}
  `;
  const result = await pool.query<Todo>(sql, [id]);
  return result.rows[0] ?? null;
}

export async function deleteTodo(id: string): Promise<boolean> {
  const sql = `DELETE FROM todos WHERE id = $1 RETURNING id`;
  const result = await pool.query<{ id: string }>(sql, [id]);
  return (result.rowCount ?? 0) > 0;
}

export async function clearCompletedTodos(): Promise<number> {
  const sql = `DELETE FROM todos WHERE completed = TRUE`;
  const result = await pool.query(sql);
  return result.rowCount ?? 0;
}
