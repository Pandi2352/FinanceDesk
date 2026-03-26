import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle, IndianRupee, Clock, Search, Filter, Phone,
  MapPin, ArrowRight, ShieldAlert, Loader2,
} from 'lucide-react';
import { Badge } from '../../components/ui';
import apiClient from '../../api/client';
import API from '../../api/endpoints';

function fmt(v: number) { return `₹${(v || 0).toLocaleString('en-IN')}`; }

const urgencyColor = (d: number) => d >= 30 ? 'text-danger-600' : d >= 14 ? 'text-accent-600' : 'text-blue-600';
const urgencyLabel = (d: number) => d >= 30 ? 'Critical' : d >= 14 ? 'High' : 'Medium';

export default function OverdueDashboard() {
  const [data, setData] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('days');

  useEffect(() => {
    async function fetch() {
      try {
        const res = await apiClient.get(API.RECOVERY.OVERDUE, { params: { sort: sortBy, status: statusFilter !== 'All' ? statusFilter : undefined } });
        setData(res.data.data || []);
        setStats(res.data.stats);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    }
    fetch();
  }, [sortBy, statusFilter]);

  const filtered = data.filter(o => {
    const name = o.borrower?.fullName || '';
    const phone = o.borrower?.mobile || '';
    return name.toLowerCase().includes(searchTerm.toLowerCase()) || phone.includes(searchTerm);
  });

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <Loader2 className="w-10 h-10 animate-spin text-primary-600 mb-4" />
      <p className="text-muted font-medium">Loading recovery data...</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-heading flex items-center gap-2"><ShieldAlert className="w-6 h-6 text-danger-600" /> Overdue & Recovery</h1>
        <p className="text-sm text-subtle mt-1">Track overdue loans and manage recovery efforts.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-danger-500/5 border border-danger-500/20 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-subtle">Total Overdue</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-danger-500/10"><IndianRupee className="w-4 h-4 text-danger-600" /></div>
          </div>
          <p className="text-xl font-bold text-danger-600">{fmt(stats?.totalOverdueAmount)}</p>
          <p className="text-xs text-muted mt-1">{stats?.totalOverdueLoans || 0} loans · {stats?.totalBorrowers || 0} borrowers</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <span className="text-xs font-medium text-subtle">Avg Days Overdue</span>
          <p className="text-xl font-bold text-heading mt-2">{stats?.avgDaysOverdue || 0} days</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <span className="text-xs font-medium text-subtle">Critical (30+)</span>
          <p className="text-xl font-bold text-danger-600 mt-2">{stats?.criticalCount || 0}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <span className="text-xs font-medium text-subtle">Legal Notice</span>
          <p className="text-xl font-bold text-purple-600 mt-2">{stats?.legalCount || 0}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-card border border-border rounded-xl p-4 flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input type="text" placeholder="Search borrower or phone..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-surface border border-border rounded-lg text-sm text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors" />
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-muted shrink-0" />
          <select className="bg-surface border border-border rounded-lg text-sm text-heading px-3 py-2" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="All">All Status</option>
            <option value="pending_recovery">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="legal_notice">Legal Notice</option>
          </select>
          <select className="bg-surface border border-border rounded-lg text-sm text-heading px-3 py-2" value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="days">Most Overdue</option>
            <option value="amount">Highest Amount</option>
          </select>
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-16 text-center">
            <AlertTriangle className="w-8 h-8 text-success-600 mx-auto mb-3" />
            <p className="text-sm font-medium text-heading">No overdue loans</p>
          </div>
        ) : filtered.map(o => (
          <div key={o._id} className={`bg-card border rounded-xl p-5 ${o.daysOverdue >= 30 ? 'border-danger-500/30' : 'border-border'}`}>
            <div className="flex flex-col lg:flex-row lg:items-center gap-4">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="w-12 h-12 rounded-xl bg-surface flex flex-col items-center justify-center shrink-0">
                  <span className={`text-lg font-bold leading-none ${urgencyColor(o.daysOverdue)}`}>{o.daysOverdue}</span>
                  <span className="text-[8px] font-semibold text-muted uppercase">days</span>
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link to={`/borrowers/${o.borrower?._id}`} className="text-sm font-semibold text-heading hover:text-primary-600 cursor-pointer">{o.borrower?.fullName || 'Unknown'}</Link>
                    <Badge variant={o.recoveryStatus === 'legal_notice' ? 'danger' : o.recoveryStatus === 'in_progress' ? 'info' : 'warning'}>{o.recoveryStatus?.replace('_', ' ')}</Badge>
                    <Badge variant={o.daysOverdue >= 30 ? 'danger' : o.daysOverdue >= 14 ? 'warning' : 'info'}>{urgencyLabel(o.daysOverdue)}</Badge>
                  </div>
                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    <a href={`tel:${o.borrower?.mobile}`} className="flex items-center gap-1 text-xs text-primary-600 cursor-pointer"><Phone className="w-3 h-3" />{o.borrower?.mobile}</a>
                    {o.borrower?.city && <span className="flex items-center gap-1 text-xs text-muted"><MapPin className="w-3 h-3" />{o.borrower.city}</span>}
                    <Link to={`/loans/${o._id}`} className="text-xs text-primary-600 font-medium cursor-pointer">#{o.loanId}</Link>
                  </div>
                  <p className="text-xs text-muted mt-1">Missed: <span className="text-danger-600 font-semibold">{o.missedPayments}</span> · Last paid: {o.lastPaymentDate ? new Date(o.lastPaymentDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : 'Never'}</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right"><p className="text-xs text-muted">Overdue</p><p className="text-lg font-bold text-danger-600">{fmt(o.overdueAmount)}</p></div>
                <div className="text-right"><p className="text-xs text-muted">Balance</p><p className="text-sm font-bold text-heading">{fmt(o.balance)}</p></div>
                <Link to={`/recovery/${o.borrower?._id}`} className="px-3 py-2 border border-border rounded-lg text-xs font-medium text-heading hover:bg-surface transition-colors flex items-center gap-1 cursor-pointer shrink-0">
                  Follow Up <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
