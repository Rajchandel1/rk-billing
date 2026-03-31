import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import BillCard from '../components/BillCard';
import QuotationCard from '../components/QuotationCard';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import { formatCurrency } from '../utils/formatters';
import {
  Receipt,
  IndianRupee,
  Clock,
  FileText,
  Search,
  ArrowUpDown,
} from 'lucide-react';
import { startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [deleteBillId, setDeleteBillId] = useState<string | null>(null);
  const [deleteQuotationId, setDeleteQuotationId] = useState<string | null>(null);

  const profile = useAppStore((s) => s.profile);
  const bills = useAppStore((s) => s.bills);
  const quotations = useAppStore((s) => s.quotations);
  const deleteBill = useAppStore((s) => s.deleteBill);
  const deleteQuotation = useAppStore((s) => s.deleteQuotation);
  const toggleBillStatus = useAppStore((s) => s.toggleBillStatus);

  // Compute stats for current month
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const thisMonthBills = bills.filter((bill) => {
    try {
      const billDate = parseISO(bill.date);
      return isWithinInterval(billDate, { start: monthStart, end: monthEnd });
    } catch {
      return false;
    }
  });

  const totalBillsThisMonth = thisMonthBills.length;

  const revenueThisMonth = thisMonthBills.reduce(
    (sum, bill) => sum + bill.subtotal,
    0
  );

  const unpaidBills = bills.filter((bill) => bill.status === 'unpaid');
  const pendingPaymentsCount = unpaidBills.length;
  const pendingPaymentsTotal = unpaidBills.reduce(
    (sum, bill) => sum + bill.subtotal,
    0
  );

  const totalQuotations = quotations.length;

  // Filter & sort bills
  const filteredBills = bills
    .filter((bill) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        bill.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        bill.billNumber.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesTab =
        filterTab === 'all' ||
        (filterTab === 'paid' && bill.status === 'paid') ||
        (filterTab === 'unpaid' && bill.status === 'unpaid');

      return matchesSearch && matchesTab;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Recent quotations (last 5, sorted by date descending)
  const recentQuotations = [...quotations]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <div className="px-4 pt-6 pb-24 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        {profile.name && (
          <p className="text-sm text-slate-500 mt-0.5">Welcome, {profile.name}</p>
        )}
      </div>

      {/* Summary Stats */}
      <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0 md:grid md:grid-cols-4 md:overflow-visible">
        <div className="min-w-[200px]">
          <StatCard
            title="Bills This Month"
            value={totalBillsThisMonth}
            icon={Receipt}
            color="amber"
          />
        </div>
        <div className="min-w-[200px]">
          <StatCard
            title="Revenue This Month"
            value={formatCurrency(revenueThisMonth)}
            icon={IndianRupee}
            color="emerald"
          />
        </div>
        <div className="min-w-[200px]">
          <StatCard
            title="Pending Payments"
            value={`${pendingPaymentsCount} · ${formatCurrency(pendingPaymentsTotal)}`}
            icon={Clock}
            color="rose"
          />
        </div>
        <div className="min-w-[200px]">
          <StatCard
            title="Total Quotations"
            value={totalQuotations}
            icon={FileText}
            color="blue"
          />
        </div>
      </div>

      {/* Recent Bills Section */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            Recent Bills
            <span className="text-sm font-normal text-slate-400 ml-2">
              ({bills.length})
            </span>
          </h2>
        </div>

        {/* Search Bar */}
        <div className="relative mb-3">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name or bill number..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-stone-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1 bg-stone-100 rounded-xl p-1 mb-4">
          {(['all', 'paid', 'unpaid'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilterTab(tab)}
              className={`flex-1 py-2 px-3 text-sm rounded-lg transition-all duration-200 capitalize ${
                filterTab === tab
                  ? 'bg-white shadow-sm text-slate-900 font-semibold'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Bills List */}
        {filteredBills.length > 0 ? (
          <div className="grid gap-3 md:grid-cols-2">
            {filteredBills.map((bill) => (
              <BillCard
                key={bill.id}
                bill={bill}
                onToggleStatus={toggleBillStatus}
                onDelete={setDeleteBillId}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No bills yet"
            description={
              bills.length === 0
                ? 'Create your first bill!'
                : 'No bills match your search or filter.'
            }
            actionLabel={bills.length === 0 ? 'Create Bill' : undefined}
            actionTo={bills.length === 0 ? '/bill/new' : undefined}
            icon="bill"
          />
        )}
      </div>

      {/* Recent Quotations Section */}
      <div className="mt-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            Recent Quotations
            <span className="text-sm font-normal text-slate-400 ml-2">
              ({quotations.length})
            </span>
          </h2>
        </div>

        {recentQuotations.length > 0 ? (
          <div className="grid gap-3 md:grid-cols-2">
            {recentQuotations.map((quotation) => (
              <QuotationCard
                key={quotation.id}
                quotation={quotation}
                onDelete={setDeleteQuotationId}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No quotations yet"
            description="Create your first quotation to get started."
            actionLabel="Create Quotation"
            actionTo="/quotation/new"
            icon="quotation"
          />
        )}
      </div>

      {/* Delete Bill Confirmation */}
      <ConfirmModal
        isOpen={deleteBillId !== null}
        title="Delete Bill"
        message="Are you sure you want to delete this bill? This action cannot be undone."
        confirmLabel="Delete"
        onConfirm={() => {
          if (deleteBillId) {
            deleteBill(deleteBillId);
            setDeleteBillId(null);
          }
        }}
        onCancel={() => setDeleteBillId(null)}
        danger
      />

      {/* Delete Quotation Confirmation */}
      <ConfirmModal
        isOpen={deleteQuotationId !== null}
        title="Delete Quotation"
        message="Are you sure you want to delete this quotation? This action cannot be undone."
        confirmLabel="Delete"
        onConfirm={() => {
          if (deleteQuotationId) {
            deleteQuotation(deleteQuotationId);
            setDeleteQuotationId(null);
          }
        }}
        onCancel={() => setDeleteQuotationId(null)}
        danger
      />
    </div>
  );
}
