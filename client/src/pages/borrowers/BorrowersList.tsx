import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Filter, Eye, Edit, Users, Phone, AlertTriangle } from 'lucide-react';
import { Pagination, EmptyState, Badge } from '../../components/ui';
import apiClient from '../../api/client';
import API from '../../api/endpoints';

const PAGE_SIZE = 10;

type RiskLevel = 'Low' | 'Medium' | 'High';

interface BorrowerData {
  _id: string;
  code: string;
  fullName: string;
  mobile: string;
  city: string;
  occupation: string;
  riskLevel: RiskLevel;
  status: 'Active' | 'Inactive';
  createdAt: string;
  createdBy?: {
    name: string;
    email: string;
  };
  // Computed (to be added by backend loans join, mocked for now)
  activeLoans?: number;
  totalBorrowed?: number;
  pendingAmount?: number;
}

function fmt(v: number) {
  return `₹${v.toLocaleString('en-IN')}`;
}

const riskStyles: Record<RiskLevel, string> = {
  Low: 'success',
  Medium: 'warning',
  High: 'danger',
};

export default function BorrowersList() {
  const [borrowers, setBorrowers] = useState<BorrowerData[]>([]);
  const [stats, setStats] = useState({ total: 0, active: 0, highRisk: 0, totalPending: 0 });
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [riskFilter, setRiskFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Separate call for stats (once or when needed)
  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await apiClient.get(API.BORROWERS.STATS);
        setStats(res.data);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setStatsLoading(false);
      }
    }
    fetchStats();
  }, []);

  useEffect(() => {
    async function fetchBorrowers() {
      try {
        setLoading(true);
        const params: any = {};
        if (debouncedSearch) params.search = debouncedSearch;
        if (statusFilter !== 'All') params.status = statusFilter;
        if (riskFilter !== 'All') params.riskLevel = riskFilter;
        
        const res = await apiClient.get(API.BORROWERS.LIST, { params });
        setBorrowers(res.data || []);
      } catch (error) {
        console.error('Failed to fetch borrowers:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchBorrowers();
  }, [debouncedSearch, statusFilter, riskFilter]);

  const filteredBorrowers = borrowers;
  const totalPages = Math.ceil(filteredBorrowers.length / PAGE_SIZE);
  const paginatedBorrowers = filteredBorrowers.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleSearch = (value: string) => { setSearchTerm(value); setCurrentPage(1); };
  const handleStatusFilter = (value: string) => { setStatusFilter(value); setCurrentPage(1); };
  const handleRiskFilter = (value: string) => { setRiskFilter(value); setCurrentPage(1); };

  // Note: Local calculations removed in favor of backend stats call


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-heading">Borrowers</h1>
          <p className="text-sm text-subtle mt-1">Manage borrower profiles, documents, and risk tracking.</p>
        </div>
        <Link
          to="/borrowers/new"
          className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Borrower
        </Link>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-subtle">Total Borrowers</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary-500/10">
              <Users className="w-4 h-4 text-primary-600" />
            </div>
          </div>
          <p className="text-xl font-bold text-heading">
            {statsLoading ? '...' : stats.total}
          </p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-subtle">Active</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-success-500/10">
              <Users className="w-4 h-4 text-success-600" />
            </div>
          </div>
          <p className="text-xl font-bold text-heading">
            {statsLoading ? '...' : stats.active}
          </p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-subtle">Total Pending</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-accent-500/10">
              <Phone className="w-4 h-4 text-accent-600" />
            </div>
          </div>
          <p className="text-xl font-bold text-heading">
            {statsLoading ? '...' : fmt(stats.totalPending)}
          </p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-subtle">High Risk</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-danger-500/10">
              <AlertTriangle className="w-4 h-4 text-danger-600" />
            </div>
          </div>
          <p className="text-xl font-bold text-danger-600">
            {statsLoading ? '...' : stats.highRisk}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-card border border-border rounded-xl p-4 flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input
            type="text"
            placeholder="Search by name, mobile, or borrower code..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-surface flex-1 border border-border rounded-lg text-sm text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-muted shrink-0" />
          <select
            className="bg-surface border border-border rounded-lg text-sm text-heading px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 cursor-pointer"
            value={statusFilter}
            onChange={(e) => handleStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          <select
            className="bg-surface border border-border rounded-lg text-sm text-heading px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 cursor-pointer"
            value={riskFilter}
            onChange={(e) => handleRiskFilter(e.target.value)}
          >
            <option value="All">All Risk</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        {paginatedBorrowers.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No borrowers found"
            description={searchTerm || statusFilter !== 'All' || riskFilter !== 'All' ? 'Try adjusting your search or filters.' : 'Add your first borrower to get started.'}
            action={
              !searchTerm && statusFilter === 'All' && riskFilter === 'All' ? (
                <Link to="/borrowers/new" className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 cursor-pointer">
                  <Plus className="w-4 h-4" /> Add Borrower
                </Link>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-surface/50">
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Borrower</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Mobile</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Location</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider text-center">Loans</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider text-right">Pending</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider text-center">Risk</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider text-center">Status</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginatedBorrowers.map((b) => (
                    <tr key={b._id} className="hover:bg-surface/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="text-sm font-bold text-heading">{b.fullName}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] font-bold text-primary-600 uppercase bg-primary-500/5 px-1.5 py-0.5 rounded border border-primary-500/10">ID: {b.code}</span>
                          <span className="text-[10px] text-muted flex items-center gap-1">
                            · Added by <span className="font-medium text-subtle">{b.createdBy?.name || 'System'}</span>
                            · {new Date(b.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-subtle">{b.mobile}</td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-subtle">{b.city || 'N/A'}</div>
                        <div className="text-xs text-muted">{b.occupation || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-surface text-xs font-bold text-heading">
                          {b.activeLoans || 0}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className={`text-sm font-bold ${(b.pendingAmount || 0) > 0 ? 'text-heading' : 'text-success-600'}`}>
                          {fmt(b.pendingAmount || 0)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Badge variant={riskStyles[b.riskLevel || 'Low'] as 'success' | 'warning' | 'danger'}>
                          {b.riskLevel || 'Low'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Badge variant={b.status === 'Active' ? 'success' : 'default'}>
                          {b.status || 'Active'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link to={`/borrowers/${b._id}`} className="p-1.5 text-subtle hover:text-primary-600 transition-colors rounded-lg hover:bg-primary-500/10 cursor-pointer" title="View Profile">
                            <Eye className="w-4 h-4" />
                          </Link>
                          <Link to={`/borrowers/${b._id}/edit`} className="p-1.5 text-subtle hover:text-accent-600 transition-colors rounded-lg hover:bg-accent-500/10 cursor-pointer" title="Edit">
                            <Edit className="w-4 h-4" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredBorrowers.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </div>
    </div>
  );
}
