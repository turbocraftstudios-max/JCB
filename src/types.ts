export type HoursMode = 'direct' | 'time';

export type CustomerStatusFilter = 'all' | 'pending' | 'settled';

export interface CustomerEntry {
  id: string;
  name: string;
  phone: string;
  location: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  hoursMode: HoursMode;
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  hours: number;
  ratePerHour: number;
  amountPaid: number;
  workNotes: string;
  createdAt: string;
  updatedAt: string;
}

export type ExpenseCategory = 'Diesel' | 'Repair/Parts' | 'Service' | 'Operator';

export interface ExpenseEntry {
  id: string;
  startDate: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endDate: string; // YYYY-MM-DD
  endTime: string; // HH:MM
  category: ExpenseCategory;
  description: string;
  cost: number;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardTotals {
  totalEarned: number;
  totalReceived: number;
  pendingBalance: number;
  totalExpenses: number;
  netProfit: number;
  totalHours: number;
  customerCount: number;
  pendingCustomerCount: number;
  expenseCount: number;
}
