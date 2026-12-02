import { Calendar, Check, Pencil, Tag, Trash2 } from 'lucide-react';
import type { Todo, TodoPriority } from '../types/todo';
import { formatDueDate, isDueToday, isOverdue } from '../utils/date';

interface TodoItemProps {
  todo: Todo;
  onToggle: (todo: Todo) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
}

const PRIORITY_STYLES: Record<TodoPriority, string> = {
  high: 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-400/20',
  medium:
    'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-400/20',
  low: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-400/20',
};

export function TodoItem({ todo, onToggle, onEdit, onDelete }: TodoItemProps) {
  const overdue = isOverdue(todo.due_date, todo.completed);
  const dueToday = !todo.completed && isDueToday(todo.due_date);

  return (
    <li
      className={`group rounded-xl border bg-white p-4 shadow-sm transition hover:border-slate-300 dark:bg-slate-900 dark:hover:border-slate-700 ${
        todo.completed
          ? 'border-slate-200/80 bg-slate-50/70 dark:border-slate-800/80 dark:bg-slate-900/60'
          : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => onToggle(todo)}
          aria-label={
            todo.completed
              ? `Mark "${todo.title}" as active`
              : `Mark "${todo.title}" as completed`
          }
          aria-pressed={todo.completed}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${
            todo.completed
              ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
              : 'border-slate-300 bg-white hover:border-indigo-500 dark:border-slate-600 dark:bg-slate-950 dark:hover:border-indigo-400'
          }`}
        >
          {todo.completed && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3
              className={`text-sm font-medium leading-snug break-words ${
                todo.completed
                  ? 'text-slate-400 line-through dark:text-slate-500'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {todo.title}
            </h3>

            <div className="flex shrink-0 items-center gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
              <button
                type="button"
                onClick={() => onEdit(todo)}
                aria-label={`Edit "${todo.title}"`}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(todo)}
                aria-label={`Delete "${todo.title}"`}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {todo.description && (
            <p
              className={`mt-1 whitespace-pre-line text-xs leading-relaxed break-words ${
                todo.completed
                  ? 'text-slate-400 dark:text-slate-500'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {todo.description}
            </p>
          )}

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium capitalize ring-1 ring-inset ${PRIORITY_STYLES[todo.priority]}`}
            >
              {todo.priority}
            </span>

            {todo.category && (
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <Tag className="h-3 w-3" aria-hidden="true" />
                {todo.category}
              </span>
            )}

            {todo.due_date && (
              <span
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                  overdue
                    ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                    : dueToday
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <Calendar className="h-3 w-3" aria-hidden="true" />
                {overdue
                  ? `Overdue · ${formatDueDate(todo.due_date)}`
                  : dueToday
                    ? 'Due today'
                    : formatDueDate(todo.due_date)}
              </span>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}
