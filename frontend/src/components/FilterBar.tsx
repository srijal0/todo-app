import { ArrowUpDown, Search, Trash2, X } from 'lucide-react';
import type { RefObject } from 'react';
import type {
  TodoFilters,
  TodoPriority,
  TodoSortField,
  TodoStatusFilter,
} from '../types/todo';

interface FilterBarProps {
  filters: TodoFilters;
  categories: string[];
  completedCount: number;
  searchInputRef: RefObject<HTMLInputElement>;
  onChange: (next: Partial<TodoFilters>) => void;
  onClearCompleted: () => void;
}

const STATUS_TABS: Array<{ value: TodoStatusFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

export function FilterBar({
  filters,
  categories,
  completedCount,
  searchInputRef,
  onChange,
  onClearCompleted,
}: FilterBarProps) {
  return (
    <section
      aria-label="Filter and sort tasks"
      className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Task status filter"
          className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800"
        >
          {STATUS_TABS.map((tab) => {
            const active = filters.status === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChange({ status: tab.value })}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value })}
            placeholder="Search tasks... (press /)"
            aria-label="Search tasks"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onChange({ search: '' })}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by priority"
            value={filters.priority}
            onChange={(e) =>
              onChange({ priority: e.target.value as TodoPriority | '' })
            }
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
          >
            <option value="">All priorities</option>
            <option value="high">High priority</option>
            <option value="medium">Medium priority</option>
            <option value="low">Low priority</option>
          </select>

          {categories.length > 0 && (
            <select
              aria-label="Filter by category"
              value={filters.category}
              onChange={(e) => onChange({ category: e.target.value })}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
            >
              <option value="">All categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          )}

          <div className="inline-flex items-center gap-1">
            <select
              aria-label="Sort tasks by"
              value={filters.sortBy}
              onChange={(e) =>
                onChange({ sortBy: e.target.value as TodoSortField })
              }
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
            >
              <option value="created_at">Sort: Created</option>
              <option value="due_date">Sort: Due date</option>
              <option value="priority">Sort: Priority</option>
            </select>
            <button
              type="button"
              onClick={() =>
                onChange({ order: filters.order === 'asc' ? 'desc' : 'asc' })
              }
              title={`Order: ${filters.order === 'asc' ? 'Ascending' : 'Descending'}`}
              aria-label={`Toggle sort order (currently ${filters.order})`}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              <span className="uppercase">{filters.order}</span>
            </button>
          </div>
        </div>

        {completedCount > 0 && (
          <button
            type="button"
            onClick={onClearCompleted}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear completed ({completedCount})
          </button>
        )}
      </div>
    </section>
  );
}
