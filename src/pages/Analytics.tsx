import { useState, useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';
import { formatCurrency, getMonthName } from '../utils/formatters';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import {
  Calendar,
  TrendingUp,
  Receipt,
  FileText,
  Users,
  IndianRupee,
  CheckCircle2,
} from 'lucide-react';
import {
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  isWithinInterval,
  parseISO,
  format,
  subMonths,
} from 'date-fns';

type Period = 'month' | 'year' | 'all';

export default function Analytics() {
  const [period, setPeriod] = useState<Period>('month');

  const bills = useAppStore((s) => s.bills);
  const quotations = useAppStore((s) => s.quotations);

  // ─── Date ranges ───────────────────────────────────────────
  const now = new Date();
  const ranges = useMemo(() => {
    return {
      month: { start: startOfMonth(now), end: endOfMonth(now) },
      year: { start: startOfYear(now), end: endOfYear(now) },
      all: { start: new Date(2000, 0, 1), end: new Date(2100, 0, 1) },
    };
  }, []);

  const currentRange = ranges[period];

  // ─── Filter helpers ────────────────────────────────────────
  const isInRange = (dateStr: string) => {
    try {
      return isWithinInterval(parseISO(dateStr), currentRange);
    } catch {
      return false;
    }
  };

  const filteredBills = useMemo(
    () => bills.filter((b) => isInRange(b.date)),
    [bills, currentRange]
  );

  const filteredQuotations = useMemo(
    () => quotations.filter((q) => isInRange(q.date)),
    [quotations, currentRange]
  );

  // ─── Revenue chart data ────────────────────────────────────
  const revenueData = useMemo(() => {
    if (period === 'month') {
      // Daily revenue for current month
      const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      const dailyData: { label: string; revenue: number }[] = [];

      for (let d = 1; d <= daysInMonth; d++) {
        const dayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const dayRevenue = filteredBills
          .filter((b) => b.date === dayStr)
          .reduce((sum, b) => sum + b.subtotal, 0);
        dailyData.push({ label: String(d), revenue: dayRevenue });
      }
      return dailyData;
    } else {
      // Monthly revenue (Jan-Dec for year, or last 12 months for all)
      const monthsToShow = period === 'year' ? 12 : 12;
      const monthlyData: { label: string; revenue: number }[] = [];

      for (let i = 0; i < monthsToShow; i++) {
        const targetDate =
          period === 'year'
            ? new Date(now.getFullYear(), i, 1)
            : subMonths(now, monthsToShow - 1 - i);
        const monthStart = startOfMonth(targetDate);
        const monthEnd = endOfMonth(targetDate);

        const monthRevenue = bills
          .filter((b) => {
            try {
              return isWithinInterval(parseISO(b.date), { start: monthStart, end: monthEnd });
            } catch {
              return false;
            }
          })
          .reduce((sum, b) => sum + b.subtotal, 0);

        monthlyData.push({
          label: getMonthName(targetDate.getMonth()),
          revenue: monthRevenue,
        });
      }
      return monthlyData;
    }
  }, [period, filteredBills, bills, now]);

  // ─── Paid vs Unpaid ────────────────────────────────────────
  const paidVsUnpaid = useMemo(() => {
    const paid = filteredBills
      .filter((b) => b.status === 'paid')
      .reduce((sum, b) => sum + b.subtotal, 0);
    const unpaid = filteredBills
      .filter((b) => b.status === 'unpaid')
      .reduce((sum, b) => sum + b.subtotal, 0);
    return [
      { name: 'Paid', value: paid, color: '#10B981' },
      { name: 'Unpaid', value: unpaid, color: '#F43F5E' },
    ].filter((d) => d.value > 0);
  }, [filteredBills]);

  // ─── Bills vs Quotations count ─────────────────────────────
  const billsVsQuotes = useMemo(() => {
    const data = [
      { name: 'Bills', value: filteredBills.length, color: '#F59E0B' },
      { name: 'Quotations', value: filteredQuotations.length, color: '#3B82F6' },
    ];
    return data.filter((d) => d.value > 0);
  }, [filteredBills, filteredQuotations]);

  // ─── Top Customers ─────────────────────────────────────────
  const topCustomers = useMemo(() => {
    const customerMap = new Map<string, number>();
    filteredBills.forEach((b) => {
      const name = b.customer.name.trim() || 'Unknown';
      customerMap.set(name, (customerMap.get(name) || 0) + b.subtotal);
    });
    return Array.from(customerMap.entries())
      .map(([name, total]) => ({ name, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  }, [filteredBills]);

  // ─── Summary stats ─────────────────────────────────────────
  const summaryStats = useMemo(() => {
    const totalBills = filteredBills.length;
    const totalQuotes = filteredQuotations.length;
    const averageBill =
      totalBills > 0
        ? filteredBills.reduce((sum, b) => sum + b.subtotal, 0) / totalBills
        : 0;
    const totalAmount = filteredBills.reduce((sum, b) => sum + b.subtotal, 0);
    const paidAmount = filteredBills
      .filter((b) => b.status === 'paid')
      .reduce((sum, b) => sum + b.subtotal, 0);
    const collectionRate = totalAmount > 0 ? (paidAmount / totalAmount) * 100 : 0;

    return { averageBill, totalBills, totalQuotes, collectionRate };
  }, [filteredBills, filteredQuotations]);

  // ─── Reusable tooltip ──────────────────────────────────────
  const currencyTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-stone-200 rounded-lg px-3 py-2 shadow-lg text-sm">
          <p className="text-slate-500">{label}</p>
          <p className="font-semibold text-slate-900">
            {formatCurrency(payload[0].value)}
          </p>
        </div>
      );
    }
    return null;
  };

  const pieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-stone-200 rounded-lg px-3 py-2 shadow-lg text-sm">
          <p className="font-semibold text-slate-900">{payload[0].name}</p>
          <p className="text-slate-600">
            {payload[0].value > 0 ? formatCurrency(payload[0].value) : payload[0].value}
          </p>
        </div>
      );
    }
    return null;
  };

  // ─── Render pie label ──────────────────────────────────────
  const renderPieLabel = ({ name, percent }: any) => {
    return `${name} (${(percent * 100).toFixed(0)}%)`;
  };

  const hasData = filteredBills.length > 0 || filteredQuotations.length > 0;

  return (
    <div className="px-4 pt-6 pb-24 max-w-3xl mx-auto">
      {/* ── Header ─────────────────────────────────────────── */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
          <p className="text-sm text-slate-500 mt-0.5">Insights & reports</p>
        </div>
        <Calendar className="text-slate-400" size={22} />
      </div>

      {/* ── Period Selector ────────────────────────────────── */}
      <div className="flex gap-1 bg-stone-100 rounded-xl p-1 mb-6">
        {([
          { key: 'month' as Period, label: 'This Month' },
          { key: 'year' as Period, label: 'This Year' },
          { key: 'all' as Period, label: 'All Time' },
        ]).map((p) => (
          <button
            key={p.key}
            onClick={() => setPeriod(p.key)}
            className={`flex-1 py-2 px-3 text-sm rounded-lg transition-all duration-200 ${
              period === p.key
                ? 'bg-white shadow-sm text-slate-900 font-semibold'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {!hasData ? (
        /* ── Empty State ───────────────────────────────────── */
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <TrendingUp className="text-slate-300 mb-3" size={48} />
          <p className="text-slate-500 font-medium">No data for this period</p>
          <p className="text-slate-400 text-sm mt-1">
            Create some bills or quotations to see your analytics.
          </p>
        </div>
      ) : (
        <>
          {/* ── Revenue Chart ───────────────────────────────── */}
          <div className="bg-white rounded-2xl border border-stone-200 p-4 mb-4">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="text-amber-500" size={18} />
              <h2 className="text-base font-semibold text-slate-900">Revenue</h2>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={revenueData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#78716C' }}
                  axisLine={{ stroke: '#E7E5E4' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#78716C' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) =>
                    v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)
                  }
                />
                <Tooltip content={currencyTooltip} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  fill="url(#revenueGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* ── Pie Charts Row ─────────────────────────────── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {/* Bills vs Quotations */}
            <div className="bg-white rounded-2xl border border-stone-200 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Receipt className="text-amber-500" size={18} />
                <h2 className="text-base font-semibold text-slate-900">Bills vs Quotations</h2>
              </div>
              {billsVsQuotes.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={billsVsQuotes}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                      label={renderPieLabel}
                      labelLine={false}
                    >
                      {billsVsQuotes.map((entry, index) => (
                        <Cell key={`bq-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={pieTooltip} />
                    <Legend
                      iconType="circle"
                      iconSize={10}
                      wrapperStyle={{ fontSize: '12px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[200px] text-slate-400 text-sm">
                  No data
                </div>
              )}
            </div>

            {/* Paid vs Unpaid */}
            <div className="bg-white rounded-2xl border border-stone-200 p-4">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 className="text-emerald-500" size={18} />
                <h2 className="text-base font-semibold text-slate-900">Paid vs Unpaid</h2>
              </div>
              {paidVsUnpaid.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={paidVsUnpaid}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                      label={({ name, percent }: any) =>
                        `${name} (${(percent * 100).toFixed(0)}%)`
                      }
                      labelLine={false}
                    >
                      {paidVsUnpaid.map((entry, index) => (
                        <Cell key={`pu-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={pieTooltip} />
                    <Legend
                      iconType="circle"
                      iconSize={10}
                      wrapperStyle={{ fontSize: '12px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[200px] text-slate-400 text-sm">
                  No data
                </div>
              )}
            </div>
          </div>

          {/* ── Summary Stats Grid ──────────────────────────── */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-col">
              <div className="flex items-center gap-1.5 mb-2">
                <IndianRupee className="text-amber-500" size={16} />
                <span className="text-xs text-slate-500 font-medium">Avg Bill Value</span>
              </div>
              <span className="text-lg font-bold text-slate-900">
                {formatCurrency(summaryStats.averageBill)}
              </span>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-col">
              <div className="flex items-center gap-1.5 mb-2">
                <Receipt className="text-amber-500" size={16} />
                <span className="text-xs text-slate-500 font-medium">Total Bills</span>
              </div>
              <span className="text-lg font-bold text-slate-900">
                {summaryStats.totalBills}
              </span>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-col">
              <div className="flex items-center gap-1.5 mb-2">
                <FileText className="text-blue-500" size={16} />
                <span className="text-xs text-slate-500 font-medium">Total Quotations</span>
              </div>
              <span className="text-lg font-bold text-slate-900">
                {summaryStats.totalQuotes}
              </span>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-col">
              <div className="flex items-center gap-1.5 mb-2">
                <CheckCircle2 className="text-emerald-500" size={16} />
                <span className="text-xs text-slate-500 font-medium">Collection Rate</span>
              </div>
              <span className="text-lg font-bold text-slate-900">
                {summaryStats.collectionRate.toFixed(1)}%
              </span>
            </div>
          </div>

          {/* ── Top Customers ───────────────────────────────── */}
          <div className="bg-white rounded-2xl border border-stone-200 p-4 mb-4">
            <div className="flex items-center gap-2 mb-4">
              <Users className="text-amber-500" size={18} />
              <h2 className="text-base font-semibold text-slate-900">Top Customers</h2>
            </div>
            {topCustomers.length > 0 ? (
              <div className="space-y-2">
                {topCustomers.map((customer, index) => (
                  <div
                    key={customer.name}
                    className={`flex items-center justify-between rounded-xl px-3 py-2.5 ${
                      index === 0
                        ? 'bg-amber-50 border border-amber-200'
                        : 'bg-stone-50 border border-stone-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${
                          index === 0
                            ? 'bg-amber-500 text-white'
                            : 'bg-stone-200 text-slate-600'
                        }`}
                      >
                        {index + 1}
                      </span>
                      <span
                        className={`text-sm font-medium ${
                          index === 0 ? 'text-amber-900' : 'text-slate-700'
                        }`}
                      >
                        {customer.name}
                      </span>
                    </div>
                    <span
                      className={`text-sm font-semibold ${
                        index === 0 ? 'text-amber-700' : 'text-slate-900'
                      }`}
                    >
                      {formatCurrency(customer.total)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center py-8 text-slate-400 text-sm">
                No customer data
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
