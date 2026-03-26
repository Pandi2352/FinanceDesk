import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar, IndianRupee, TrendingUp, TrendingDown, AlertTriangle,
  Printer, Search, Eye, Banknote, ArrowRight, Loader2,
} from 'lucide-react';
import { Badge } from '../../components/ui';
import apiClient from '../../api/client';
import API from '../../api/endpoints';

type ReportTab = 'daily' | 'monthly' | 'pending' | 'borrower';
function fmt(v: number) { return `₹${(v || 0).toLocaleString('en-IN')}`; }

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState<ReportTab>('daily');
  const [loading, setLoading] = useState(false);

  // Daily
  const [dailyDate, setDailyDate] = useState(new Date().toISOString().split('T')[0]);
  const [dailyData, setDailyData] = useState<any>(null);

  // Monthly
  const [monthlyMonth, setMonthlyMonth] = useState(`${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`);
  const [monthlyData, setMonthlyData] = useState<any>(null);

  // Pending
  const [pendingData, setPendingData] = useState<any>(null);

  // Borrower
  const [borrowerSearch, setBorrowerSearch] = useState('');
  const [borrowerData, setBorrowerData] = useState<any>(null);
  const [borrowers, setBorrowers] = useState<any[]>([]);
  const [selectedBorrower, setSelectedBorrower] = useState('');

  const fetchDaily = async () => {
    setLoading(true);
    try { const res = await apiClient.get(API.REPORTS.DAILY, { params: { date: dailyDate } }); setDailyData(res.data); }
    catch { } finally { setLoading(false); }
  };

  const fetchMonthly = async () => {
    setLoading(true);
    const [y, m] = monthlyMonth.split('-');
    try { const res = await apiClient.get(API.REPORTS.MONTHLY, { params: { month: m, year: y } }); setMonthlyData(res.data); }
    catch { } finally { setLoading(false); }
  };

  const fetchPending = async () => {
    setLoading(true);
    try { const res = await apiClient.get(API.REPORTS.PENDING_LOANS); setPendingData(res.data); }
    catch { } finally { setLoading(false); }
  };

  const fetchBorrowerHistory = async (id: string) => {
    setLoading(true);
    try { const res = await apiClient.get(API.REPORTS.BORROWER_HISTORY(id)); setBorrowerData(res.data); }
    catch { } finally { setLoading(false); }
  };

  // Load borrowers list for search
  useEffect(() => {
    apiClient.get(API.BORROWERS.LIST).then(res => setBorrowers(res.data || [])).catch(() => {});
  }, []);

  // Auto-fetch on tab change
  useEffect(() => {
    if (activeTab === 'daily') fetchDaily();
    if (activeTab === 'monthly') fetchMonthly();
    if (activeTab === 'pending') fetchPending();
  }, [activeTab]);

  const tabs: { id: ReportTab; label: string }[] = [
    { id: 'daily', label: 'Daily' },
    { id: 'monthly', label: 'Monthly' },
    { id: 'pending', label: 'Pending Loans' },
    { id: 'borrower', label: 'Borrower History' },
  ];

  const filteredBorrowers = borrowers.filter(b =>
    (b.fullName || '').toLowerCase().includes(borrowerSearch.toLowerCase()) || (b.mobile || '').includes(borrowerSearch)
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-heading">Reports</h1><p className="text-sm text-subtle mt-1">Financial and collection reports.</p></div>
        <button onClick={() => window.print()} className="px-4 py-2 bg-surface border border-border text-heading text-sm font-medium rounded-lg flex items-center gap-2 cursor-pointer"><Printer className="w-4 h-4 text-muted" /> Print</button>
      </div>

      {/* Tabs */}
      <div className="border-b border-border">
        <div className="flex items-center gap-6">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`pb-3 text-sm font-semibold transition-colors relative cursor-pointer ${activeTab === tab.id ? 'text-primary-600' : 'text-subtle hover:text-heading'}`}>
              {tab.label}
              {activeTab === tab.id && <span className="absolute left-0 right-0 bottom-0 h-0.5 bg-primary-600 rounded-t-full" />}
            </button>
          ))}
        </div>
      </div>

      {loading && <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>}

      {/* ─── Daily ─── */}
      {activeTab === 'daily' && !loading && (
        <div className="space-y-6">
          <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-4">
            <Calendar className="w-4 h-4 text-muted" />
            <span className="text-sm font-medium text-heading">Date:</span>
            <input type="date" value={dailyDate} onChange={e => setDailyDate(e.target.value)} className="bg-surface border border-border rounded-lg text-sm text-heading px-3 py-2" />
            <button onClick={fetchDaily} className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg cursor-pointer">Generate</button>
          </div>

          {dailyData && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-card border border-border rounded-xl p-5">
                  <div className="flex items-center justify-between mb-3"><span className="text-sm text-subtle">Collected</span><TrendingUp className="w-5 h-5 text-success-600" /></div>
                  <p className="text-2xl font-bold text-heading">{fmt(dailyData.collected)}</p>
                  <p className="text-xs text-muted mt-1">{dailyData.paymentsCount} payments</p>
                </div>
                <div className="bg-card border border-border rounded-xl p-5">
                  <div className="flex items-center justify-between mb-3"><span className="text-sm text-subtle">Loans Given</span><Banknote className="w-5 h-5 text-primary-600" /></div>
                  <p className="text-2xl font-bold text-heading">{fmt(dailyData.loansGiven)}</p>
                  <p className="text-xs text-muted mt-1">{dailyData.newLoansCount} new loans</p>
                </div>
                <div className="bg-card border border-border rounded-xl p-5">
                  <div className="flex items-center justify-between mb-3"><span className="text-sm text-subtle">Expenses</span><TrendingDown className="w-5 h-5 text-danger-600" /></div>
                  <p className="text-2xl font-bold text-heading">{fmt(dailyData.totalExpenses)}</p>
                  <p className="text-xs text-muted mt-1">{dailyData.expensesCount} expenses</p>
                </div>
              </div>

              {/* Payments table */}
              {dailyData.payments?.length > 0 && (
                <div className="bg-card border border-border rounded-xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-border"><h3 className="text-sm font-semibold text-heading">Payments</h3></div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead><tr className="bg-surface/50 border-b border-border">
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase">Borrower</th>
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase">Loan</th>
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase text-center">Method</th>
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase text-right">Amount</th>
                      </tr></thead>
                      <tbody className="divide-y divide-border">
                        {dailyData.payments.map((p: any) => (
                          <tr key={p._id} className="hover:bg-surface/30">
                            <td className="px-6 py-3.5 text-sm font-medium text-heading">{p.borrower?.fullName || '—'}</td>
                            <td className="px-6 py-3.5 text-sm text-primary-600 font-bold">#{p.loan?.loanId || '—'}</td>
                            <td className="px-6 py-3.5 text-center"><Badge variant="info">{p.paymentMethod}</Badge></td>
                            <td className="px-6 py-3.5 text-right font-bold text-success-600">+{fmt(p.amount)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ─── Monthly ─── */}
      {activeTab === 'monthly' && !loading && (
        <div className="space-y-6">
          <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-4">
            <Calendar className="w-4 h-4 text-muted" />
            <span className="text-sm font-medium text-heading">Month:</span>
            <input type="month" value={monthlyMonth} onChange={e => setMonthlyMonth(e.target.value)} className="bg-surface border border-border rounded-lg text-sm text-heading px-3 py-2" />
            <button onClick={fetchMonthly} className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg cursor-pointer">Generate</button>
          </div>

          {monthlyData && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { l: 'Collected', v: fmt(monthlyData.totalCollected), c: 'text-heading' },
                  { l: 'Loans Given', v: fmt(monthlyData.totalLoansGiven), c: 'text-heading' },
                  { l: 'Expenses', v: fmt(monthlyData.totalExpenses), c: 'text-danger-600' },
                  { l: 'Gross Profit', v: fmt(monthlyData.grossProfit), c: 'text-success-600' },
                  { l: 'Net Profit', v: fmt(monthlyData.netProfit), c: 'text-primary-600' },
                ].map(s => (
                  <div key={s.l} className="bg-card border border-border rounded-xl p-4">
                    <span className="text-xs text-subtle">{s.l}</span>
                    <p className={`text-xl font-bold mt-2 ${s.c}`}>{s.v}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="bg-card border border-border rounded-xl p-4 text-center"><p className="text-2xl font-bold">{monthlyData.activeLoans}</p><p className="text-xs text-muted mt-1">Active Loans</p></div>
                <div className="bg-card border border-border rounded-xl p-4 text-center"><p className="text-2xl font-bold">{monthlyData.newLoansCount}</p><p className="text-xs text-muted mt-1">New Loans</p></div>
                <div className="bg-card border border-border rounded-xl p-4 text-center"><p className="text-2xl font-bold">{monthlyData.closedThisMonth}</p><p className="text-xs text-muted mt-1">Closed</p></div>
              </div>

              {monthlyData.weeklyBreakdown?.length > 0 && (
                <div className="bg-card border border-border rounded-xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-border"><h3 className="text-sm font-semibold text-heading">Weekly Breakdown</h3></div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead><tr className="bg-surface/50 border-b border-border">
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase">Week</th>
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase text-right">Collected</th>
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase text-right">Loans Given</th>
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase text-right">Expenses</th>
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase text-right">Net</th>
                      </tr></thead>
                      <tbody className="divide-y divide-border">
                        {monthlyData.weeklyBreakdown.map((w: any, i: number) => (
                          <tr key={i} className="hover:bg-surface/30">
                            <td className="px-6 py-3.5 text-sm font-medium text-heading">{w.week}</td>
                            <td className="px-6 py-3.5 text-right text-sm text-success-600 font-semibold">{fmt(w.collected)}</td>
                            <td className="px-6 py-3.5 text-right text-sm">{fmt(w.loansGiven)}</td>
                            <td className="px-6 py-3.5 text-right text-sm text-danger-600">{fmt(w.expenses)}</td>
                            <td className="px-6 py-3.5 text-right text-sm font-bold text-primary-600">{fmt(w.net)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ─── Pending Loans ─── */}
      {activeTab === 'pending' && !loading && pendingData && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-card border border-border rounded-xl p-4"><span className="text-xs text-subtle">Total Pending</span><p className="text-xl font-bold text-heading mt-2">{fmt(pendingData.stats?.totalPendingBalance)}</p></div>
            <div className="bg-card border border-border rounded-xl p-4"><span className="text-xs text-subtle">Pending Loans</span><p className="text-xl font-bold text-heading mt-2">{pendingData.stats?.totalPendingLoans}</p></div>
            <div className="bg-card border border-border rounded-xl p-4"><span className="text-xs text-subtle">Overdue</span><p className="text-xl font-bold text-danger-600 mt-2">{pendingData.stats?.overdueCount}</p></div>
            <div className="bg-card border border-border rounded-xl p-4"><span className="text-xs text-subtle">On Time</span><p className="text-xl font-bold text-success-600 mt-2">{pendingData.stats?.activeOnTime}</p></div>
          </div>

          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead><tr className="bg-surface/50 border-b border-border">
                  <th className="px-6 py-4 text-xs font-semibold text-muted uppercase">Loan</th>
                  <th className="px-6 py-4 text-xs font-semibold text-muted uppercase">Borrower</th>
                  <th className="px-6 py-4 text-xs font-semibold text-muted uppercase text-right">Amount</th>
                  <th className="px-6 py-4 text-xs font-semibold text-muted uppercase text-right">Balance</th>
                  <th className="px-6 py-4 text-xs font-semibold text-muted uppercase text-center">Status</th>
                  <th className="px-6 py-4 text-xs font-semibold text-muted uppercase text-right">View</th>
                </tr></thead>
                <tbody className="divide-y divide-border">
                  {(pendingData.data || []).map((l: any) => (
                    <tr key={l._id} className={`hover:bg-surface/30 ${l.daysOverdue > 0 ? 'bg-danger-500/[0.02]' : ''}`}>
                      <td className="px-6 py-4"><Link to={`/loans/${l._id}`} className="text-sm font-bold text-primary-600 cursor-pointer">#{l.loanId}</Link></td>
                      <td className="px-6 py-4 text-sm text-heading">{l.borrower?.fullName}</td>
                      <td className="px-6 py-4 text-right text-sm">{fmt(l.loanAmount)}</td>
                      <td className="px-6 py-4 text-right text-sm font-bold">{fmt(l.balance)}</td>
                      <td className="px-6 py-4 text-center"><Badge variant={l.daysOverdue > 0 ? 'danger' : 'success'}>{l.daysOverdue > 0 ? `${l.daysOverdue}d overdue` : 'Active'}</Badge></td>
                      <td className="px-6 py-4 text-right"><Link to={`/loans/${l._id}`} className="p-1.5 text-subtle hover:text-primary-600 inline-flex cursor-pointer"><Eye className="w-4 h-4" /></Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ─── Borrower History ─── */}
      {activeTab === 'borrower' && !loading && (
        <div className="space-y-6">
          <div className="bg-card border border-border rounded-xl p-4">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input type="text" placeholder="Search borrower..." value={borrowerSearch} onChange={e => setBorrowerSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-surface border border-border rounded-lg text-sm text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20" />
            </div>
            {borrowerSearch && (
              <div className="mt-2 max-h-48 overflow-y-auto space-y-1">
                {filteredBorrowers.slice(0, 10).map(b => (
                  <button key={b._id} onClick={() => { setSelectedBorrower(b._id); fetchBorrowerHistory(b._id); setBorrowerSearch(''); }}
                    className="w-full p-3 text-left rounded-lg hover:bg-surface transition-colors cursor-pointer">
                    <p className="text-sm font-medium text-heading">{b.fullName}</p>
                    <p className="text-xs text-muted">{b.mobile}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {borrowerData && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { l: 'Total Loans', v: borrowerData.summary?.totalLoans },
                  { l: 'Active', v: borrowerData.summary?.activeLoans },
                  { l: 'Closed', v: borrowerData.summary?.closedLoans },
                  { l: 'Total Borrowed', v: fmt(borrowerData.summary?.totalBorrowed) },
                  { l: 'Total Paid', v: fmt(borrowerData.summary?.totalPaid) },
                  { l: 'Outstanding', v: fmt(borrowerData.summary?.totalOutstanding) },
                ].map(s => (
                  <div key={s.l} className="bg-card border border-border rounded-xl p-4"><span className="text-xs text-subtle">{s.l}</span><p className="text-xl font-bold text-heading mt-2">{s.v}</p></div>
                ))}
              </div>

              {borrowerData.loans?.length > 0 && (
                <div className="bg-card border border-border rounded-xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-border"><h3 className="text-sm font-semibold text-heading">Loans</h3></div>
                  <div className="divide-y divide-border">
                    {borrowerData.loans.map((l: any) => (
                      <div key={l._id} className="px-6 py-4 flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2"><Link to={`/loans/${l._id}`} className="text-sm font-bold text-primary-600 cursor-pointer">#{l.loanId}</Link><Badge variant={l.status === 'Active' ? 'success' : l.status === 'Closed' ? 'default' : 'danger'}>{l.status}</Badge></div>
                          <p className="text-xs text-muted mt-0.5">{l.loanType?.replace('_', ' ')} · {fmt(l.loanAmount)}</p>
                        </div>
                        <div className="text-right"><p className="text-xs text-muted">Balance</p><p className={`text-sm font-bold ${l.balance > 0 ? 'text-heading' : 'text-success-600'}`}>{fmt(l.balance)}</p></div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
