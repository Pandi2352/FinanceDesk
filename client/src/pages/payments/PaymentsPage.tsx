import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Filter,
  CreditCard,
  IndianRupee,
  TrendingUp,
  Calendar,
  Eye,
  Download,
  Wallet,
  Loader2,
} from 'lucide-react';
import { Pagination, EmptyState } from '../../components/ui';
import apiClient from '../../api/client';
import API from '../../api/endpoints';
import { useToast } from '../../components/ui/Toast';

function fmt(v: number) {
  return `₹${v.toLocaleString('en-IN')}`;
}

const typeStyles: Record<string, string> = {
  emi_payment: 'bg-blue-500/10 text-blue-600',
  interest_only: 'bg-indigo-500/10 text-indigo-600',
  partial_payment: 'bg-purple-500/10 text-purple-600',
  full_settlement: 'bg-success-500/10 text-success-600',
  penalty_payment: 'bg-danger-500/10 text-danger-600',
};

const methodStyles: Record<string, string> = {
  cash: 'bg-success-500/10 text-success-600',
  upi: 'bg-purple-500/10 text-purple-600',
  bank_transfer: 'bg-blue-500/10 text-blue-600',
  cheque: 'bg-accent-500/10 text-accent-600',
};

const PAGE_SIZE = 10;

export default function PaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [methodFilter, setMethodFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const toast = useToast();

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get(API.PAYMENTS.LIST);
      setPayments(res.data);
    } catch (err) {
      toast.error('Failed to fetch payments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const filteredPayments = useMemo(() => payments.filter((p) => {
    const matchesSearch =
      (p.borrower?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.loan?.loanId || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMethod = methodFilter === 'All' || p.paymentMethod === methodFilter;
    const matchesType = typeFilter === 'All' || p.paymentType === typeFilter;
    const matchesFrom = !fromDate || p.paymentDate >= fromDate;
    const matchesTo = !toDate || p.paymentDate <= toDate;
    return matchesSearch && matchesMethod && matchesType && matchesFrom && matchesTo;
  }), [searchTerm, methodFilter, typeFilter, fromDate, toDate, payments]);

  const totalPages = Math.ceil(filteredPayments.length / PAGE_SIZE);
  const paginatedPayments = filteredPayments.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const todayStr = new Date().toISOString().split('T')[0];
  const todayTotal = payments
    .filter((p) => p.paymentDate === todayStr)
    .reduce((sum, p) => sum + p.amount, 0);
  
  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalCount = payments.length;

  if (loading && payments.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-heading">Payments</h1>
          <p className="text-sm text-subtle mt-1">Track all collections across borrowers and loans.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 bg-surface border border-border text-heading text-sm font-medium rounded-lg hover:bg-surface/80 transition-colors flex items-center gap-2 cursor-pointer">
            <Download className="w-4 h-4 text-muted" /> Export
          </button>
          <Link to="/payments/record" className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 cursor-pointer">
            <CreditCard className="w-4 h-4" /> Record Payment
          </Link>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-subtle">Today's Collection</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-success-500/10">
              <IndianRupee className="w-4 h-4 text-success-600" />
            </div>
          </div>
          <p className="text-xl font-bold text-heading">{fmt(todayTotal)}</p>
          <p className="text-xs text-muted mt-1">{payments.filter((p) => p.paymentDate === todayStr).length} payments today</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-subtle">Total Collected</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary-500/10">
              <TrendingUp className="w-4 h-4 text-primary-600" />
            </div>
          </div>
          <p className="text-xl font-bold text-heading">{fmt(totalCollected)}</p>
          <p className="text-xs text-muted mt-1">{totalCount} total payments</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-subtle">Cash Collected</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-accent-500/10">
              <CreditCard className="w-4 h-4 text-accent-600" />
            </div>
          </div>
          <p className="text-xl font-bold text-heading">
            {fmt(payments.filter((p) => p.paymentMethod === 'cash').reduce((s, p) => s + p.amount, 0))}
          </p>
          <p className="text-xs text-muted mt-1">{payments.filter((p) => p.paymentMethod === 'cash').length} cash payments</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-subtle">Digital Collected</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-blue-500/10">
              <CreditCard className="w-4 h-4 text-blue-600" />
            </div>
          </div>
          <p className="text-xl font-bold text-heading">
            {fmt(payments.filter((p) => p.paymentMethod !== 'cash').reduce((s, p) => s + p.amount, 0))}
          </p>
          <p className="text-xs text-muted mt-1">{payments.filter((p) => p.paymentMethod !== 'cash').length} digital payments</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-card border border-border rounded-xl p-4 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="text"
              placeholder="Search by borrower, loan ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-surface border border-border rounded-lg text-sm text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors"
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
            <Filter className="w-4 h-4 text-muted shrink-0 hidden sm:block" />
            <select
              className="bg-surface border border-border rounded-lg text-sm text-heading px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="All">All Types</option>
              <option value="emi_payment">EMI Payment</option>
              <option value="interest_only">Interest Only</option>
              <option value="partial_payment">Partial</option>
              <option value="full_settlement">Full Settlement</option>
              <option value="penalty_payment">Penalty</option>
            </select>
            <select
              className="bg-surface border border-border rounded-lg text-sm text-heading px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
            >
              <option value="All">All Methods</option>
              <option value="cash">Cash</option>
              <option value="upi">UPI</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cheque">Cheque</option>
            </select>
          </div>
        </div>

        {/* Date Range */}
        <div className="flex items-center gap-3 flex-wrap">
          <Calendar className="w-4 h-4 text-muted shrink-0" />
          <span className="text-xs font-medium text-subtle">Date Range:</span>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="bg-surface border border-border rounded-lg text-sm text-heading px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
          />
          <span className="text-xs text-muted">to</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="bg-surface border border-border rounded-lg text-sm text-heading px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
          />
          {(fromDate || toDate) && (
            <button
              onClick={() => { setFromDate(''); setToDate(''); }}
              className="text-xs font-medium text-primary-600 hover:text-primary-700"
            >
              Clear dates
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        {paginatedPayments.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title="No payments found"
            description="Try adjusting your search, filters, or date range."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-surface/50">
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Borrower</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Loan</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider text-center">Type</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider text-center">Method</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider text-right">Amount</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider text-right">Collector</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginatedPayments.map((payment) => (
                    <tr key={payment._id} className="hover:bg-surface/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-heading">
                          {new Date(payment.paymentDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Link to={`/borrowers/${payment.borrower?._id}`} className="text-sm font-medium text-heading hover:text-primary-600 transition-colors">
                          {payment.borrower?.name}
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <Link to={`/loans/${payment.loan?._id}`} className="text-sm font-bold text-primary-600 hover:text-primary-700">
                          #{payment.loan?.loanId}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-center text-[10px] font-semibold uppercase tracking-wider">
                        <span className={`px-2 py-1 rounded ${typeStyles[payment.paymentType] || 'bg-subtle/10'}`}>
                          {payment.paymentType?.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center text-[10px] font-semibold uppercase tracking-wider">
                        <span className={`px-2 py-1 rounded ${methodStyles[payment.paymentMethod] || 'bg-subtle/10'}`}>
                          {payment.paymentMethod}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-sm font-bold text-success-600">+{fmt(payment.amount)}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-xs text-subtle">{payment.collectorName || '—'}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          to={`/loans/${payment.loan?._id}`}
                          className="p-1.5 text-subtle hover:text-primary-600 transition-colors rounded-lg hover:bg-primary-500/10 inline-flex"
                          title="View Loan"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredPayments.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </div>
    </div>
  );
}
