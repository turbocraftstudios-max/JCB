import { Fuel, Pencil, Settings2, Trash2, UserCheck, Wrench } from 'lucide-react';
import { formatINR, formatShortDate, formatTime12h } from '../lib/calculator';
import type { ExpenseCategory, ExpenseEntry } from '../types';

interface ExpenseCardProps {
  expense: ExpenseEntry;
  onEdit: (expense: ExpenseEntry) => void;
  onDelete: (expense: ExpenseEntry) => void;
}

const CATEGORY_STYLES: Record<
  ExpenseCategory,
  { icon: typeof Fuel; bg: string; text: string }
> = {
  Diesel: {
    icon: Fuel,
    bg: 'bg-amber-50',
    text: 'text-amber-700',
  },
  'Repair/Parts': {
    icon: Wrench,
    bg: 'bg-slate-100',
    text: 'text-slate-700',
  },
  Service: {
    icon: Settings2,
    bg: 'bg-blue-50',
    text: 'text-blue-700',
  },
  Operator: {
    icon: UserCheck,
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
  },
};

export function ExpenseCard({ expense, onEdit, onDelete }: ExpenseCardProps) {
  const style = CATEGORY_STYLES[expense.category];
  const Icon = style.icon;
  const sameDate = expense.startDate === expense.endDate;

  const scheduleDate = sameDate
    ? formatShortDate(expense.startDate)
    : `${formatShortDate(expense.startDate)} – ${formatShortDate(expense.endDate)}`;
  const scheduleTime = `${formatTime12h(expense.startTime)} – ${formatTime12h(expense.endTime)}`;

  return (
    <article
      data-testid={`expense-card-${expense.id}`}
      className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 transition-shadow duration-150 hover:shadow-sm"
    >
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <div
          className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl ${style.bg} ${style.text} flex items-center justify-center shrink-0 mt-0.5`}
        >
          <Icon className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs">
            <span className="font-bold text-slate-900">{expense.category}</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="text-slate-500 tabular-nums whitespace-nowrap">{scheduleDate}</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="text-slate-500 tabular-nums whitespace-nowrap">{scheduleTime}</span>
          </div>
          <p className="text-sm font-medium text-slate-800 mt-1 leading-snug break-words">
            {expense.description}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-3 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-slate-100 shrink-0">
        <p className="font-display text-lg font-bold text-red-700 tabular-nums whitespace-nowrap">
          -{formatINR(expense.cost)}
        </p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onEdit(expense)}
            aria-label={`Edit expense ${expense.description}`}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(expense)}
            aria-label={`Delete expense ${expense.description}`}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl text-red-600 hover:text-red-700 hover:bg-red-50 border border-slate-200 hover:border-red-200 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
