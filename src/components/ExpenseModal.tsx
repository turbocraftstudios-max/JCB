import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { getTodayIso } from '../lib/calculator';
import type { ExpenseCategory, ExpenseEntry } from '../types';

interface ExpenseModalProps {
  initialExpense: ExpenseEntry | null;
  onSave: (data: Omit<ExpenseEntry, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => void;
  onClose: () => void;
  onTapSound: () => void;
}

const CATEGORIES: ExpenseCategory[] = ['Diesel', 'Repair/Parts', 'Service', 'Operator'];

export function ExpenseModal({
  initialExpense,
  onSave,
  onClose,
  onTapSound,
}: ExpenseModalProps) {
  const today = getTodayIso();

  const [category, setCategory] = useState<ExpenseCategory>(initialExpense?.category ?? 'Diesel');
  const [startDate, setStartDate] = useState(initialExpense?.startDate ?? today);
  const [startTime, setStartTime] = useState(initialExpense?.startTime ?? '08:00');
  const [endDate, setEndDate] = useState(initialExpense?.endDate ?? today);
  const [endTime, setEndTime] = useState(initialExpense?.endTime ?? '09:00');
  const [description, setDescription] = useState(initialExpense?.description ?? '');
  const [cost, setCost] = useState(initialExpense ? String(initialExpense.cost) : '');
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedDesc = description.trim();
    const numericCost = Number.parseFloat(cost);
    if (!trimmedDesc) {
      setError('Please enter a short description of the expense.');
      return;
    }
    if (!Number.isFinite(numericCost) || numericCost <= 0) {
      setError('Please enter a cost greater than ₹0.');
      return;
    }
    if (endDate < startDate) {
      setError('End date cannot be earlier than start date.');
      return;
    }

    setError('');
    onSave(
      {
        category,
        startDate,
        startTime,
        endDate,
        endTime,
        description: trimmedDesc,
        cost: Math.round(numericCost * 100) / 100,
      },
      initialExpense?.id,
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-900/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="expense-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[92vh] flex flex-col bg-white border border-slate-200 rounded-t-3xl sm:rounded-2xl shadow-xl animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1 bg-slate-300 rounded-full mx-auto mt-2.5 shrink-0" />

        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200 shrink-0">
          <h2
            id="expense-modal-title"
            className="font-display text-lg font-bold text-slate-900"
          >
            {initialExpense ? 'Edit Expense' : 'Add Maintenance / Diesel Expense'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close expense form"
            className="w-10 h-10 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form id="expense-form" onSubmit={handleSubmit} className="overflow-y-auto px-5 py-4 space-y-4">
          {error && (
            <div
              role="alert"
              className="text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"
            >
              {error}
            </div>
          )}

          {/* Category */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              Expense Category
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      onTapSound();
                      setCategory(cat);
                    }}
                    className={`min-h-[42px] px-3 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#1E293B] text-white border-[#1E293B]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50 hover:border-amber-300'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Maintenance Start Date/Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="exp-start-date" className="block text-xs font-semibold text-slate-700 mb-1">
                Start Date
              </label>
              <input
                id="exp-start-date"
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  if (endDate < e.target.value) setEndDate(e.target.value);
                }}
                className="w-full min-h-[44px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-500"
              />
            </div>
            <div>
              <label htmlFor="exp-start-time" className="block text-xs font-semibold text-slate-700 mb-1">
                Start Time
              </label>
              <input
                id="exp-start-time"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-500"
              />
            </div>
          </div>

          {/* Maintenance End Date/Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="exp-end-date" className="block text-xs font-semibold text-slate-700 mb-1">
                End Date
              </label>
              <input
                id="exp-end-date"
                type="date"
                value={endDate}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-500"
              />
            </div>
            <div>
              <label htmlFor="exp-end-time" className="block text-xs font-semibold text-slate-700 mb-1">
                End Time
              </label>
              <input
                id="exp-end-time"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-500"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="exp-desc" className="block text-xs font-semibold text-slate-700 mb-1">
              Description *
            </label>
            <input
              id="exp-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. 50L Diesel refill, Hydraulic oil change"
              className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-500"
            />
          </div>

          {/* Cost */}
          <div>
            <label htmlFor="exp-cost" className="block text-xs font-semibold text-slate-700 mb-1">
              Cost (₹) *
            </label>
            <input
              id="exp-cost"
              type="number"
              step="10"
              min="0"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              placeholder="e.g. 4500"
              className="w-full min-h-[44px] px-3.5 py-2.5 text-base font-bold bg-white border border-slate-300 rounded-xl text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-500"
            />
          </div>
        </form>

        <div className="flex items-center justify-end gap-2.5 px-5 py-4 border-t border-slate-200 bg-slate-50/70 rounded-b-2xl shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="expense-form"
            className="min-h-[44px] px-6 py-2 text-sm font-bold text-[#1E293B] bg-[#F59E0B] hover:bg-[#EAB308] border border-amber-600/30 rounded-xl transition-colors cursor-pointer active:scale-[0.98]"
          >
            {initialExpense ? 'Save Changes' : 'Save Expense'}
          </button>
        </div>
      </div>
    </div>
  );
}
