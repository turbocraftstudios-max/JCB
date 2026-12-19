import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FileSpreadsheet,
  Plus,
  Search,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from 'lucide-react';
import { ConfirmDialog } from './components/ConfirmDialog';
import { CustomerCard } from './components/CustomerCard';
import { CustomerModal } from './components/CustomerModal';
import { ExpenseCard } from './components/ExpenseCard';
import { ExpenseModal } from './components/ExpenseModal';
import { JcbLogo } from './components/JcbLogo';
import { PaymentModal } from './components/PaymentModal';
import { SummaryDashboard } from './components/SummaryDashboard';
import { WhatsAppPreviewModal } from './components/WhatsAppPreviewModal';
import {
  calculateBill,
  calculateDashboardTotals,
  formatINR,
  generateId,
} from './lib/calculator';
import {
  loadSoundPreference,
  playSaveChime,
  playSoftClick,
  saveSoundPreference,
} from './lib/sound';
import {
  loadCustomers,
  loadExpenses,
  saveCustomers,
  saveExpenses,
} from './lib/storage';
import type {
  CustomerEntry,
  CustomerStatusFilter,
  ExpenseCategory,
  ExpenseEntry,
} from './types';

type ActiveTab = 'customers' | 'expenses';
type ExpenseFilter = 'All' | ExpenseCategory;

const EXPENSE_FILTERS: ExpenseFilter[] = [
  'All',
  'Diesel',
  'Repair/Parts',
  'Service',
  'Operator',
];

export default function App() {
  const [customers, setCustomers] = useState<CustomerEntry[]>(() => loadCustomers());
  const [expenses, setExpenses] = useState<ExpenseEntry[]>(() => loadExpenses());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => loadSoundPreference());

  const [activeTab, setActiveTab] = useState<ActiveTab>('customers');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<CustomerStatusFilter>('all');
  const [expenseFilter, setExpenseFilter] = useState<ExpenseFilter>('All');

  // Modals
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerEntry | null>(null);
  const [quickUpdateCustomer, setQuickUpdateCustomer] = useState<CustomerEntry | null>(null);
  const [whatsAppCustomer, setWhatsAppCustomer] = useState<CustomerEntry | null>(null);

  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseEntry | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<
    | { type: 'customer'; item: CustomerEntry }
    | { type: 'expense'; item: ExpenseEntry }
    | null
  >(null);

  // Subtle toast notification
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveCustomers(customers);
  }, [customers]);

  useEffect(() => {
    saveExpenses(expenses);
  }, [expenses]);

  useEffect(() => {
    saveSoundPreference(soundEnabled);
  }, [soundEnabled]);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2400);
  };

  const tapSound = () => playSoftClick(soundEnabled);
  const chimeSound = () => playSaveChime(soundEnabled);

  const totals = useMemo(
    () => calculateDashboardTotals(customers, expenses),
    [customers, expenses],
  );

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customers.filter((c) => {
      const bill = calculateBill(c.hours, c.ratePerHour, c.amountPaid);
      if (statusFilter === 'pending' && bill.pendingBalance <= 0) return false;
      if (statusFilter === 'settled' && bill.pendingBalance > 0) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.workNotes.toLowerCase().includes(q)
      );
    });
  }, [customers, searchQuery, statusFilter]);

  const filteredExpenses = useMemo(() => {
    if (expenseFilter === 'All') return expenses;
    return expenses.filter((e) => e.category === expenseFilter);
  }, [expenses, expenseFilter]);

  const expenseCategorySummary = useMemo(() => {
    const totalsByCat: Record<ExpenseCategory, number> = {
      Diesel: 0,
      'Repair/Parts': 0,
      Service: 0,
      Operator: 0,
    };
    for (const e of expenses) {
      totalsByCat[e.category] += e.cost;
    }
    return totalsByCat;
  }, [expenses]);

  // Customer Handlers
  const handleOpenAddCustomer = () => {
    tapSound();
    setEditingCustomer(null);
    setCustomerModalOpen(true);
  };

  const handleOpenEditCustomer = (customer: CustomerEntry) => {
    tapSound();
    setEditingCustomer(customer);
    setCustomerModalOpen(true);
  };

  const handleSaveCustomer = (
    data: Omit<CustomerEntry, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string,
  ) => {
    const now = new Date().toISOString();
    if (existingId) {
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === existingId ? { ...c, ...data, updatedAt: now } : c,
        ),
      );
      showToast(`Updated bill for ${data.name}`);
    } else {
      const next: CustomerEntry = {
        ...data,
        id: generateId('cust'),
        createdAt: now,
        updatedAt: now,
      };
      setCustomers((prev) => [next, ...prev]);
      showToast(`Added bill for ${data.name}`);
    }
    chimeSound();
    setCustomerModalOpen(false);
    setEditingCustomer(null);
  };

  const handleQuickUpdateSave = (
    customerId: string,
    updatedHours: number,
    updatedPaid: number,
  ) => {
    const now = new Date().toISOString();
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId
          ? { ...c, hours: updatedHours, amountPaid: updatedPaid, updatedAt: now }
          : c,
      ),
    );
    chimeSound();
    showToast('Hours & payment updated');
    setQuickUpdateCustomer(null);
  };

  // Expense Handlers
  const handleOpenAddExpense = () => {
    tapSound();
    setEditingExpense(null);
    setExpenseModalOpen(true);
  };

  const handleOpenEditExpense = (expense: ExpenseEntry) => {
    tapSound();
    setEditingExpense(expense);
    setExpenseModalOpen(true);
  };

  const handleSaveExpense = (
    data: Omit<ExpenseEntry, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string,
  ) => {
    const now = new Date().toISOString();
    if (existingId) {
      setExpenses((prev) =>
        prev.map((e) =>
          e.id === existingId ? { ...e, ...data, updatedAt: now } : e,
        ),
      );
      showToast(`Updated ${data.category} expense`);
    } else {
      const next: ExpenseEntry = {
        ...data,
        id: generateId('exp'),
        createdAt: now,
        updatedAt: now,
      };
      setExpenses((prev) => [next, ...prev]);
      showToast(`Added ${data.category} expense (${formatINR(data.cost)})`);
    }
    chimeSound();
    setExpenseModalOpen(false);
    setEditingExpense(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    tapSound();
    if (deleteTarget.type === 'customer') {
      setCustomers((prev) => prev.filter((c) => c.id !== deleteTarget.item.id));
      showToast(`Deleted ${deleteTarget.item.name}`);
    } else {
      setExpenses((prev) => prev.filter((e) => e.id !== deleteTarget.item.id));
      showToast(`Deleted ${deleteTarget.item.category} expense`);
    }
    setDeleteTarget(null);
  };

  const handleSwitchTab = (tab: ActiveTab) => {
    if (tab !== activeTab) {
      tapSound();
      setActiveTab(tab);
    }
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      playSoftClick(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] flex flex-col">
      {/* Compact Sticky Header (56px height) */}
      <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Brand Logo + Title */}
          <div className="flex items-center gap-2.5 min-w-0">
            <JcbLogo className="w-10 h-8 shrink-0" />
            <h1 className="font-display text-base sm:text-lg font-extrabold tracking-tight text-[#1E293B] truncate whitespace-nowrap">
              JCB Hisab <span className="hidden sm:inline">&amp; Machine Calculator</span>
            </h1>
          </div>

          {/* Right action: Sound Mute/Unmute Toggle */}
          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            aria-pressed={soundEnabled}
            className="min-h-[40px] px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-amber-50 hover:border-amber-300 text-slate-700 hover:text-slate-900 flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-amber-600" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-400" />
            )}
            <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-24 md:pb-12 space-y-5 sm:space-y-6">
        {/* Top Live Auto-Calculation Dashboard (4 Summary Cards) */}
        <SummaryDashboard totals={totals} />

        {/* Desktop & Tablet Primary Tabs + Contextual Add Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="JCB ledger sections"
            className="hidden md:inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'customers'}
              onClick={() => handleSwitchTab('customers')}
              className={`min-h-[42px] px-4 py-2 text-sm font-semibold rounded-lg flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'customers'
                  ? 'bg-white text-[#1E293B] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              Customers &amp; Work
              <span className="text-xs text-slate-500 tabular-nums">({customers.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'expenses'}
              onClick={() => handleSwitchTab('expenses')}
              className={`min-h-[42px] px-4 py-2 text-sm font-semibold rounded-lg flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'expenses'
                  ? 'bg-white text-[#1E293B] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Wrench className="w-4 h-4" />
              Maintenance &amp; Diesel
              <span className="text-xs text-slate-500 tabular-nums">({expenses.length})</span>
            </button>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <h2 className="md:hidden font-display text-base font-bold text-slate-900">
              {activeTab === 'customers' ? 'Customers & Work Bills' : 'Maintenance & Diesel'}
            </h2>
            {activeTab === 'customers' ? (
              <button
                type="button"
                onClick={handleOpenAddCustomer}
                className="min-h-[44px] px-4 sm:px-5 py-2.5 text-sm font-bold text-[#1E293B] bg-[#F59E0B] hover:bg-[#EAB308] border border-amber-600/30 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 active:scale-[0.98]"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                Add Customer
              </button>
            ) : (
              <button
                type="button"
                onClick={handleOpenAddExpense}
                className="min-h-[44px] px-4 sm:px-5 py-2.5 text-sm font-bold text-[#1E293B] bg-[#F59E0B] hover:bg-[#EAB308] border border-amber-600/30 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 active:scale-[0.98]"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                Add Expense
              </button>
            )}
          </div>
        </div>

        {/* TAB 1: Customer & Machine Work Entry */}
        {activeTab === 'customers' && (
          <section aria-label="Customer work bills" className="space-y-4">
            {/* Search Bar & Status Filter */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="relative flex-1">
                <label htmlFor="customer-search" className="sr-only">
                  Search customers
                </label>
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="customer-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by customer name, mobile, or site location..."
                  className="w-full min-h-[44px] pl-10 pr-10 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      tapSound();
                      setSearchQuery('');
                    }}
                    aria-label="Clear search"
                    className="w-9 h-9 rounded-lg text-slate-400 hover:text-slate-700 flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl self-start sm:self-auto">
                {(
                  [
                    { key: 'all', label: 'All' },
                    { key: 'pending', label: 'Pending' },
                    { key: 'settled', label: 'Settled' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      tapSound();
                      setStatusFilter(item.key);
                    }}
                    className={`min-h-[36px] px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      statusFilter === item.key
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Customer List */}
            {filteredCustomers.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredCustomers.map((customer) => (
                  <CustomerCard
                    key={customer.id}
                    customer={customer}
                    onQuickUpdate={(c) => {
                      tapSound();
                      setQuickUpdateCustomer(c);
                    }}
                    onShareWhatsApp={(c) => {
                      tapSound();
                      setWhatsAppCustomer(c);
                    }}
                    onEdit={handleOpenEditCustomer}
                    onDelete={(c) => {
                      tapSound();
                      setDeleteTarget({ type: 'customer', item: c });
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center space-y-3">
                <p className="font-display text-base font-bold text-slate-900">
                  {customers.length === 0
                    ? 'No customer bills yet'
                    : 'No matching customers found'}
                </p>
                <p className="text-sm text-slate-500 max-w-sm mx-auto">
                  {customers.length === 0
                    ? 'Add your first JCB work bill to start tracking hours, payments, pending balance, and profit automatically.'
                    : 'Try clearing your search text or switching the payment status filter.'}
                </p>
                <div className="pt-1 flex items-center justify-center gap-2">
                  {customers.length === 0 ? (
                    <button
                      type="button"
                      onClick={handleOpenAddCustomer}
                      className="min-h-[44px] px-5 py-2.5 text-sm font-bold text-[#1E293B] bg-[#F59E0B] hover:bg-[#EAB308] rounded-xl cursor-pointer"
                    >
                      Add First Customer
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        tapSound();
                        setSearchQuery('');
                        setStatusFilter('all');
                      }}
                      className="min-h-[44px] px-5 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {/* TAB 2: Maintenance & Diesel Expense Tracker */}
        {activeTab === 'expenses' && (
          <section aria-label="Maintenance and diesel expenses" className="space-y-4">
            {/* Category Filter & Summary Row */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="grid grid-cols-5 sm:inline-flex items-center gap-0.5 sm:gap-1 p-1 bg-slate-200/70 rounded-xl w-full sm:w-auto">
                {EXPENSE_FILTERS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      tapSound();
                      setExpenseFilter(cat);
                    }}
                    className={`min-h-[38px] px-1.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap text-center ${
                      expenseFilter === cat
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cat === 'Repair/Parts' ? (
                      <>
                        <span className="sm:hidden">Repair</span>
                        <span className="hidden sm:inline">Repair/Parts</span>
                      </>
                    ) : (
                      cat
                    )}
                  </button>
                ))}
              </div>

              <p className="text-xs text-slate-600 tabular-nums flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>
                  Diesel: <strong className="text-slate-900">{formatINR(expenseCategorySummary.Diesel)}</strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>
                  Repair: <strong className="text-slate-900">{formatINR(expenseCategorySummary['Repair/Parts'])}</strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>
                  Total: <strong className="text-red-700">{formatINR(totals.totalExpenses)}</strong>
                </span>
              </p>
            </div>

            {filteredExpenses.length > 0 ? (
              <div className="space-y-3">
                {filteredExpenses.map((expense) => (
                  <ExpenseCard
                    key={expense.id}
                    expense={expense}
                    onEdit={handleOpenEditExpense}
                    onDelete={(e) => {
                      tapSound();
                      setDeleteTarget({ type: 'expense', item: e });
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center space-y-3">
                <p className="font-display text-base font-bold text-slate-900">
                  {expenses.length === 0
                    ? 'No expenses recorded yet'
                    : `No ${expenseFilter} expenses`}
                </p>
                <p className="text-sm text-slate-500 max-w-sm mx-auto">
                  Log diesel refills, repair parts, service work, or operator allowances to keep your Net Profit accurate.
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={handleOpenAddExpense}
                    className="min-h-[44px] px-5 py-2.5 text-sm font-bold text-[#1E293B] bg-[#F59E0B] hover:bg-[#EAB308] rounded-xl cursor-pointer"
                  >
                    Add Expense
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Subtle Offline Footer (desktop) */}
      <footer className="hidden md:block border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between text-xs text-slate-500">
          <span>JCB Hisab &amp; Machine Calculator</span>
          <span>All data is saved offline in your browser.</span>
        </div>
      </footer>

      {/* Mobile Thumb-Zone Bottom Navigation Bar (60px height, total sticky = 116px <= 15% of 844px) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-[60px] bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-2"
      >
        <button
          type="button"
          onClick={() => handleSwitchTab('customers')}
          aria-current={activeTab === 'customers' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
            activeTab === 'customers'
              ? 'text-[#1E293B] bg-amber-50/70'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <FileSpreadsheet
            className={`w-5 h-5 ${activeTab === 'customers' ? 'text-amber-600' : 'text-slate-400'}`}
          />
          <span>Customers ({customers.length})</span>
        </button>

        <button
          type="button"
          onClick={() => handleSwitchTab('expenses')}
          aria-current={activeTab === 'expenses' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
            activeTab === 'expenses'
              ? 'text-[#1E293B] bg-amber-50/70'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Wrench
            className={`w-5 h-5 ${activeTab === 'expenses' ? 'text-amber-600' : 'text-slate-400'}`}
          />
          <span>Expenses ({expenses.length})</span>
        </button>
      </nav>

      {/* Modals */}
      {customerModalOpen && (
        <CustomerModal
          initialCustomer={editingCustomer}
          onSave={handleSaveCustomer}
          onClose={() => {
            setCustomerModalOpen(false);
            setEditingCustomer(null);
          }}
          onTapSound={tapSound}
        />
      )}

      {quickUpdateCustomer && (
        <PaymentModal
          customer={quickUpdateCustomer}
          onSave={handleQuickUpdateSave}
          onClose={() => setQuickUpdateCustomer(null)}
          onTapSound={tapSound}
        />
      )}

      {whatsAppCustomer && (
        <WhatsAppPreviewModal
          customer={whatsAppCustomer}
          onClose={() => setWhatsAppCustomer(null)}
          onTapSound={tapSound}
        />
      )}

      {expenseModalOpen && (
        <ExpenseModal
          initialExpense={editingExpense}
          onSave={handleSaveExpense}
          onClose={() => {
            setExpenseModalOpen(false);
            setEditingExpense(null);
          }}
          onTapSound={tapSound}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title={
            deleteTarget.type === 'customer'
              ? `Delete ${deleteTarget.item.name}?`
              : `Delete ${deleteTarget.item.category} expense?`
          }
          description={
            deleteTarget.type === 'customer'
              ? 'This will remove the customer work bill and recalculate your live dashboard totals immediately.'
              : `This will remove "${deleteTarget.item.description}" (${formatINR(deleteTarget.item.cost)}) and update your Net Profit immediately.`
          }
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {/* Subtle Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#1E293B] text-white text-xs sm:text-sm font-medium shadow-lg whitespace-nowrap animate-toast-in"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
