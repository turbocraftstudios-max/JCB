import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { calculateBill, formatHoursLabel, formatINR } from '../lib/calculator';
import type { CustomerEntry } from '../types';

interface PaymentModalProps {
  customer: CustomerEntry;
  onSave: (customerId: string, updatedHours: number, updatedPaid: number) => void;
  onClose: () => void;
  onTapSound: () => void;
}

export function PaymentModal({
  customer,
  onSave,
  onClose,
  onTapSound,
}: PaymentModalProps) {
  const [hours, setHours] = useState(String(customer.hours));
  const [paid, setPaid] = useState(String(customer.amountPaid));
  const [addAmount, setAddAmount] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const numericHours = Math.max(0, Number.parseFloat(hours) || 0);
  const basePaid = Math.max(0, Number.parseFloat(paid) || 0);
  const added = Math.max(0, Number.parseFloat(addAmount) || 0);
  const finalPaid = Math.round((basePaid + added) * 100) / 100;
  const preview = calculateBill(numericHours, customer.ratePerHour, finalPaid);

  const handleMarkFullPaid = () => {
    onTapSound();
    const total = Math.round(numericHours * customer.ratePerHour * 100) / 100;
    setPaid(String(total));
    setAddAmount('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (numericHours <= 0) {
      setError('Hours must be greater than 0.');
      return;
    }
    setError('');
    onSave(customer.id, numericHours, finalPaid);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-900/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-update-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white border border-slate-200 rounded-t-3xl sm:rounded-2xl shadow-xl animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1 bg-slate-300 rounded-full mx-auto mt-2.5" />

        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200">
          <div className="min-w-0">
            <h2 id="quick-update-title" className="font-display text-lg font-bold text-slate-900 truncate">
              Update Hours / Payment
            </h2>
            <p className="text-xs text-slate-500 truncate mt-0.5">
              {customer.name} · {formatINR(customer.ratePerHour)}/hr
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick update"
            className="w-10 h-10 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div role="alert" className="text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="quick-hours" className="block text-xs font-semibold text-slate-700 mb-1">
              Edit Total Hours
            </label>
            <input
              id="quick-hours"
              type="number"
              step="0.25"
              min="0"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 text-sm font-semibold bg-white border border-slate-300 rounded-xl text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="quick-paid-total" className="block text-xs font-semibold text-slate-700 mb-1">
                Paid So Far (₹)
              </label>
              <input
                id="quick-paid-total"
                type="number"
                step="50"
                min="0"
                value={paid}
                onChange={(e) => setPaid(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm font-semibold bg-white border border-slate-300 rounded-xl text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-500"
              />
            </div>
            <div>
              <label htmlFor="quick-add-payment" className="block text-xs font-semibold text-emerald-700 mb-1">
                + Add Payment (₹)
              </label>
              <input
                id="quick-add-payment"
                type="number"
                step="50"
                min="0"
                value={addAmount}
                onChange={(e) => setAddAmount(e.target.value)}
                placeholder="e.g. 2000"
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm font-semibold bg-white border border-emerald-300 rounded-xl text-slate-900 tabular-nums placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-500"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleMarkFullPaid}
            className="w-full min-h-[44px] text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-colors cursor-pointer"
          >
            Mark Full Bill Paid ({formatINR(Math.round(numericHours * customer.ratePerHour * 100) / 100)})
          </button>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-center justify-between gap-2 text-sm tabular-nums">
            <div>
              <p className="text-xs text-slate-500">Updated Bill ({formatHoursLabel(numericHours)})</p>
              <p className="font-display font-bold text-slate-900 text-base">{formatINR(preview.totalBill)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">New Pending</p>
              <p className={`font-display font-bold text-base ${preview.pendingBalance > 0 ? 'text-orange-700' : 'text-emerald-700'}`}>
                {formatINR(preview.pendingBalance)}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-6 py-2 text-sm font-bold text-[#1E293B] bg-[#F59E0B] hover:bg-[#EAB308] rounded-xl transition-colors cursor-pointer active:scale-[0.98]"
            >
              Save Update
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
