import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Search, ChevronDown, User, LogOut, Settings, Calculator } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getPhotoUrl } from '../../utils/photo';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <header className="h-14 bg-card border-b border-border flex items-center justify-between px-6 sticky top-0 z-20">
      {/* Search */}
      <div className="relative w-72 group">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted group-hover:text-primary-500 transition-colors" />
        <input
          type="text"
          readOnly
          onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))}
          placeholder="Search... (Ctrl+K)"
          className="w-full pl-9 pr-4 py-1.5 bg-surface border border-border rounded-lg text-sm text-heading placeholder:text-muted focus:outline-none hover:border-primary-500/50 transition-all cursor-pointer"
        />
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* Loan Calculator — High Attraction */}
        <Link 
          to="/calculator" 
          className="group relative flex items-center gap-2.5 px-4 py-2 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-full transition-all duration-300 hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] hover:scale-[1.05] cursor-pointer overflow-hidden"
        >
          {/* Subtle pulse animation */}
          <div className="absolute inset-0 bg-white/20 animate-pulse opacity-0 group-hover:opacity-100 transition-opacity" />
          
          <div className="w-5 h-5 rounded-md bg-white/20 flex items-center justify-center group-hover:rotate-[15deg] transition-transform">
            <Calculator className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-xs font-bold tracking-tight">Loan Calculator</span>
          
          {/* Sparkle effect */}
          <div className="absolute -right-1 -top-1 w-3 h-3 bg-accent-400 rotate-45 rounded-sm animate-bounce opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>

        {/* Notifications */}
        <button className="relative p-2 rounded-lg hover:bg-surface transition-colors cursor-pointer group">
          <Bell className="w-[18px] h-[18px] text-subtle group-hover:text-primary-600 transition-colors" />
          <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-danger-500 rounded-full border border-white" />
        </button>

        {/* User Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-surface transition-colors cursor-pointer"
          >
            <div className="w-7 h-7 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs font-semibold">
              {getPhotoUrl(user?.photo) ? (
                <img src={getPhotoUrl(user?.photo)!} alt={user?.name} className="w-full h-full rounded-full object-cover" />
              ) : initials}
            </div>
            <span className="text-sm font-medium text-heading">{user?.name || 'User'}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-muted transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
          </button>

          {showDropdown && (
            <div className="absolute right-0 mt-2 w-48 bg-card border border-border rounded-xl shadow-lg overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-border">
                <p className="text-sm font-semibold text-heading">{user?.name}</p>
                <p className="text-xs text-muted">{user?.email}</p>
              </div>
              <div className="py-1">
                <Link to="/profile" onClick={() => setShowDropdown(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-heading hover:bg-surface transition-colors cursor-pointer">
                  <User className="w-4 h-4 text-muted" /> My Profile
                </Link>
                <Link to="/profile" onClick={() => setShowDropdown(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-heading hover:bg-surface transition-colors cursor-pointer">
                  <Settings className="w-4 h-4 text-muted" /> Settings
                </Link>
              </div>
              <div className="border-t border-border py-1">
                <button onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-danger-600 hover:bg-danger-500/5 transition-colors cursor-pointer">
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
