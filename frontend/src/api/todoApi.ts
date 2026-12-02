import type {
  CreateTodoPayload,
  Todo,
  TodoFilters,
  TodoListResponse,
  UpdateTodoPayload,
} from '../types/todo';

const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  public readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const detailMsg = data?.error?.details?.[0]?.message;
    const message =
      detailMsg || data?.error?.message || `Request failed (${response.status})`;
    throw new ApiError(message, response.status);
  }

  return data as T;
}

export function fetchTodos(
  filters: TodoFilters,
  signal?: AbortSignal
): Promise<TodoListResponse> {
  const params = new URLSearchParams();
  params.set('status', filters.status);
  params.set('sortBy', filters.sortBy);
  params.set('order', filters.order);
  if (filters.priority) params.set('priority', filters.priority);
  if (filters.category) params.set('category', filters.category);
  if (filters.search.trim()) params.set('search', filters.search.trim());

  return request<TodoListResponse>(`/api/todos?${params.toString()}`, { signal });
}

export async function createTodo(payload: CreateTodoPayload): Promise<Todo> {
  const data = await request<{ todo: Todo }>('/api/todos', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.todo;
}

export async function updateTodo(
  id: string,
  payload: UpdateTodoPayload
): Promise<Todo> {
  const data = await request<{ todo: Todo }>(`/api/todos/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return data.todo;
}

export async function toggleTodo(id: string): Promise<Todo> {
  const data = await request<{ todo: Todo }>(`/api/todos/${id}/toggle`, {
    method: 'PATCH',
  });
  return data.todo;
}

export async function deleteTodo(id: string): Promise<void> {
  await request<{ message: string; id: string }>(`/api/todos/${id}`, {
    method: 'DELETE',
  });
}

export async function clearCompletedTodos(): Promise<{ deletedCount: number }> {
  return request<{ message: string; deletedCount: number }>(
    '/api/todos/completed',
    { method: 'DELETE' }
  );
}
