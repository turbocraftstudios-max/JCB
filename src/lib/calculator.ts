import type { CustomerEntry, DashboardTotals, ExpenseEntry } from '../types';

function roundMoney(value: number): number {
  return Math.round((Number.isFinite(value) ? value : 0) * 100) / 100;
}

function roundHours(value: number): number {
  return Math.round((Number.isFinite(value) ? value : 0) * 100) / 100;
}

export function calculateDaysInclusive(startDate: string, endDate: string): number {
  if (!startDate || !endDate) {
    return 1;
  }
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 1;
  }
  const diffMs = end.getTime() - start.getTime();
  const diffDays = Math.floor(diffMs / 86_400_000) + 1;
  return diffDays >= 1 ? diffDays : 1;
}

export function calculateHoursFromTimes(
  startTime: string,
  endTime: string,
  days = 1,
): number {
  if (!startTime || !endTime) {
    return 0;
  }
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  if ([sh, sm, eh, em].some((n) => Number.isNaN(n))) {
    return 0;
  }
  const startMins = sh * 60 + sm;
  let endMins = eh * 60 + em;
  if (endMins < startMins) {
    endMins += 24 * 60;
  }
  const dailyHours = (endMins - startMins) / 60;
  const safeDays = Math.max(1, Math.floor(days));
  // For multi-day jobs where startTime <= endTime, multiply daily shift hours across days;
  // for single-day or overnight shift, keep the single shift duration.
  if (safeDays > 1 && eh * 60 + em > sh * 60 + sm) {
    return roundHours(dailyHours * safeDays);
  }
  return roundHours(dailyHours);
}

export function calculateBill(hours: number, ratePerHour: number, amountPaid: number): {
  totalBill: number;
  pendingBalance: number;
  overpaidAmount: number;
  isSettled: boolean;
} {
  const safeHours = Math.max(0, Number.isFinite(hours) ? hours : 0);
  const safeRate = Math.max(0, Number.isFinite(ratePerHour) ? ratePerHour : 0);
  const safePaid = Math.max(0, Number.isFinite(amountPaid) ? amountPaid : 0);

  const totalBill = roundMoney(safeHours * safeRate);
  const diff = roundMoney(totalBill - safePaid);
  const pendingBalance = diff > 0 ? diff : 0;
  const overpaidAmount = diff < 0 ? Math.abs(diff) : 0;

  return {
    totalBill,
    pendingBalance,
    overpaidAmount,
    isSettled: totalBill > 0 ? pendingBalance === 0 : safePaid >= 0,
  };
}

export function calculateDashboardTotals(
  customers: CustomerEntry[],
  expenses: ExpenseEntry[],
): DashboardTotals {
  let totalEarned = 0;
  let totalReceived = 0;
  let totalHours = 0;
  let pendingCustomerCount = 0;

  for (const c of customers) {
    const bill = calculateBill(c.hours, c.ratePerHour, c.amountPaid);
    totalEarned += bill.totalBill;
    totalReceived += Math.max(0, Number.isFinite(c.amountPaid) ? c.amountPaid : 0);
    totalHours += Math.max(0, Number.isFinite(c.hours) ? c.hours : 0);
    if (bill.pendingBalance > 0) {
      pendingCustomerCount += 1;
    }
  }

  let totalExpenses = 0;
  for (const e of expenses) {
    totalExpenses += Math.max(0, Number.isFinite(e.cost) ? e.cost : 0);
  }

  totalEarned = roundMoney(totalEarned);
  totalReceived = roundMoney(totalReceived);
  totalExpenses = roundMoney(totalExpenses);
  const pendingBalance = roundMoney(totalEarned - totalReceived);
  const netProfit = roundMoney(totalEarned - totalExpenses);

  return {
    totalEarned,
    totalReceived,
    pendingBalance,
    totalExpenses,
    netProfit,
    totalHours: roundHours(totalHours),
    customerCount: customers.length,
    pendingCustomerCount,
    expenseCount: expenses.length,
  };
}

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const isNegative = safe < 0;
  const abs = Math.abs(safe);
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: abs % 1 === 0 ? 0 : 2,
    minimumFractionDigits: 0,
  }).format(abs);
  return `${isNegative ? '-' : ''}₹${formatted}`;
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '-';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateRange(startDate: string, endDate: string): string {
  if (!startDate && !endDate) return '-';
  if (!endDate || startDate === endDate) {
    return formatShortDate(startDate || endDate);
  }
  return `${formatShortDate(startDate)} – ${formatShortDate(endDate)}`;
}

export function formatTime12h(time24: string): string {
  if (!time24) return '';
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatHoursLabel(hours: number): string {
  const safe = roundHours(Math.max(0, hours));
  return `${safe} ${safe === 1 ? 'hr' : 'hrs'}`;
}

export function normalizeWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}

export function buildWhatsAppBillText(customer: CustomerEntry): string {
  const days = calculateDaysInclusive(customer.startDate, customer.endDate);
  const { totalBill, pendingBalance } = calculateBill(
    customer.hours,
    customer.ratePerHour,
    customer.amountPaid,
  );

  const lines = [
    '*JCB HISAB & WORK BILL*',
    '------------------------',
    `Customer: ${customer.name}`,
    customer.phone ? `Mobile: ${customer.phone}` : null,
    customer.location ? `Site: ${customer.location}` : null,
    `Dates: ${formatDateRange(customer.startDate, customer.endDate)} (${days} ${days === 1 ? 'day' : 'days'})`,
    customer.hoursMode === 'time' && customer.startTime && customer.endTime
      ? `Timing: ${formatTime12h(customer.startTime)} to ${formatTime12h(customer.endTime)}`
      : null,
    `Total Hours: ${formatHoursLabel(customer.hours)}`,
    `Rate/Hour: ${formatINR(customer.ratePerHour)}`,
    customer.workNotes ? `Work: ${customer.workNotes}` : null,
    '------------------------',
    `Total Bill: ${formatINR(totalBill)}`,
    `Paid / Advance: ${formatINR(customer.amountPaid)}`,
    pendingBalance > 0
      ? `*Pending Balance: ${formatINR(pendingBalance)}*`
      : '*Status: Fully Paid*',
    '------------------------',
    'Thank you for your business!',
  ].filter(Boolean);

  return lines.join('\n');
}

export function buildWhatsAppUrl(customer: CustomerEntry): string {
  const text = encodeURIComponent(buildWhatsAppBillText(customer));
  const cleanPhone = normalizeWhatsAppPhone(customer.phone);
  if (cleanPhone) {
    return `https://wa.me/${cleanPhone}?text=${text}`;
  }
  return `https://wa.me/?text=${text}`;
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
