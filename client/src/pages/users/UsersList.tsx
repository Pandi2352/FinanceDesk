import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Eye, Users, Phone, Mail, ShieldCheck, Calendar } from 'lucide-react';
import { Pagination, EmptyState, Badge, LoadingSpinner } from '../../components/ui';
import { apiClient, API } from '../../api';
import { getPhotoUrl } from '../../utils/photo';

interface UserItem {
  _id: string;
  name: string;
  email: string;
  phone: string;
  photo: string | null;
  status: string;
  lastLogin: string | null;
  createdAt: string;
}

interface Meta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

function getInitials(name: string) {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

const AVATAR_COLORS = ['bg-primary-600', 'bg-success-600', 'bg-accent-600', 'bg-purple-600', 'bg-blue-600', 'bg-pink-600', 'bg-cyan-600'];

function getAvatarColor(id: string) {
  const hash = id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export default function UsersList() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, limit: 10, totalPages: 0, hasNextPage: false, hasPrevPage: false });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = {
        page: currentPage,
        limit: pageSize,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      };
      if (searchTerm) params.search = searchTerm;
      if (statusFilter) params.status = statusFilter;

      const { data } = await apiClient.get(API.USERS.LIST, { params });
      setUsers(data.data);
      setMeta(data.meta);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, searchTerm, statusFilter]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);
  useEffect(() => { setCurrentPage(1); }, [searchTerm, statusFilter, pageSize]);

  // Stats from current page data (lightweight — no extra API call)
  const activeOnPage = users.filter(u => u.status === 'active').length;
  const inactiveOnPage = users.filter(u => u.status === 'inactive').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-heading">Users</h1>
          <p className="text-sm text-subtle mt-1">Manage system users and their access.</p>
        </div>
        <Link to="/users/new" className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 cursor-pointer">
          <Plus className="w-4 h-4" /> Add User
        </Link>
      </div>

      {/* Stats — based on filtered result meta */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-subtle">{searchTerm || statusFilter ? 'Matching' : 'Total'} Users</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary-500/10"><Users className="w-4 h-4 text-primary-600" /></div>
          </div>
          <p className="text-xl font-bold text-heading">{meta.total}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-subtle">Active (this page)</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-success-500/10"><ShieldCheck className="w-4 h-4 text-success-600" /></div>
          </div>
          <p className="text-xl font-bold text-success-600">{activeOnPage}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-subtle">Inactive (this page)</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-subtle/10"><Users className="w-4 h-4 text-subtle" /></div>
          </div>
          <p className="text-xl font-bold text-subtle">{inactiveOnPage}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-card border border-border rounded-xl p-4 flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input type="text" placeholder="Search by name, email, or phone..." value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-surface border border-border rounded-lg text-sm text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors" />
        </div>
        <select className="bg-surface border border-border rounded-lg text-sm text-heading px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
          value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        {loading ? (
          <LoadingSpinner label="Loading users..." />
        ) : users.length === 0 ? (
          <EmptyState icon={Users} title="No users found"
            description={searchTerm || statusFilter ? 'Try adjusting your search.' : 'Create the first user to get started.'}
            action={!searchTerm && !statusFilter ? (
              <Link to="/users/new" className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 cursor-pointer"><Plus className="w-4 h-4" /> Add User</Link>
            ) : undefined} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-surface/50">
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider">User</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Email</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Phone</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider text-center">Status</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Last Login</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Joined</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users.map(user => (
                    <tr key={user._id} className="hover:bg-surface/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-full ${getAvatarColor(user._id)} flex items-center justify-center text-white text-xs font-bold shrink-0`}>
                            {getPhotoUrl(user.photo) ? (
                              <img src={getPhotoUrl(user.photo)!} alt={user.name} className="w-full h-full rounded-full object-cover" />
                            ) : getInitials(user.name)}
                          </div>
                          <span className="text-sm font-semibold text-heading">{user.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-subtle">{user.email}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-subtle">{user.phone}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Badge variant={user.status === 'active' ? 'success' : 'default'}>
                          {user.status === 'active' ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-subtle">
                          {user.lastLogin
                            ? new Date(user.lastLogin).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                            : <span className="text-muted">Never</span>}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-subtle">
                          {new Date(user.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link to={`/users/${user._id}`}
                          className="p-1.5 text-subtle hover:text-primary-600 transition-colors rounded-lg hover:bg-primary-500/10 inline-flex cursor-pointer"
                          title="View Details">
                          <Eye className="w-4 h-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              currentPage={meta.page}
              totalPages={meta.totalPages}
              totalItems={meta.total}
              pageSize={pageSize}
              onPageChange={(page) => setCurrentPage(page)}
              onPageSizeChange={(size) => { setPageSize(size); setCurrentPage(1); }}
            />
          </>
        )}
      </div>
    </div>
  );
}
