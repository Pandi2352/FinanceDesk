import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Filter,
  Plus,
  Edit,
  Trash2,
  IndianRupee,
  Calendar,
  TrendingDown,
  Building,
  Fuel,
  Users,
  Phone,
  Car,
  Scale,
  MoreHorizontal,
  Receipt,
  Loader2,
} from 'lucide-react';
import { Pagination, EmptyState, ConfirmDialog } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import apiClient from '../../api/client';
import API from '../../api/endpoints';

type ExpenseCategory = 'office_rent' | 'fuel' | 'salary' | 'phone' | 'travel' | 'legal' | 'other';

interface Expense {
  _id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  notes: string;
}

const categoryConfig: Record<ExpenseCategory, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  office_rent: { label: 'Office Rent', icon: Building, color: 'text-blue-600', bg: 'bg-blue-500/10' },
  fuel: { label: 'Fuel', icon: Fuel, color: 'text-amber-600', bg: 'bg-amber-500/10' },
  salary: { label: 'Salary', icon: Users, color: 'text-purple-600', bg: 'bg-purple-500/10' },
  phone: { label: 'Phone', icon: Phone, color: 'text-green-600', bg: 'bg-green-500/10' },
  travel: { label: 'Travel', icon: Car, color: 'text-cyan-600', bg: 'bg-cyan-500/10' },
  legal: { label: 'Legal', icon: Scale, color: 'text-red-600', bg: 'bg-red-500/10' },
  other: { label: 'Other', icon: MoreHorizontal, color: 'text-subtle', bg: 'bg-subtle/10' },
};

function fmt(v: number) {
  return `₹${v.toLocaleString('en-IN')}`;
}

const PAGE_SIZE = 10;

export default function ExpensesList() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [stats, setStats] = useState({ total: 0, thisMonth: 0, categoryTotals: {} as any });
  const toast = useToast();

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get(API.EXPENSES.LIST, {
        params: { category: categoryFilter, fromDate, toDate }
      });
      setExpenses(res.data);
      
      const statsRes = await apiClient.get(API.EXPENSES.STATS);
      setStats(statsRes.data);
    } catch (err) {
      toast.error('Failed to fetch expenses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, [categoryFilter, fromDate, toDate]);

  const filteredExpenses = useMemo(() => expenses.filter((exp) => {
    const matchesSearch = exp.title.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  }), [searchTerm, expenses]);

  const totalPages = Math.ceil(filteredExpenses.length / PAGE_SIZE);
  const paginatedExpenses = filteredExpenses.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await apiClient.delete(API.EXPENSES.BY_ID(deleteConfirm));
      toast.success('Expense deleted successfully.');
      fetchExpenses();
    } catch (err) {
      toast.error('Failed to delete expense');
    } finally {
      setDeleteConfirm(null);
    }
  };

  if (loading && expenses.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  const topCategory = Object.entries(stats.categoryTotals).sort((a: any, b: any) => b[1] - a[1])[0];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-heading">Expenses</h1>
          <p className="text-sm text-subtle mt-1">Track and manage business expenses.</p>
        </div>
        <Link
          to="/expenses/new"
          className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Expense
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-subtle">This Month</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-danger-500/10">
              <TrendingDown className="w-4 h-4 text-danger-600" />
            </div>
          </div>
          <p className="text-xl font-bold text-heading">{fmt(stats.thisMonth)}</p>
          <p className="text-xs text-muted mt-1">{new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-subtle">Total Expenses</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-accent-500/10">
              <IndianRupee className="w-4 h-4 text-accent-600" />
            </div>
          </div>
          <p className="text-xl font-bold text-heading">{fmt(stats.total)}</p>
          <p className="text-xs text-muted mt-1">{expenses.length} entries</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-subtle">Top Category</span>
            {topCategory && (() => {
              const catKey = topCategory[0] as ExpenseCategory;
              const config = categoryConfig[catKey];
              if (!config) return null;
              const Icon = config.icon;
              return (
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${config.bg}`}>
                  <Icon className={`w-4 h-4 ${config.color}`} />
                </div>
              );
            })()}
          </div>
          <p className="text-xl font-bold text-heading">
            {topCategory ? categoryConfig[topCategory[0] as ExpenseCategory]?.label || 'Other' : '—'}
          </p>
          <p className="text-xs text-muted mt-1">{topCategory ? fmt(topCategory[1] as number) : ''}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-subtle">Categories</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary-500/10">
              <Calendar className="w-4 h-4 text-primary-600" />
            </div>
          </div>
          <p className="text-xl font-bold text-heading">{Object.keys(stats.categoryTotals).length}</p>
          <p className="text-xs text-muted mt-1">expense types used</p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-4">
        <h3 className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">Category Breakdown</h3>
        <div className="flex flex-wrap gap-2">
          {Object.entries(stats.categoryTotals)
            .sort((a: any, b: any) => b[1] - a[1])
            .map(([cat, total]) => {
              const config = categoryConfig[cat as ExpenseCategory];
              if (!config) return null;
              const Icon = config.icon;
              return (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(categoryFilter === cat ? 'All' : cat)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-all ${
                    categoryFilter === cat
                      ? 'border-primary-500 bg-primary-500/5 ring-1 ring-primary-500/20'
                      : 'border-border hover:border-primary-500/30'
                  }`}
                >
                  <div className={`w-6 h-6 rounded flex items-center justify-center ${config.bg}`}>
                    <Icon className={`w-3.5 h-3.5 ${config.color}`} />
                  </div>
                  <span className="font-medium text-heading">{config.label}</span>
                  <span className="text-xs text-muted">{fmt(total as number)}</span>
                </button>
              );
            })}
          {categoryFilter !== 'All' && (
            <button
              onClick={() => setCategoryFilter('All')}
              className="text-xs font-medium text-primary-600 hover:text-primary-700 px-3 py-2"
            >
              Clear filter
            </button>
          )}
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-4 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="text"
              placeholder="Search expenses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-surface border border-border rounded-lg text-sm text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors"
            />
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
            <Filter className="w-4 h-4 text-muted shrink-0 hidden sm:block" />
            <select
              className="bg-surface border border-border rounded-lg text-sm text-heading px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              value={categoryFilter}
              onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
            >
              <option value="All">All Categories</option>
              {Object.entries(categoryConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <Calendar className="w-4 h-4 text-muted shrink-0" />
          <span className="text-xs font-medium text-subtle">Date Range:</span>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => { setFromDate(e.target.value); setCurrentPage(1); }}
            className="bg-surface border border-border rounded-lg text-sm text-heading px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
          />
          <span className="text-xs text-muted">to</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => { setToDate(e.target.value); setCurrentPage(1); }}
            className="bg-surface border border-border rounded-lg text-sm text-heading px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
          />
          {(fromDate || toDate) && (
            <button
              onClick={() => { setFromDate(''); setToDate(''); setCurrentPage(1); }}
              className="text-xs font-medium text-primary-600 hover:text-primary-700"
            >
              Clear dates
            </button>
          )}
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        {paginatedExpenses.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="No expenses found"
            description={searchTerm || categoryFilter !== 'All' ? 'Try adjusting your search or filters.' : 'Add your first expense to start tracking.'}
            action={
              !searchTerm && categoryFilter === 'All' ? (
                <Link to="/expenses/new" className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add Expense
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
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Title</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Category</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider text-right">Amount</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginatedExpenses.map((expense) => {
                    const config = categoryConfig[expense.category] || categoryConfig.other;
                    const Icon = config.icon;
                    return (
                      <tr key={expense._id} className="hover:bg-surface/30 transition-colors">
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-heading">
                            {new Date(expense.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-heading">{expense.title}</div>
                          {expense.notes && <div className="text-xs text-muted mt-0.5">{expense.notes}</div>}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${config.bg}`}>
                              <Icon className={`w-3.5 h-3.5 ${config.color}`} />
                            </div>
                            <span className="text-sm font-medium text-heading">{config.label}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="text-sm font-bold text-danger-600">-{fmt(expense.amount)}</span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Link
                              to={`/expenses/${expense._id}/edit`}
                              className="p-1.5 text-subtle hover:text-accent-600 transition-colors rounded-lg hover:bg-accent-500/10"
                              title="Edit"
                            >
                              <Edit className="w-4 h-4" />
                            </Link>
                            <button
                              onClick={() => setDeleteConfirm(expense._id)}
                              className="p-1.5 text-subtle hover:text-danger-600 transition-colors rounded-lg hover:bg-danger-500/10"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredExpenses.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </div>

      <ConfirmDialog
        open={deleteConfirm !== null}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title="Delete Expense"
        message="Are you sure you want to delete this expense? This action cannot be undone."
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}
