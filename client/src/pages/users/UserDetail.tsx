import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, Calendar, Clock, Shield, User, ToggleRight, MapPin, Briefcase } from 'lucide-react';
import { Badge, ConfirmDialog, LoadingSpinner } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { apiClient, API } from '../../api';
import { getPhotoUrl } from '../../utils/photo';

const AVATAR_COLORS = ['bg-primary-600', 'bg-success-600', 'bg-accent-600', 'bg-purple-600', 'bg-blue-600', 'bg-pink-600', 'bg-cyan-600'];

function getInitials(name: string) {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

function getAvatarColor(id: string) {
  const hash = id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

interface UserData {
  _id: string;
  name: string;
  email: string;
  phone: string;
  photo: string | null;
  status: string;
  lastLogin: string | null;
  createdAt: string;
}

export default function UserDetail() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const navigate = useNavigate();
  const { user: authUser, logout } = useAuth();

  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDeactivate, setShowDeactivate] = useState(false);

  const isOwnAccount = authUser?.id === id;

  useEffect(() => {
    if (id) fetchUser();
  }, [id]);

  const fetchUser = async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get(API.USERS.BY_ID(id!));
      setUser(data);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivate = async () => {
    try {
      await apiClient.put(API.USERS.TOGGLE_STATUS(id!));
      toast.success('Your account has been deactivated. You will be logged out.');
      setShowDeactivate(false);
      setTimeout(() => { logout(); navigate('/login'); }, 1500);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to deactivate account.');
    }
  };

  if (loading) return <LoadingSpinner size="lg" label="Loading user..." fullPage />;

  if (!user) {
    return (
      <div className="space-y-6">
        <Link to="/users" className="flex items-center gap-2 text-sm font-medium text-subtle hover:text-heading transition-colors cursor-pointer">
          <ArrowLeft className="w-4 h-4" /> Back to Users
        </Link>
        <div className="bg-card border border-border rounded-xl p-16 text-center">
          <p className="text-sm text-subtle">User not found.</p>
        </div>
      </div>
    );
  }

  const isActive = user.status === 'active';
  const avatarColor = getAvatarColor(user._id);

  return (
    <div className="space-y-6">
      {/* Top */}
      <div className="flex items-center justify-between">
        <Link to="/users" className="flex items-center gap-2 text-sm font-medium text-subtle hover:text-heading transition-colors cursor-pointer">
          <ArrowLeft className="w-4 h-4" /> Back to Users
        </Link>
        {isOwnAccount && isActive && (
          <button onClick={() => setShowDeactivate(true)}
            className="px-4 py-2 bg-danger-500/10 text-danger-600 text-sm font-medium rounded-lg hover:bg-danger-500/20 transition-colors flex items-center gap-2 cursor-pointer">
            <ToggleRight className="w-4 h-4" /> Deactivate My Account
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left — Profile Card */}
        <div className="bg-card border border-border rounded-xl p-6 flex flex-col items-center text-center">
          <div className={`w-20 h-20 rounded-full ${avatarColor} flex items-center justify-center text-white text-xl font-bold mb-4`}>
            {getPhotoUrl(user.photo) ? (
              <img src={getPhotoUrl(user.photo)!} alt={user.name} className="w-full h-full rounded-full object-cover" />
            ) : getInitials(user.name)}
          </div>

          <h1 className="text-lg font-bold text-heading">{user.name}</h1>
          <div className="flex items-center gap-2 mt-2">
            <Badge variant={isActive ? 'success' : 'default'}>{isActive ? 'Active' : 'Inactive'}</Badge>
            {isOwnAccount && <Badge variant="info">You</Badge>}
          </div>

          <div className="w-full mt-5 pt-5 border-t border-border space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="w-4 h-4 text-muted shrink-0" />
              <span className="text-subtle truncate">{user.email}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Phone className="w-4 h-4 text-muted shrink-0" />
              <span className="text-subtle">{user.phone}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="w-4 h-4 text-muted shrink-0" />
              <span className="text-subtle">Joined {new Date(user.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Clock className="w-4 h-4 text-muted shrink-0" />
              <span className="text-subtle">
                {user.lastLogin
                  ? `Last seen ${new Date(user.lastLogin).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}`
                  : 'Never logged in'}
              </span>
            </div>
          </div>

          {isOwnAccount && (
            <Link to="/profile" className="mt-5 w-full px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center gap-2 cursor-pointer">
              Edit My Profile
            </Link>
          )}
        </div>

        {/* Right — Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Account Info */}
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-border">
              <h3 className="text-sm font-semibold text-heading flex items-center gap-2">
                <Shield className="w-4 h-4 text-primary-600" /> Account Information
              </h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {[
                  { label: 'Full Name', value: user.name, icon: User },
                  { label: 'Email Address', value: user.email, icon: Mail },
                  { label: 'Phone Number', value: user.phone, icon: Phone },
                  { label: 'Account Status', value: isActive ? 'Active' : 'Inactive', icon: Shield },
                  { label: 'Member Since', value: new Date(user.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }), icon: Calendar },
                  { label: 'Last Active', value: user.lastLogin ? new Date(user.lastLogin).toLocaleString('en-IN') : 'Never logged in', icon: Clock },
                ].map(row => {
                  const Icon = row.icon;
                  return (
                    <div key={row.label} className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-lg bg-surface flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4 text-muted" />
                      </div>
                      <div>
                        <p className="text-xs text-muted">{row.label}</p>
                        <p className="text-sm font-medium text-heading mt-0.5">{row.value}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Note */}
          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="text-sm font-semibold text-heading mb-3">
              {isOwnAccount ? 'Manage Account' : 'Note'}
            </h3>
            <p className="text-xs text-subtle leading-relaxed">
              {isOwnAccount ? (
                <>You can update your profile and change your password from the <Link to="/profile" className="text-primary-600 hover:text-primary-700 font-medium cursor-pointer">Profile page</Link>. Deactivating your account will log you out immediately and prevent future logins until an admin reactivates it.</>
              ) : (
                'This user can login with their email and password. They can update their own profile and change their password from their Profile page. Only the user themselves can deactivate their account.'
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Deactivate Confirm */}
      <ConfirmDialog open={showDeactivate} onClose={() => setShowDeactivate(false)}
        onConfirm={handleDeactivate}
        title="Deactivate Your Account"
        message="Are you sure you want to deactivate your account? You will be logged out immediately and won't be able to login until an admin reactivates your account."
        confirmLabel="Deactivate & Logout"
        variant="danger" />
    </div>
  );
}
