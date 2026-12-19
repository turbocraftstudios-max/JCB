import {
  Clock,
  MapPin,
  MessageCircle,
  Pencil,
  Phone,
  Trash2,
} from 'lucide-react';
import {
  calculateBill,
  calculateDaysInclusive,
  formatDateRange,
  formatHoursLabel,
  formatINR,
  formatTime12h,
} from '../lib/calculator';
import type { CustomerEntry } from '../types';

interface CustomerCardProps {
  customer: CustomerEntry;
  onQuickUpdate: (customer: CustomerEntry) => void;
  onShareWhatsApp: (customer: CustomerEntry) => void;
  onEdit: (customer: CustomerEntry) => void;
  onDelete: (customer: CustomerEntry) => void;
}

export function CustomerCard({
  customer,
  onQuickUpdate,
  onShareWhatsApp,
  onEdit,
  onDelete,
}: CustomerCardProps) {
  const days = calculateDaysInclusive(customer.startDate, customer.endDate);
  const { totalBill, pendingBalance, isSettled } = calculateBill(
    customer.hours,
    customer.ratePerHour,
    customer.amountPaid,
  );

  return (
    <article
      data-testid={`customer-card-${customer.id}`}
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col gap-4 transition-shadow duration-150 hover:shadow-sm"
    >
      {/* Top row: Customer identity & payment status text */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-lg font-bold text-slate-900 leading-snug truncate">
            {customer.name}
          </h3>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600 mt-1">
            {customer.phone && (
              <a
                href={`tel:${customer.phone}`}
                className="inline-flex items-center gap-1 hover:text-slate-900 tabular-nums"
              >
                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {customer.phone}
              </a>
            )}
            {customer.phone && customer.location && (
              <span aria-hidden="true" className="text-slate-300">·</span>
            )}
            {customer.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate max-w-[200px] sm:max-w-none">{customer.location}</span>
              </span>
            )}
          </div>
        </div>

        <span
          className={`text-xs font-bold whitespace-nowrap shrink-0 ${
            isSettled ? 'text-emerald-700' : 'text-orange-700'
          }`}
        >
          {isSettled ? 'Settled' : 'Pending'}
        </span>
      </div>

      {/* Work Schedule & Notes (clean unboxed metadata line) */}
      <div className="text-xs text-slate-600 space-y-1 border-t border-slate-100 pt-3">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
          <span className="font-semibold text-slate-800">
            {formatDateRange(customer.startDate, customer.endDate)}
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span>{days} {days === 1 ? 'day' : 'days'}</span>
          {customer.hoursMode === 'time' && customer.startTime && customer.endTime && (
            <>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>
                {formatTime12h(customer.startTime)} – {formatTime12h(customer.endTime)}
              </span>
            </>
          )}
        </p>
        {customer.workNotes && (
          <p className="text-slate-500">{customer.workNotes}</p>
        )}
      </div>

      {/* Billing Breakdown Strip (flat hairline dividers, no nested cards) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-100 pt-3 tabular-nums">
        <div>
          <p className="text-[11px] font-medium text-slate-500">Hours × Rate</p>
          <p className="text-sm font-bold text-slate-900 mt-0.5">
            {formatHoursLabel(customer.hours)} × {formatINR(customer.ratePerHour)}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-medium text-slate-500">Total Bill</p>
          <p className="font-display text-base font-bold text-slate-900 mt-0.5">
            {formatINR(totalBill)}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-medium text-slate-500">Paid / Advance</p>
          <p className="font-display text-base font-bold text-blue-700 mt-0.5">
            {formatINR(customer.amountPaid)}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-medium text-slate-500">Pending Balance</p>
          <p
            className={`font-display text-base font-bold mt-0.5 ${
              pendingBalance > 0 ? 'text-orange-700' : 'text-emerald-700'
            }`}
          >
            {formatINR(pendingBalance)}
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={() => onShareWhatsApp(customer)}
          aria-label={`Share bill on WhatsApp for ${customer.name}`}
          className="flex-1 min-w-[155px] min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap active:scale-[0.98]"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          Share on WhatsApp
        </button>

        <button
          type="button"
          onClick={() => onQuickUpdate(customer)}
          aria-label={`Edit hours or add payment for ${customer.name}`}
          className="min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap active:scale-[0.98]"
        >
          <Clock className="w-4 h-4 shrink-0" />
          Hours / Pay
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(customer)}
            aria-label={`Edit ${customer.name}`}
            className="w-11 h-11 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(customer)}
            aria-label={`Delete ${customer.name}`}
            className="w-11 h-11 rounded-xl text-red-600 hover:text-red-700 hover:bg-red-50 border border-slate-200 hover:border-red-200 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
