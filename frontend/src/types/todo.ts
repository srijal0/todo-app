export type TodoPriority = 'low' | 'medium' | 'high';
export type TodoStatusFilter = 'all' | 'active' | 'completed';
export type TodoSortField = 'created_at' | 'due_date' | 'priority';
export type SortOrder = 'asc' | 'desc';

export interface Todo {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  priority: TodoPriority;
  category: string | null;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface TodoStats {
  total: number;
  active: number;
  completed: number;
  overdue: number;
}

export interface TodoListResponse {
  todos: Todo[];
  stats: TodoStats;
  categories: string[];
}

export interface TodoFilters {
  status: TodoStatusFilter;
  priority: TodoPriority | '';
  category: string;
  search: string;
  sortBy: TodoSortField;
  order: SortOrder;
}

export interface CreateTodoPayload {
  title: string;
  description?: string | null;
  priority?: TodoPriority;
  category?: string | null;
  due_date?: string | null;
}

export interface UpdateTodoPayload {
  title?: string;
  description?: string | null;
  completed?: boolean;
  priority?: TodoPriority;
  category?: string | null;
  due_date?: string | null;
}
