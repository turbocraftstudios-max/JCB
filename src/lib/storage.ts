import type { CustomerEntry, ExpenseEntry } from '../types';

const CUSTOMERS_KEY = 'jcb_hisab_customers_v1';
const EXPENSES_KEY = 'jcb_hisab_expenses_v1';

export const SEED_CUSTOMERS: CustomerEntry[] = [
  {
    id: 'cust-seed-1',
    name: 'Rajesh Sharma',
    phone: '9829012345',
    location: 'Sector 14 Plot Levelling',
    startDate: '2026-12-16',
    endDate: '2026-12-17',
    hoursMode: 'direct',
    startTime: '08:00',
    endTime: '15:00',
    hours: 12,
    ratePerHour: 1200,
    amountPaid: 10000,
    workNotes: 'Foundation digging and soil levelling',
    createdAt: '2026-12-16T08:00:00.000Z',
    updatedAt: '2026-12-17T18:00:00.000Z',
  },
  {
    id: 'cust-seed-2',
    name: 'Mahendra Patel',
    phone: '9784561290',
    location: 'Highway Bypass Farm Road',
    startDate: '2026-12-18',
    endDate: '2026-12-18',
    hoursMode: 'time',
    startTime: '09:00',
    endTime: '16:00',
    hours: 7,
    ratePerHour: 1150,
    amountPaid: 8050,
    workNotes: 'Approach road cutting and trench cleaning',
    createdAt: '2026-12-18T09:00:00.000Z',
    updatedAt: '2026-12-18T16:10:00.000Z',
  },
  {
    id: 'cust-seed-3',
    name: 'Vikram Singh Contractors',
    phone: '9414098765',
    location: 'Kisan Mandi Drain Line',
    startDate: '2026-12-14',
    endDate: '2026-12-15',
    hoursMode: 'direct',
    startTime: '08:30',
    endTime: '14:30',
    hours: 9.5,
    ratePerHour: 1300,
    amountPaid: 5000,
    workNotes: 'Pipeline trench excavation',
    createdAt: '2026-12-14T08:30:00.000Z',
    updatedAt: '2026-12-15T15:00:00.000Z',
  },
];

export const SEED_EXPENSES: ExpenseEntry[] = [
  {
    id: 'exp-seed-1',
    startDate: '2026-12-18',
    startTime: '07:30',
    endDate: '2026-12-18',
    endTime: '07:50',
    category: 'Diesel',
    description: '45 Litres diesel refill at Indian Oil Pump',
    cost: 4230,
    createdAt: '2026-12-18T07:55:00.000Z',
    updatedAt: '2026-12-18T07:55:00.000Z',
  },
  {
    id: 'exp-seed-2',
    startDate: '2026-12-15',
    startTime: '16:00',
    endDate: '2026-12-15',
    endTime: '18:30',
    category: 'Repair/Parts',
    description: 'Front bucket hydraulic hose replacement & clamps',
    cost: 2850,
    createdAt: '2026-12-15T18:40:00.000Z',
    updatedAt: '2026-12-15T18:40:00.000Z',
  },
  {
    id: 'exp-seed-3',
    startDate: '2026-12-16',
    startTime: '19:00',
    endDate: '2026-12-17',
    endTime: '19:00',
    category: 'Operator',
    description: 'Operator daily bhatta & site allowance (2 days)',
    cost: 1200,
    createdAt: '2026-12-17T19:05:00.000Z',
    updatedAt: '2026-12-17T19:05:00.000Z',
  },
];

export function loadCustomers(): CustomerEntry[] {
  try {
    const raw = window.localStorage.getItem(CUSTOMERS_KEY);
    if (!raw) return SEED_CUSTOMERS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return SEED_CUSTOMERS;
    return parsed as CustomerEntry[];
  } catch {
    return SEED_CUSTOMERS;
  }
}

export function saveCustomers(customers: CustomerEntry[]): void {
  try {
    window.localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(customers));
  } catch {
    // Ignore storage errors
  }
}

export function loadExpenses(): ExpenseEntry[] {
  try {
    const raw = window.localStorage.getItem(EXPENSES_KEY);
    if (!raw) return SEED_EXPENSES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return SEED_EXPENSES;
    return parsed as ExpenseEntry[];
  } catch {
    return SEED_EXPENSES;
  }
}

export function saveExpenses(expenses: ExpenseEntry[]): void {
  try {
    window.localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
  } catch {
    // Ignore storage errors
  }
}
