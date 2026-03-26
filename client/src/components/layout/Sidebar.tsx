import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  Receipt,
  BarChart3,
  LogOut,
  IndianRupee,
  ChevronLeft,
  Wallet,
  Calculator,
  UserCog,
  ClipboardList,
  Brain,
  ShieldAlert,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useSidebar } from '../../hooks/useSidebar';
import { useAuth } from '../../context/AuthContext';
import { getPhotoUrl } from '../../utils/photo';

interface NavigationItem {
  name: string;
  path: string;
  icon: LucideIcon;
  badge?: string;
  count?: number;
}

interface NavigationGroup {
  group: string;
  items: NavigationItem[];
}

const navigationGroups: NavigationGroup[] = [
  {
    group: 'Overview',
    items: [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    group: 'Management',
    items: [
      { name: 'Collections', path: '/collections', icon: ClipboardList },
      { name: 'Borrowers', path: '/borrowers', icon: Users },
      { name: 'Loans', path: '/loans', icon: FileText },
      { name: 'Payments', path: '/payments', icon: Wallet },
      { name: 'Recovery', path: '/recovery', icon: ShieldAlert },
    ],
  },
  {
    group: 'Finance',
    items: [
      { name: 'Expenses', path: '/expenses', icon: Receipt },
      { name: 'Reports', path: '/reports', icon: BarChart3 },
      { name: 'Intelligence', path: '/intelligence', icon: Brain },
    ],
  },
  {
    group: 'System',
    items: [
      { name: 'Users', path: '/users', icon: UserCog },
    ],
  },
];

export default function Sidebar() {
  const { collapsed, toggle } = useSidebar();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };
  const initials = user?.name ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : 'U';

  return (
    <aside
      className={`fixed left-0 top-0 bottom-0 bg-[#0a0f1c] flex flex-col z-30 border-r border-white/5 transition-all duration-300 ${
        collapsed ? 'w-[72px]' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className={`flex items-center h-16 border-b border-white/5 shrink-0 ${collapsed ? 'justify-center px-2' : 'justify-between px-4'}`}>
        {collapsed ? (
          <button
            onClick={toggle}
            className="w-8 h-8 shrink-0 bg-primary-600 flex items-center justify-center rounded-lg hover:bg-primary-500 transition-colors"
            title="Expand sidebar"
          >
            <IndianRupee className="w-4 h-4 text-white" strokeWidth={2.5} />
          </button>
        ) : (
          <>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 shrink-0 bg-primary-600 flex items-center justify-center rounded-lg">
                <IndianRupee className="w-4 h-4 text-white" strokeWidth={2.5} />
              </div>
              <span className="text-base font-bold text-white tracking-wide whitespace-nowrap">
                FinanceDesk
              </span>
            </div>
            <button
              onClick={toggle}
              className="text-sidebar-text hover:text-white transition-colors p-1 shrink-0"
              title="Collapse sidebar"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {/* Navigation */}
      <nav className={`flex-1 overflow-y-auto sidebar-scroll py-2 px-3 ${collapsed ? 'space-y-3' : 'space-y-5'}`}>
        {navigationGroups.map((group, idx) => (
          <div key={idx}>
            {!collapsed && (
              <h4 className="px-3 mb-2 text-[10px] font-semibold text-sidebar-text/40 uppercase tracking-[0.15em]">
                {group.group}
              </h4>
            )}
            {collapsed && idx > 0 && (
              <div className="border-t border-white/5 mb-2" />
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  title={collapsed ? item.name : undefined}
                  className={({ isActive }) =>
                    `flex items-center ${collapsed ? 'justify-center' : 'justify-between'} ${
                      collapsed ? 'px-0 py-2.5' : 'px-3 py-2'
                    } text-[13px] font-medium rounded-lg transition-all duration-150 relative ${
                      isActive
                        ? 'bg-primary-600/15 text-white'
                        : 'text-sidebar-text hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div className={`flex items-center ${collapsed ? '' : 'gap-3'}`}>
                        <item.icon
                          className={`w-[18px] h-[18px] shrink-0 ${isActive ? 'opacity-100' : 'opacity-75'}`}
                          strokeWidth={2}
                        />
                        {!collapsed && <span>{item.name}</span>}
                      </div>
                      {!collapsed && item.badge && (
                        <span className="px-1.5 py-px bg-accent-500/20 text-accent-400 text-[9px] font-bold tracking-wider uppercase rounded shrink-0">
                          {item.badge}
                        </span>
                      )}
                      {!collapsed && item.count !== undefined && (
                        <span className="w-5 h-5 flex items-center justify-center bg-white/5 text-sidebar-text text-[10px] font-semibold rounded shrink-0">
                          {item.count}
                        </span>
                      )}
                      {collapsed && item.badge && (
                        <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-accent-500 rounded-full" />
                      )}
                      {collapsed && item.count !== undefined && (
                        <span className="absolute -top-0.5 -right-0.5 w-4 h-4 flex items-center justify-center bg-primary-600 text-white text-[8px] font-bold rounded-full">
                          {item.count}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Pro Banner - hidden when collapsed */}
      {!collapsed && (
        <div className="mx-3 mb-3 p-3 bg-primary-900/30 border border-primary-800/40 rounded-lg relative overflow-hidden group hover:border-primary-600/40 transition-colors shrink-0">
          <h5 className="text-xs font-bold text-white mb-1 tracking-wide uppercase relative">Business</h5>
          <p className="text-[11px] text-sidebar-text leading-relaxed mb-2 pr-6 relative">
            Manage your daily collections.
          </p>
        </div>
      )}
      {collapsed && (
        <div className="mx-3 mb-3 shrink-0">
          <button
            className="w-full flex items-center justify-center py-2 bg-primary-900/30 border border-primary-800/40 rounded-lg hover:border-primary-600/40 transition-colors"
            title="Business"
          >
            < IndianRupee className="w-4 h-4 text-primary-400" />
          </button>
        </div>
      )}

      {/* User & Footer */}
      <div className="border-t border-white/5 px-3 py-3 shrink-0">
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'}`}>
          <div className={`flex items-center ${collapsed ? '' : 'gap-2.5'}`}>
            <div className="w-8 h-8 shrink-0 bg-surface rounded-full flex items-center justify-center overflow-hidden">
              {getPhotoUrl(user?.photo) ? (
                <img src={getPhotoUrl(user?.photo)!} alt={user?.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-xs font-bold text-heading">{initials}</span>
              )}
            </div>
            {!collapsed && (
               <div className="flex flex-col">
                <span className="text-sm font-semibold text-white leading-tight">{user?.name || 'User'}</span>
                <span className="text-[10px] text-sidebar-text">{user?.email || ''}</span>
              </div>
            )}
          </div>
          {!collapsed && (
            <button onClick={handleLogout} className="text-sidebar-text hover:text-danger-400 transition-colors p-1.5 hover:bg-danger-400/10 rounded-lg shrink-0 cursor-pointer" title="Sign Out">
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
        {!collapsed && (
          <div className="flex items-center gap-4 text-sidebar-text/40 text-[10px] tracking-wide uppercase font-semibold justify-center mt-3 pt-3 border-t border-white/5">
            <span>FinanceDesk v1.0</span>
          </div>
        )}
      </div>
    </aside>
  );
}
