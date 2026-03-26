import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Filter, Eye, IndianRupee, AlertTriangle, Calendar, FileText, Loader2, Trash } from 'lucide-react';
import { Pagination, EmptyState, Badge } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import apiClient from '../../api/client';
import API from '../../api/endpoints';

type LoanStatus = 'Active' | 'Overdue' | 'Closed' | 'Partially Closed';

interface LoanData {
  _id: string;
  loanId: string;
  borrower: {
    _id: string;
    fullName: string;
    mobile: string;
    area: string;
  };
  loanType: string;
  loanAmount: number;
  totalPayable: number;
  interestRate: number;
  interestMethod: string;
  collectionType: string;
  dailyAmount: number;
  status: LoanStatus;
  createdAt: string;
  createdBy?: {
    name: string;
  };
}

function fmt(v: number) { return `₹${v.toLocaleString('en-IN')}`; }

const PAGE_SIZE = 10;

const statusStyles: Record<LoanStatus, string> = {
  Active: 'success',
  Overdue: 'danger',
  Closed: 'default',
  'Partially Closed': 'info',
};

export default function LoansList() {
  const toast = useToast();
  const [loans, setLoans] = useState<LoanData[]>([]);
  const [stats, setStats] = useState({ totalActive: 0, totalOverdue: 0, totalDisbursed: 0, totalOutstanding: 0 });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  async function fetchLoans() {
    try {
      setLoading(true);
      const [loansRes, statsRes] = await Promise.all([
        apiClient.get(API.LOANS.LIST),
        apiClient.get(API.LOANS.STATS)
      ]);
      setLoans(loansRes.data || []);
      setStats(statsRes.data || stats);
    } catch (error) {
      console.error('Failed to fetch loans:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchLoans();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this loan?')) return;
    try {
      await apiClient.delete(API.LOANS.DELETE(id));
      toast.success('Loan deleted successfully');
      fetchLoans();
    } catch (error) {
      console.error('Failed to delete loan:', error);
      toast.error('Failed to delete loan');
    }
  };

  const filteredLoans = loans.filter(loan => {
    const matchesSearch = 
      (loan.borrower?.fullName || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
      (loan.borrower?.mobile || '').includes(searchTerm) || 
      (loan.loanId || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || loan.status === statusFilter;
    const matchesType = typeFilter === 'All' || loan.loanType === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const totalPages = Math.ceil(filteredLoans.length / PAGE_SIZE);
  const paginatedLoans = filteredLoans.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-heading">Loans</h1>
          <p className="text-sm text-subtle mt-1">Manage all active, overdue, and closed loans.</p>
        </div>
        <Link to="/loans/new" className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 cursor-pointer">
          <Plus className="w-4 h-4" /> Create Loan
        </Link>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-subtle">Total Disbursed</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary-500/10"><IndianRupee className="w-4 h-4 text-primary-600" /></div>
          </div>
          <p className="text-xl font-bold text-heading">{loading ? '...' : fmt(stats.totalDisbursed)}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-subtle">Outstanding</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-accent-500/10"><IndianRupee className="w-4 h-4 text-accent-600" /></div>
          </div>
          <p className="text-xl font-bold text-heading">{loading ? '...' : fmt(stats.totalOutstanding)}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-subtle">Active</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-success-500/10"><Calendar className="w-4 h-4 text-success-600" /></div>
          </div>
          <p className="text-xl font-bold text-heading">{loading ? '...' : stats.totalActive}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-subtle">Overdue</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-danger-500/10"><AlertTriangle className="w-4 h-4 text-danger-600" /></div>
          </div>
          <p className="text-xl font-bold text-danger-600">{loading ? '...' : stats.totalOverdue}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-card border border-border rounded-xl p-4 flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input type="text" placeholder="Search by borrower, mobile, or loan ID..." value={searchTerm}
            onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            className="w-full pl-9 pr-4 py-2 bg-surface border border-border rounded-lg text-sm text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors" />
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-muted shrink-0" />
          <select className="bg-surface border border-border rounded-lg text-sm text-heading px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }}>
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Overdue">Overdue</option>
            <option value="Closed">Closed</option>
            <option value="Partially Closed">Partially Closed</option>
          </select>
          <select className="bg-surface border border-border rounded-lg text-sm text-heading px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setCurrentPage(1); }}>
            <option value="All">All Types</option>
            <option value="hand_loan">Hand Loan</option>
            <option value="daily_collection">Daily Collection</option>
            <option value="weekly_collection">Weekly Collection</option>
            <option value="monthly_interest">Monthly Interest</option>
            <option value="short_term">Short-Term</option>
            <option value="bullet_loan">Bullet Loan</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden min-h-[300px] flex flex-col">
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-subtle">
            <Loader2 className="w-8 h-8 animate-spin text-primary-500 mb-4" />
            <p className="text-sm font-medium">Loading loans...</p>
          </div>
        ) : paginatedLoans.length === 0 ? (
          <EmptyState icon={FileText} title="No loans found"
            description={searchTerm || statusFilter !== 'All' || typeFilter !== 'All' ? 'Try adjusting your filters.' : 'Create your first loan to get started.'}
            action={!searchTerm && statusFilter === 'All' && typeFilter === 'All' ? (
              <Link to="/loans/new" className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 cursor-pointer"><Plus className="w-4 h-4" /> Create Loan</Link>
            ) : undefined} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-surface/50">
                    <th className="px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Loan</th>
                    <th className="px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Borrower</th>
                    <th className="px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Type</th>
                    <th className="px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider text-right">Amount</th>
                    <th className="px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider text-center">Collection</th>
                    <th className="px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider text-center">Status</th>
                    <th className="px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginatedLoans.map(loan => (
                    <tr key={loan._id} className="hover:bg-surface/30 transition-colors">
                      <td className="px-5 py-4">
                        <Link to={`/loans/${loan._id}`} className="text-sm font-bold text-primary-600 hover:text-primary-700 cursor-pointer">#{loan.loanId}</Link>
                        <div className="text-[10px] text-muted mt-0.5">Rate: {loan.interestRate}% ({loan.interestMethod.replace('_', ' ')})</div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="text-sm font-medium text-heading">{loan.borrower?.fullName || 'Deleted Borrower'}</div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[10px] text-muted italic">By {loan.createdBy?.name || 'System'}</span>
                          <span className="text-[10px] text-muted">· {new Date(loan.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant="info">{loan.loanType.replace('_', ' ')}</Badge>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="text-sm font-semibold text-heading">{fmt(loan.loanAmount)}</div>
                        <div className="text-[10px] text-muted">Payable: {fmt(loan.totalPayable)}</div>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className="text-xs font-medium text-subtle">{loan.collectionType}</span>
                        {loan.dailyAmount > 0 && <div className="text-xs text-primary-600 font-semibold mt-0.5">{fmt(loan.dailyAmount)}/day</div>}
                      </td>
                      <td className="px-5 py-4 text-center">
                        <Badge variant={statusStyles[loan.status] as 'success' | 'danger' | 'default'}>
                          {loan.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link to={`/loans/${loan._id}`} className="p-1.5 text-subtle hover:text-primary-600 transition-colors rounded-lg hover:bg-primary-500/10 inline-flex cursor-pointer" title="View Details">
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button 
                          onClick={() => handleDelete(loan._id)}
                          className="p-1.5 text-subtle hover:text-danger-600 transition-colors rounded-lg hover:bg-danger-500/10 inline-flex cursor-pointer" 
                          title="Delete Loan"
                        >
                          <Trash className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination currentPage={currentPage} totalPages={totalPages} totalItems={filteredLoans.length} pageSize={PAGE_SIZE} onPageChange={setCurrentPage} />
          </>
        )}
      </div>
    </div>
  );
}
