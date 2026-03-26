import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  ArrowUpRight, IndianRupee, Users, AlertTriangle, ArrowRight, TrendingUp, Loader2, Banknote,
} from 'lucide-react';
import { Badge } from '../../components/ui';
import apiClient from '../../api/client';
import API from '../../api/endpoints';

const CHART = { collected: '#4f46e5', grid: '#e2e8f0', text: '#94a3b8' };
function fmt(v: number) { return `₹${(v || 0).toLocaleString('en-IN')}`; }

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg shadow-md px-3 py-2">
      <p className="text-xs font-medium text-heading mb-1">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} className="text-xs" style={{ color: p.color }}>{p.name}: {fmt(p.value)}</p>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const [summary, setSummary] = useState<any>(null);
  const [recentLoans, setRecentLoans] = useState<any[]>([]);
  const [overdueLoans, setOverdueLoans] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAll() {
      try {
        const [sumRes, recentRes, overdueRes, chartRes] = await Promise.all([
          apiClient.get(API.DASHBOARD.SUMMARY),
          apiClient.get(API.DASHBOARD.RECENT_LOANS),
          apiClient.get(API.DASHBOARD.OVERDUE_LOANS),
          apiClient.get(API.DASHBOARD.COLLECTION_CHART + '?period=week'),
        ]);
        setSummary(sumRes.data);
        setRecentLoans(recentRes.data || []);
        setOverdueLoans(overdueRes.data || []);
        setChartData(chartRes.data || []);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchAll();
  }, []);

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <Loader2 className="w-10 h-10 animate-spin text-primary-600 mb-4" />
      <p className="text-muted font-medium">Loading dashboard...</p>
    </div>
  );

  const stats = [
    { label: 'Total Loans Given', value: fmt(summary?.totalLoanGiven), icon: IndianRupee, iconBg: 'bg-primary-500/10', iconColor: 'text-primary-600' },
    { label: 'Total Collected', value: fmt(summary?.totalCollected), icon: TrendingUp, iconBg: 'bg-success-500/10', iconColor: 'text-success-600' },
    { label: 'Net Profit', value: fmt(summary?.netProfit), icon: IndianRupee, iconBg: 'bg-accent-500/10', iconColor: 'text-accent-600' },
    { label: 'Active Loans', value: summary?.activeLoans || 0, icon: Users, iconBg: 'bg-blue-500/10', iconColor: 'text-blue-600' },
    { label: 'Overdue Loans', value: summary?.overdueLoans || 0, icon: AlertTriangle, iconBg: 'bg-danger-500/10', iconColor: 'text-danger-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-heading">Dashboard</h1>
          <p className="text-sm text-subtle mt-1">Overview of loans, collections, and profit.</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-subtle whitespace-nowrap">{s.label}</span>
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${s.iconBg}`}>
                <s.icon className={`w-5 h-5 ${s.iconColor}`} />
              </div>
            </div>
            <p className="text-2xl font-bold text-heading truncate">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-xs text-muted mb-1">Today's Collection</p>
          <p className="text-lg font-bold text-success-600">{fmt(summary?.todayCollection)}</p>
          <p className="text-[10px] text-muted">{summary?.todayPaymentsCount || 0} payments</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-xs text-muted mb-1">Outstanding</p>
          <p className="text-lg font-bold text-heading">{fmt(summary?.totalOutstanding)}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-xs text-muted mb-1">Total Borrowers</p>
          <p className="text-lg font-bold text-heading">{summary?.totalBorrowers || 0}</p>
          <p className="text-[10px] text-muted">{summary?.activeBorrowers || 0} active</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-xs text-muted mb-1">This Month Expenses</p>
          <p className="text-lg font-bold text-danger-600">{fmt(summary?.monthExpenses)}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-heading">Collection Trend (This Week)</h2>
        </div>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: CHART.text }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: CHART.text }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v / 1000}k`} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="collected" name="Collected" fill={CHART.collected} radius={[4, 4, 0, 0]} barSize={30} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-60 flex items-center justify-center text-sm text-muted">No collection data this week</div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Loans */}
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-heading">Recent Loans</h2>
            <Link to="/loans" className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1 cursor-pointer">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {recentLoans.length === 0 ? (
              <p className="text-sm text-muted text-center py-4">No loans yet</p>
            ) : recentLoans.map((loan: any) => (
              <Link key={loan._id} to={`/loans/${loan._id}`} className="flex items-center justify-between p-3 border border-border rounded-lg bg-surface/50 hover:bg-surface transition-colors cursor-pointer">
                <div>
                  <p className="text-sm font-medium text-heading">{loan.borrower?.fullName || 'Unknown'}</p>
                  <p className="text-xs text-subtle mt-0.5">{fmt(loan.loanAmount)} · {loan.loanType?.replace('_', ' ')}</p>
                </div>
                <Badge variant={loan.status === 'Active' ? 'success' : loan.status === 'Overdue' ? 'danger' : 'default'}>{loan.status}</Badge>
              </Link>
            ))}
          </div>
        </div>

        {/* Overdue Loans */}
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-heading">Overdue Loans</h2>
            <Link to="/recovery" className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1 cursor-pointer">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {overdueLoans.length === 0 ? (
              <p className="text-sm text-muted text-center py-4">No overdue loans</p>
            ) : overdueLoans.map((loan: any) => (
              <Link key={loan._id} to={`/loans/${loan._id}`} className="flex items-center justify-between p-3 border border-danger-500/20 rounded-lg bg-danger-500/5 hover:bg-danger-500/10 transition-colors cursor-pointer">
                <div>
                  <p className="text-sm font-medium text-heading">{loan.borrower?.fullName || 'Unknown'}</p>
                  <p className="text-xs text-subtle mt-0.5">{fmt(loan.balance)}</p>
                </div>
                <span className="text-xs font-semibold text-danger-600 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> {loan.daysOverdue}d late
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
