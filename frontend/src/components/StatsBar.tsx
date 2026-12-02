import { AlertCircle, CheckCircle2, Clock, ListTodo } from 'lucide-react';
import type { TodoStats } from '../types/todo';

interface StatsBarProps {
  stats: TodoStats;
}

export function StatsBar({ stats }: StatsBarProps) {
  const completionPct =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  const cards = [
    {
      label: 'Total',
      value: stats.total,
      icon: ListTodo,
      accent: 'text-indigo-600 dark:text-indigo-400',
      bg: 'bg-indigo-50 dark:bg-indigo-950/50',
    },
    {
      label: 'Active',
      value: stats.active,
      icon: Clock,
      accent: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-50 dark:bg-amber-950/50',
    },
    {
      label: 'Completed',
      value: stats.completed,
      icon: CheckCircle2,
      accent: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-950/50',
    },
    {
      label: 'Overdue',
      value: stats.overdue,
      icon: AlertCircle,
      accent: 'text-rose-600 dark:text-rose-400',
      bg: 'bg-rose-50 dark:bg-rose-950/50',
    },
  ];

  return (
    <section aria-label="Task summary" className="space-y-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {card.label}
                </p>
                <p className="mt-0.5 text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {card.value}
                </p>
              </div>
              <div className={`rounded-lg p-2 ${card.bg} ${card.accent}`}>
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
            </div>
          );
        })}
      </div>

      {stats.total > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Overall progress</span>
            <span className="font-medium tabular-nums text-slate-700 dark:text-slate-200">
              {completionPct}% ({stats.completed}/{stats.total})
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300 dark:bg-indigo-500"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      )}
    </section>
  );
}
