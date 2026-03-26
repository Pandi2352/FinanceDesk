import { useState, useEffect, useMemo } from 'react';
import {
  Phone, MapPin, IndianRupee, Filter, Clock, TrendingUp,
  AlertTriangle, Search, Calendar, User, CheckCircle2, Loader2,
  RefreshCw, Banknote,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/ui';
import apiClient from '../../api/client';
import API from '../../api/endpoints';

function fmt(v: number) { return `₹${(v || 0).toLocaleString('en-IN')}`; }

export default function CollectionsPage() {
  const [collections, setCollections] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [collectionsRes, summaryRes] = await Promise.all([
        apiClient.get(API.COLLECTIONS.TODAY(selectedDate)),
        apiClient.get(API.COLLECTIONS.SUMMARY(selectedDate)),
      ]);
      setCollections(collectionsRes.data || []);
      setSummary(summaryRes.data);
    } catch (err) {
      console.error('Failed to fetch collections', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedDate]);

  const filtered = useMemo(() => {
    return collections.filter(c => {
      const name = c.borrower?.fullName || '';
      const phone = c.borrower?.mobile || '';
      const matchSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) || phone.includes(searchTerm);
      const matchType = typeFilter === 'All' || c.collectionType === typeFilter;
      const matchStatus = statusFilter === 'All' || 
        (statusFilter === 'Collected' && c.isCollectedToday) ||
        (statusFilter === 'Pending' && !c.isCollectedToday);
      return matchSearch && matchType && matchStatus;
    });
  }, [collections, searchTerm, typeFilter, statusFilter]);

  const collectionTypes = [...new Set(collections.map(c => c.collectionType).filter(Boolean))];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-heading">Today's Collections</h1>
          <p className="text-sm text-subtle mt-1">
            {new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={fetchData} className="p-2 bg-surface border border-border rounded-lg hover:bg-card transition-colors cursor-pointer" title="Refresh">
            <RefreshCw className="w-4 h-4 text-muted" />
          </button>
          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            className="bg-surface border border-border rounded-lg text-sm text-heading px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Due Today', value: fmt(summary?.totalDue || 0), icon: IndianRupee, color: 'bg-primary-500/10 text-primary-600' },
          { label: 'Collected', value: fmt(summary?.totalCollected || 0), icon: CheckCircle2, color: 'bg-success-500/10 text-success-600' },
          { label: 'Outstanding', value: fmt(summary?.totalOutstanding || 0), icon: Clock, color: 'bg-blue-500/10 text-blue-600' },
          { label: 'Overdue Accounts', value: summary?.overdueCount ?? '...', icon: AlertTriangle, color: 'bg-danger-500/10 text-danger-600', isCount: true },
        ].map(card => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-card border border-border rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-subtle">{card.label}</span>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${card.color.split(' ')[0]}`}>
                  <Icon className={`w-4 h-4 ${card.color.split(' ')[1]}`} />
                </div>
              </div>
              <p className={`text-xl font-bold ${card.isCount && (summary?.overdueCount > 0) ? 'text-danger-600' : 'text-heading'}`}>
                {loading ? '...' : card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Progress Bar */}
      {summary && (
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2 text-sm">
            <span className="font-medium text-heading">Collection Progress</span>
            <span className="text-muted font-bold">
              {summary.collectedCount} / {summary.activeLoansCount} collected
              {summary.totalDue > 0 && ` · ${Math.round((summary.totalCollected / summary.totalDue) * 100)}%`}
            </span>
          </div>
          <div className="w-full h-2.5 bg-surface rounded-full border border-border overflow-hidden">
            <div
              className="h-full bg-success-500 rounded-full transition-all duration-700"
              style={{ width: `${summary.totalDue > 0 ? Math.min(100, Math.round((summary.totalCollected / summary.totalDue) * 100)) : 0}%` }}
            />
          </div>
          <div className="flex justify-between mt-1.5 text-[11px] text-muted">
            <span className="text-success-600 font-semibold">Collected: {fmt(summary.totalCollected)}</span>
            <span>Target: {fmt(summary.totalDue)}</span>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-card border border-border rounded-xl p-4 flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input
            type="text"
            placeholder="Search borrower name or phone..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-surface border border-border rounded-lg text-sm text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors"
          />
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-muted shrink-0" />
          <select
            className="bg-surface border border-border rounded-lg text-sm text-heading px-3 py-2 focus:outline-none cursor-pointer"
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
          >
            <option value="All">All Types</option>
            {collectionTypes.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select
            className="bg-surface border border-border rounded-lg text-sm text-heading px-3 py-2 focus:outline-none cursor-pointer"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Collected">Collected</option>
            <option value="Pending">Pending</option>
          </select>
        </div>
      </div>

      {/* Collection List */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-16 flex flex-col items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary-600 mb-3" />
            <p className="text-sm text-muted">Loading today's collections...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center">
            <div className="w-14 h-14 rounded-full bg-surface border border-border mx-auto flex items-center justify-center mb-4">
              <Calendar className="w-6 h-6 text-muted" />
            </div>
            <p className="text-sm font-medium text-heading">No active loans found</p>
            <p className="text-xs text-muted mt-1">
              {collections.length > 0 ? 'Try adjusting your filters.' : 'All loans are cleared or no loans are active for this date.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map(c => (
              <div
                key={c._id}
                className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3 hover:bg-surface/30 transition-colors ${
                  c.status === 'Overdue' ? 'bg-danger-500/[0.02]' : c.isCollectedToday ? 'bg-success-500/[0.02]' : ''
                }`}
              >
                {/* Borrower Info */}
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    c.isCollectedToday ? 'bg-success-500/10' : c.status === 'Overdue' ? 'bg-danger-500/10' : 'bg-primary-600/10'
                  }`}>
                    {c.isCollectedToday
                      ? <CheckCircle2 className="w-5 h-5 text-success-600" />
                      : c.status === 'Overdue'
                        ? <AlertTriangle className="w-5 h-5 text-danger-600" />
                        : <User className="w-5 h-5 text-primary-600" />
                    }
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        to={`/borrowers/${c.borrower?._id}`}
                        className="text-sm font-semibold text-heading hover:text-primary-600 cursor-pointer truncate"
                      >
                        {c.borrower?.fullName || 'Unknown'}
                      </Link>
                      {c.status === 'Overdue' && <Badge variant="danger">Overdue</Badge>}
                      {c.isCollectedToday && <Badge variant="success">Collected</Badge>}
                    </div>
                    <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                      <a href={`tel:${c.borrower?.mobile}`} className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700 cursor-pointer">
                        <Phone className="w-3 h-3" />{c.borrower?.mobile || '—'}
                      </a>
                      {c.borrower?.city && (
                        <span className="flex items-center gap-1 text-xs text-muted">
                          <MapPin className="w-3 h-3" />{c.borrower.city}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Loan & Collection Info */}
                <div className="flex items-center gap-6">
                  <div className="text-center sm:text-right">
                    <Badge variant="info">{c.collectionType || c.loanType}</Badge>
                    <div className="text-xs text-muted mt-1">
                      <Link to={`/loans/${c._id}`} className="text-primary-600 hover:text-primary-700 font-medium cursor-pointer">
                        #{c.loanId}
                      </Link>
                    </div>
                  </div>

                  {/* Amount Display */}
                  <div className="text-right min-w-[110px]">
                    {c.isCollectedToday ? (
                      <>
                        <p className="text-lg font-bold text-success-600">+{fmt(c.collectedToday)}</p>
                        <p className="text-[11px] text-muted">via {c.paymentMethod}</p>
                      </>
                    ) : (
                      <>
                        <p className="text-lg font-bold text-heading">{fmt(c.dueAmount)}</p>
                        <p className="text-[11px] text-muted">Bal: {fmt(c.balance)}</p>
                      </>
                    )}
                  </div>

                  {/* Quick Record Button */}
                  {!c.isCollectedToday && (
                    <Link
                      to={`/payments/record?loanId=${c._id}`}
                      className="px-3 py-1.5 bg-primary-600 text-white text-xs font-bold rounded-lg hover:bg-primary-700 transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5"
                    >
                      <Banknote className="w-3.5 h-3.5" /> Collect
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer count */}
        {!loading && filtered.length > 0 && (
          <div className="px-5 py-3 border-t border-border bg-surface/30 flex items-center justify-between text-xs text-muted">
            <span>Showing <strong className="text-heading">{filtered.length}</strong> of <strong className="text-heading">{collections.length}</strong> loans</span>
            <span className="text-success-600 font-semibold">
              {filtered.filter(c => c.isCollectedToday).length} collected today
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
