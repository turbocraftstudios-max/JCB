import { AlertCircle, CheckCircle2, TrendingUp, Wallet } from 'lucide-react';
import { formatHoursLabel, formatINR } from '../lib/calculator';
import type { DashboardTotals } from '../types';

interface SummaryDashboardProps {
  totals: DashboardTotals;
}

export function SummaryDashboard({ totals }: SummaryDashboardProps) {
  const isLoss = totals.netProfit < 0;

  return (
    <section
      aria-label="Live financial summary"
      className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
    >
      {/* Total Earned */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 transition-transform duration-150 hover:-translate-y-0.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-emerald-700 leading-tight">
              Total Earned
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">
              कुल कमाई
            </p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>
        <p
          data-testid="kpi-total-earned"
          className="font-display text-xl sm:text-2xl lg:text-[26px] font-bold text-slate-900 mt-3 tabular-nums tracking-tight"
        >
          {formatINR(totals.totalEarned)}
        </p>
        <p className="text-xs text-slate-500 mt-1 tabular-nums">
          {totals.customerCount} {totals.customerCount === 1 ? 'bill' : 'bills'} · {formatHoursLabel(totals.totalHours)}
        </p>
      </div>

      {/* Total Received */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 transition-transform duration-150 hover:-translate-y-0.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-blue-700 leading-tight">
              Total Received
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">
              जमा राशि
            </p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
        <p
          data-testid="kpi-total-received"
          className="font-display text-xl sm:text-2xl lg:text-[26px] font-bold text-slate-900 mt-3 tabular-nums tracking-tight"
        >
          {formatINR(totals.totalReceived)}
        </p>
        <p className="text-xs text-slate-500 mt-1 tabular-nums">
          {totals.totalEarned > 0
            ? `${Math.min(100, Math.round((totals.totalReceived / totals.totalEarned) * 100))}% collected`
            : 'No bills yet'}
        </p>
      </div>

      {/* Pending Balance */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 transition-transform duration-150 hover:-translate-y-0.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-orange-700 leading-tight">
              Pending Balance
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">
              बकाया
            </p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-700 flex items-center justify-center shrink-0">
            <AlertCircle className="w-4 h-4" />
          </div>
        </div>
        <p
          data-testid="kpi-pending-balance"
          className="font-display text-xl sm:text-2xl lg:text-[26px] font-bold text-orange-700 mt-3 tabular-nums tracking-tight"
        >
          {formatINR(totals.pendingBalance)}
        </p>
        <p className="text-xs text-slate-500 mt-1 tabular-nums">
          {totals.pendingCustomerCount === 0
            ? 'All bills settled'
            : `${totals.pendingCustomerCount} ${totals.pendingCustomerCount === 1 ? 'customer' : 'customers'} pending`}
        </p>
      </div>

      {/* Net Profit (Yellow/Gold highlight card) */}
      <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 sm:p-5 transition-transform duration-150 hover:-translate-y-0.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900 leading-tight">
              Net Profit
            </p>
            <p className="text-[11px] text-amber-900/75 mt-0.5 leading-tight">
              शुद्ध मुनाफा
            </p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-[#F59E0B] text-[#1E293B] flex items-center justify-center shrink-0">
            <Wallet className="w-4 h-4" />
          </div>
        </div>
        <p
          data-testid="kpi-net-profit"
          className={`font-display text-xl sm:text-2xl lg:text-[26px] font-bold mt-3 tabular-nums tracking-tight ${
            isLoss ? 'text-red-700' : 'text-[#1E293B]'
          }`}
        >
          {formatINR(totals.netProfit)}
        </p>
        <p className="text-xs text-amber-950/75 mt-1 tabular-nums">
          After {formatINR(totals.totalExpenses)} expense
        </p>
      </div>
    </section>
  );
}
