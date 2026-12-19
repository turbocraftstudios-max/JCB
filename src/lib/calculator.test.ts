import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppBillText,
  buildWhatsAppUrl,
  calculateBill,
  calculateDashboardTotals,
  calculateDaysInclusive,
  calculateHoursFromTimes,
  formatINR,
  normalizeWhatsAppPhone,
} from './calculator';
import type { CustomerEntry, ExpenseEntry } from '../types';

test('calculateDaysInclusive returns inclusive day counts safely', () => {
  assert.equal(calculateDaysInclusive('2026-12-18', '2026-12-18'), 1);
  assert.equal(calculateDaysInclusive('2026-12-16', '2026-12-18'), 3);
  assert.equal(calculateDaysInclusive('2026-12-18', '2026-12-16'), 1);
  assert.equal(calculateDaysInclusive('', ''), 1);
});

test('calculateHoursFromTimes computes same-day, overnight, and multi-day hours', () => {
  assert.equal(calculateHoursFromTimes('09:00', '16:00', 1), 7);
  assert.equal(calculateHoursFromTimes('08:30', '14:00', 1), 5.5);
  assert.equal(calculateHoursFromTimes('22:00', '02:00', 1), 4);
  assert.equal(calculateHoursFromTimes('08:00', '14:00', 2), 12);
});

test('calculateBill computes total, pending balance, and settled state', () => {
  assert.deepEqual(calculateBill(12, 1200, 10000), {
    totalBill: 14400,
    pendingBalance: 4400,
    overpaidAmount: 0,
    isSettled: false,
  });

  assert.deepEqual(calculateBill(7, 1150, 8050), {
    totalBill: 8050,
    pendingBalance: 0,
    overpaidAmount: 0,
    isSettled: true,
  });

  assert.deepEqual(calculateBill(5, 1000, 6000), {
    totalBill: 5000,
    pendingBalance: 0,
    overpaidAmount: 1000,
    isSettled: true,
  });
});

test('calculateDashboardTotals aggregates earned, received, pending, expenses, and net profit', () => {
  const customers: CustomerEntry[] = [
    {
      id: 'c1',
      name: 'Rajesh',
      phone: '9829012345',
      location: 'Site A',
      startDate: '2026-12-16',
      endDate: '2026-12-17',
      hoursMode: 'direct',
      startTime: '08:00',
      endTime: '14:00',
      hours: 12,
      ratePerHour: 1200,
      amountPaid: 10000,
      workNotes: '',
      createdAt: '',
      updatedAt: '',
    },
    {
      id: 'c2',
      name: 'Mahendra',
      phone: '9784561290',
      location: 'Site B',
      startDate: '2026-12-18',
      endDate: '2026-12-18',
      hoursMode: 'time',
      startTime: '09:00',
      endTime: '16:00',
      hours: 7,
      ratePerHour: 1000,
      amountPaid: 7000,
      workNotes: '',
      createdAt: '',
      updatedAt: '',
    },
  ];

  const expenses: ExpenseEntry[] = [
    {
      id: 'e1',
      startDate: '2026-12-18',
      startTime: '07:30',
      endDate: '2026-12-18',
      endTime: '07:50',
      category: 'Diesel',
      description: 'Fuel refill',
      cost: 4200,
      createdAt: '',
      updatedAt: '',
    },
    {
      id: 'e2',
      startDate: '2026-12-17',
      startTime: '16:00',
      endDate: '2026-12-17',
      endTime: '17:00',
      category: 'Service',
      description: 'Grease & oil',
      cost: 800,
      createdAt: '',
      updatedAt: '',
    },
  ];

  const totals = calculateDashboardTotals(customers, expenses);
  assert.equal(totals.totalEarned, 21400);
  assert.equal(totals.totalReceived, 17000);
  assert.equal(totals.pendingBalance, 4400);
  assert.equal(totals.totalExpenses, 5000);
  assert.equal(totals.netProfit, 16400);
  assert.equal(totals.totalHours, 19);
  assert.equal(totals.customerCount, 2);
  assert.equal(totals.pendingCustomerCount, 1);
  assert.equal(totals.expenseCount, 2);
});

test('WhatsApp receipt formatting and phone normalization', () => {
  assert.equal(normalizeWhatsAppPhone('98290 12345'), '919829012345');
  assert.equal(normalizeWhatsAppPhone('+91-98290-12345'), '919829012345');

  const customer: CustomerEntry = {
    id: 'c1',
    name: 'Rajesh Sharma',
    phone: '9829012345',
    location: 'Sector 14 Plot',
    startDate: '2026-12-16',
    endDate: '2026-12-17',
    hoursMode: 'direct',
    startTime: '08:00',
    endTime: '15:00',
    hours: 10,
    ratePerHour: 1200,
    amountPaid: 8000,
    workNotes: 'Digging',
    createdAt: '',
    updatedAt: '',
  };

  const text = buildWhatsAppBillText(customer);
  assert.match(text, /Rajesh Sharma/);
  assert.match(text, /10 hrs/);
  assert.match(text, /₹1,200/);
  assert.match(text, /₹12,000/);
  assert.match(text, /₹8,000/);
  assert.match(text, /₹4,000/);

  const url = buildWhatsAppUrl(customer);
  assert.match(url, /^https:\/\/wa\.me\/919829012345\?text=/);
});

test('formatINR formats Indian rupee grouping cleanly', () => {
  assert.equal(formatINR(125000), '₹1,25,000');
  assert.equal(formatINR(-4500), '-₹4,500');
  assert.equal(formatINR(0), '₹0');
});
