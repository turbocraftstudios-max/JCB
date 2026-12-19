import { useEffect, useState, type FormEvent } from 'react';
import { Clock, X } from 'lucide-react';
import {
  calculateBill,
  calculateDaysInclusive,
  calculateHoursFromTimes,
  formatHoursLabel,
  formatINR,
  getTodayIso,
} from '../lib/calculator';
import type { CustomerEntry, HoursMode } from '../types';

interface CustomerModalProps {
  initialCustomer: CustomerEntry | null;
  onSave: (data: Omit<CustomerEntry, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => void;
  onClose: () => void;
  onTapSound: () => void;
}

const QUICK_HOURS = [1, 2, 4, 6, 7, 8, 10, 12];

export function CustomerModal({
  initialCustomer,
  onSave,
  onClose,
  onTapSound,
}: CustomerModalProps) {
  const today = getTodayIso();

  const [name, setName] = useState(initialCustomer?.name ?? '');
  const [phone, setPhone] = useState(initialCustomer?.phone ?? '');
  const [location, setLocation] = useState(initialCustomer?.location ?? '');
  const [startDate, setStartDate] = useState(initialCustomer?.startDate ?? today);
  const [endDate, setEndDate] = useState(initialCustomer?.endDate ?? today);
  const [hoursMode, setHoursMode] = useState<HoursMode>(initialCustomer?.hoursMode ?? 'direct');
  const [startTime, setStartTime] = useState(initialCustomer?.startTime ?? '08:00');
  const [endTime, setEndTime] = useState(initialCustomer?.endTime ?? '14:00');
  const [directHours, setDirectHours] = useState(
    initialCustomer ? String(initialCustomer.hours) : '6',
  );
  const [ratePerHour, setRatePerHour] = useState(
    initialCustomer ? String(initialCustomer.ratePerHour) : '1200',
  );
  const [amountPaid, setAmountPaid] = useState(
    initialCustomer ? String(initialCustomer.amountPaid) : '0',
  );
  const [workNotes, setWorkNotes] = useState(initialCustomer?.workNotes ?? '');
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const totalDays = calculateDaysInclusive(startDate, endDate);
  const computedHours =
    hoursMode === 'time'
      ? calculateHoursFromTimes(startTime, endTime, totalDays)
      : Math.max(0, Number.parseFloat(directHours) || 0);
  const numericRate = Math.max(0, Number.parseFloat(ratePerHour) || 0);
  const numericPaid = Math.max(0, Number.parseFloat(amountPaid) || 0);
  const billPreview = calculateBill(computedHours, numericRate, numericPaid);

  const handleModeSwitch = (mode: HoursMode) => {
    onTapSound();
    if (mode === 'direct' && hoursMode === 'time') {
      const calculated = calculateHoursFromTimes(startTime, endTime, totalDays);
      if (calculated > 0) {
        setDirectHours(String(calculated));
      }
    }
    setHoursMode(mode);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Please enter the customer name.');
      return;
    }
    if (!startDate || !endDate) {
      setError('Please select both start and end dates.');
      return;
    }
    if (endDate < startDate) {
      setError('End date cannot be earlier than start date.');
      return;
    }
    if (computedHours <= 0) {
      setError('Total machine hours must be greater than 0.');
      return;
    }
    if (numericRate <= 0) {
      setError('Rate per hour must be greater than ₹0.');
      return;
    }

    setError('');
    onSave(
      {
        name: trimmedName,
        phone: phone.trim(),
        location: location.trim(),
        startDate,
        endDate,
        hoursMode,
        startTime,
        endTime,
        hours: computedHours,
        ratePerHour: numericRate,
        amountPaid: numericPaid,
        workNotes: workNotes.trim(),
      },
      initialCustomer?.id,
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-900/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[92vh] flex flex-col bg-white border border-slate-200 rounded-t-3xl sm:rounded-2xl shadow-xl animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab indicator */}
        <div className="sm:hidden w-10 h-1 bg-slate-300 rounded-full mx-auto mt-2.5 shrink-0" />

        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200 shrink-0">
          <h2
            id="customer-modal-title"
            className="font-display text-lg font-bold text-slate-900"
          >
            {initialCustomer ? 'Edit Customer & Work Bill' : 'Add Customer & Work Log'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="w-10 h-10 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form id="customer-work-form" onSubmit={handleSubmit} className="overflow-y-auto px-5 py-4 space-y-4">
          {error && (
            <div
              role="alert"
              className="text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"
            >
              {error}
            </div>
          )}

          {/* Customer Details */}
          <div className="space-y-3">
            <div>
              <label htmlFor="cust-name" className="block text-xs font-semibold text-slate-700 mb-1">
                Customer Name *
              </label>
              <input
                id="cust-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Suresh Yadav"
                autoFocus
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="cust-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile Number
                </label>
                <input
                  id="cust-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98XXXXXXXX"
                  className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-500"
                />
              </div>
              <div>
                <label htmlFor="cust-location" className="block text-xs font-semibold text-slate-700 mb-1">
                  Site Location
                </label>
                <input
                  id="cust-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Bypass Road Plot"
                  className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          <hr className="border-slate-200" />

          {/* Dates & Auto-Days */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">Work Dates</span>
              <span className="text-xs font-semibold text-amber-800 tabular-nums">
                Total: {totalDays} {totalDays === 1 ? 'Day' : 'Days'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="cust-start-date" className="block text-xs text-slate-500 mb-1">
                  Start Date
                </label>
                <input
                  id="cust-start-date"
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
                <label htmlFor="cust-end-date" className="block text-xs text-slate-500 mb-1">
                  End Date
                </label>
                <input
                  id="cust-end-date"
                  type="date"
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          {/* Hours Mode Switch */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                Machine Hours
              </span>
              <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => handleModeSwitch('direct')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    hoursMode === 'direct'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Direct Hours
                </button>
                <button
                  type="button"
                  onClick={() => handleModeSwitch('time')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    hoursMode === 'time'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Start / End Time
                </button>
              </div>
            </div>

            {hoursMode === 'direct' ? (
              <div className="space-y-2">
                <label htmlFor="cust-hours" className="sr-only">
                  Total hours
                </label>
                <input
                  id="cust-hours"
                  type="number"
                  step="0.25"
                  min="0"
                  value={directHours}
                  onChange={(e) => setDirectHours(e.target.value)}
                  placeholder="Enter hours (e.g. 6, 7, 12)"
                  className="w-full min-h-[44px] px-3.5 py-2.5 text-sm font-semibold bg-white border border-slate-300 rounded-xl text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-500"
                />
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_HOURS.map((h) => {
                    const active = Number.parseFloat(directHours) === h;
                    return (
                      <button
                        key={h}
                        type="button"
                        onClick={() => {
                          onTapSound();
                          setDirectHours(String(h));
                        }}
                        className={`min-h-[36px] px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer tabular-nums ${
                          active
                            ? 'bg-[#1E293B] text-white border-[#1E293B]'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50 hover:border-amber-300'
                        }`}
                      >
                        {h}h
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="cust-start-time" className="block text-xs text-slate-500 mb-1">
                    Start Time
                  </label>
                  <input
                    id="cust-start-time"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-500"
                  />
                </div>
                <div>
                  <label htmlFor="cust-end-time" className="block text-xs text-slate-500 mb-1">
                    End Time
                  </label>
                  <input
                    id="cust-end-time"
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-500"
                  />
                </div>
                <p className="col-span-2 text-xs text-slate-600 tabular-nums">
                  Auto-calculated duration: <strong className="text-slate-900">{formatHoursLabel(computedHours)}</strong>
                  {totalDays > 1 ? ` across ${totalDays} days` : ''}
                </p>
              </div>
            )}
          </div>

          {/* Rate & Paid */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="cust-rate" className="block text-xs font-semibold text-slate-700 mb-1">
                Rate per Hour (₹) *
              </label>
              <input
                id="cust-rate"
                type="number"
                step="10"
                min="0"
                value={ratePerHour}
                onChange={(e) => setRatePerHour(e.target.value)}
                placeholder="1200"
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm font-semibold bg-white border border-slate-300 rounded-xl text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-500"
              />
            </div>
            <div>
              <label htmlFor="cust-paid" className="block text-xs font-semibold text-slate-700 mb-1">
                Amount Paid / Advance (₹)
              </label>
              <input
                id="cust-paid"
                type="number"
                step="50"
                min="0"
                value={amountPaid}
                onChange={(e) => setAmountPaid(e.target.value)}
                placeholder="0"
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm font-semibold bg-white border border-slate-300 rounded-xl text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-500"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label htmlFor="cust-notes" className="block text-xs font-semibold text-slate-700 mb-1">
              Work Description (Optional)
            </label>
            <input
              id="cust-notes"
              type="text"
              value={workNotes}
              onChange={(e) => setWorkNotes(e.target.value)}
              placeholder="e.g. Digging, levelling, trench work"
              className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-500"
            />
          </div>

          {/* Live Calculation Strip */}
          <div className="bg-amber-50/90 border border-amber-200 rounded-xl p-3.5 grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-[11px] font-medium text-amber-900/75">Total Bill</p>
              <p className="font-display text-base sm:text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                {formatINR(billPreview.totalBill)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-amber-900/75">Advance/Paid</p>
              <p className="font-display text-base sm:text-lg font-bold text-blue-700 tabular-nums mt-0.5">
                {formatINR(numericPaid)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-amber-900/75">Pending</p>
              <p
                className={`font-display text-base sm:text-lg font-bold tabular-nums mt-0.5 ${
                  billPreview.pendingBalance > 0 ? 'text-orange-700' : 'text-emerald-700'
                }`}
              >
                {formatINR(billPreview.pendingBalance)}
              </p>
            </div>
          </div>
        </form>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 px-5 py-4 border-t border-slate-200 bg-slate-50/70 rounded-b-2xl shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="customer-work-form"
            className="min-h-[44px] px-6 py-2 text-sm font-bold text-[#1E293B] bg-[#F59E0B] hover:bg-[#EAB308] border border-amber-600/30 rounded-xl transition-colors cursor-pointer whitespace-nowrap active:scale-[0.98]"
          >
            {initialCustomer ? 'Save Changes' : 'Save Work Bill'}
          </button>
        </div>
      </div>
    </div>
  );
}
