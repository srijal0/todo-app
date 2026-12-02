import { CheckSquare, Moon, RefreshCw, Sun } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import * as todoApi from './api/todoApi';
import { EditTodoModal } from './components/EditTodoModal';
import { FilterBar } from './components/FilterBar';
import { StatsBar } from './components/StatsBar';
import { TodoForm } from './components/TodoForm';
import { TodoItem } from './components/TodoItem';
import type {
  CreateTodoPayload,
  Todo,
  TodoFilters,
  TodoStats,
  UpdateTodoPayload,
} from './types/todo';

const INITIAL_FILTERS: TodoFilters = {
  status: 'all',
  priority: '',
  category: '',
  search: '',
  sortBy: 'created_at',
  order: 'desc',
};

const EMPTY_STATS: TodoStats = {
  total: 0,
  active: 0,
  completed: 0,
  overdue: 0,
};

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [stats, setStats] = useState<TodoStats>(EMPTY_STATS);
  const [categories, setCategories] = useState<string[]>([]);
  const [filters, setFilters] = useState<TodoFilters>(INITIAL_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const saved = localStorage.getItem('todo_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('todo_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('todo_theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [filters.search]);

  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const loadTodos = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const data = await todoApi.fetchTodos(
          { ...filters, search: debouncedSearch },
          signal
        );
        setTodos(data.todos);
        setStats(data.stats);
        setCategories(data.categories);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setError(
          err instanceof Error
            ? err.message
            : 'Could not reach the backend server.'
        );
      } finally {
        setLoading(false);
      }
    },
    [
      filters.status,
      filters.priority,
      filters.category,
      filters.sortBy,
      filters.order,
      debouncedSearch,
    ]
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadTodos(controller.signal);
    return () => controller.abort();
  }, [loadTodos]);

  async function handleCreate(payload: CreateTodoPayload) {
    await todoApi.createTodo(payload);
    await loadTodos();
  }

  async function handleToggle(todo: Todo) {
    const previousTodos = todos;
    setTodos((prev) =>
      prev.map((item) =>
        item.id === todo.id ? { ...item, completed: !item.completed } : item
      )
    );
    try {
      await todoApi.toggleTodo(todo.id);
      await loadTodos();
    } catch (err) {
      setTodos(previousTodos);
      setError(err instanceof Error ? err.message : 'Failed to update task');
    }
  }

  async function handleSaveEdit(id: string, payload: UpdateTodoPayload) {
    await todoApi.updateTodo(id, payload);
    await loadTodos();
  }

  async function handleDelete(todo: Todo) {
    const previousTodos = todos;
    setTodos((prev) => prev.filter((item) => item.id !== todo.id));
    try {
      await todoApi.deleteTodo(todo.id);
      await loadTodos();
    } catch (err) {
      setTodos(previousTodos);
      setError(err instanceof Error ? err.message : 'Failed to delete task');
    }
  }

  async function handleClearCompleted() {
    try {
      await todoApi.clearCompletedTodos();
      await loadTodos();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to clear completed tasks'
      );
    }
  }

  const hasActiveFilters =
    filters.status !== 'all' ||
    Boolean(filters.priority) ||
    Boolean(filters.category) ||
    Boolean(filters.search.trim());

  return (
    <div className="min-h-screen bg-slate-50 transition-colors dark:bg-slate-950">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <header className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <CheckSquare className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                TaskFlow
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Full-Stack Todo Workspace · React & PostgreSQL
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDarkMode((prev) => !prev)}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </header>

        <main className="space-y-4">
          <StatsBar stats={stats} />

          <TodoForm
            existingCategories={categories}
            onCreate={handleCreate}
          />

          <FilterBar
            filters={filters}
            categories={categories}
            completedCount={stats.completed}
            searchInputRef={searchInputRef}
            onChange={(next) => setFilters((prev) => ({ ...prev, ...next }))}
            onClearCompleted={handleClearCompleted}
          />

          {error && (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={() => void loadTodos()}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-rose-100 px-2.5 py-1 text-xs font-medium text-rose-800 hover:bg-rose-200 dark:bg-rose-900/60 dark:text-rose-200"
              >
                <RefreshCw className="h-3 w-3" />
                Retry
              </button>
            </div>
          )}

          {loading && todos.length === 0 ? (
            <div className="space-y-3" aria-label="Loading tasks">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-20 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                />
              ))}
            </div>
          ) : todos.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                {hasActiveFilters
                  ? 'No tasks match your current filters.'
                  : 'Your task list is empty.'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {hasActiveFilters
                  ? 'Try clearing your search or switching filters.'
                  : 'Add your first task above to get started.'}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => setFilters(INITIAL_FILTERS)}
                  className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Reset filters
                </button>
              )}
            </div>
          ) : (
            <ul className="space-y-2.5" aria-label="Todo list">
              {todos.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  onToggle={handleToggle}
                  onEdit={setEditingTodo}
                  onDelete={handleDelete}
                />
              ))}
            </ul>
          )}
        </main>

        <EditTodoModal
          todo={editingTodo}
          existingCategories={categories}
          onClose={() => setEditingTodo(null)}
          onSave={handleSaveEdit}
        />
      </div>
    </div>
  );
}
