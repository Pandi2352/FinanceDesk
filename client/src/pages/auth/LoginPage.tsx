import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, ArrowRight, IndianRupee, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';
import bannerImg from '../../assets/banner1.png';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  // Load remembered email on mount
  useEffect(() => {
    const savedEmail = localStorage.getItem('remembered_email');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  const validate = (): boolean => {
    const errors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Enter a valid email address';
    }

    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validate()) return;

    setLoading(true);
    try {
      await login(email, password, rememberMe);

      // Handle remember me
      if (rememberMe) {
        localStorage.setItem('remembered_email', email);
      } else {
        localStorage.removeItem('remembered_email');
      }

      toast.success('Login successful. Welcome back!');
      navigate('/dashboard');
    } catch (err: any) {
      const status = err?.response?.status;
      const msg = err?.response?.data?.message;

      if (status === 401) {
        setError(msg || 'Invalid email or password.');
      } else if (status === 403) {
        setError('Your account is deactivated. Contact admin.');
      } else if (!err?.response) {
        setError('Unable to connect to server. Please check if the server is running.');
      } else {
        setError(msg || 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Clear field error on change
  const handleEmailChange = (val: string) => {
    setEmail(val);
    if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: undefined }));
    if (error) setError('');
  };

  const handlePasswordChange = (val: string) => {
    setPassword(val);
    if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: undefined }));
    if (error) setError('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative">
      {/* Background Image */}
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${bannerImg})` }} />
      <div className="absolute inset-0 backdrop-blur-[2px] bg-black/20" />

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md mx-4">
        <div className="bg-card/90 backdrop-blur-sm border border-border rounded-2xl shadow-2xl shadow-black/10 overflow-hidden">
          {/* Card Header */}
          <div className="px-8 pt-10 pb-6 text-center">
            <div className="flex items-center justify-center gap-2.5 mb-6">
              <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-600/20">
                <IndianRupee className="w-5 h-5 text-white" strokeWidth={2.5} />
              </div>
              <span className="text-xl font-bold text-heading tracking-wide">FinanceDesk</span>
            </div>
            <h2 className="text-2xl font-bold text-heading">Welcome back</h2>
            <p className="text-sm text-subtle mt-1.5">Sign in to manage your loans and collections</p>
          </div>

          {/* Global Error */}
          {error && (
            <div className="mx-8 mb-4 p-3 bg-danger-500/10 border border-danger-500/20 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-danger-600 shrink-0 mt-0.5" />
              <p className="text-sm text-danger-600 font-medium">{error}</p>
            </div>
          )}

          {/* Form */}
          <form className="px-8 pb-4 space-y-5" onSubmit={handleSubmit} noValidate>
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-heading mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  placeholder="Enter your email"
                  className={`w-full pl-11 pr-4 py-3 bg-surface border rounded-xl text-sm text-heading placeholder:text-muted focus:outline-none focus:ring-2 transition-colors ${
                    fieldErrors.email
                      ? 'border-danger-500 focus:ring-danger-500/20 focus:border-danger-500'
                      : 'border-border focus:ring-primary-500/20 focus:border-primary-500'
                  }`}
                />
              </div>
              {fieldErrors.email && (
                <p className="text-xs text-danger-500 mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {fieldErrors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-heading mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => handlePasswordChange(e.target.value)}
                  placeholder="Enter your password"
                  className={`w-full pl-11 pr-12 py-3 bg-surface border rounded-xl text-sm text-heading placeholder:text-muted focus:outline-none focus:ring-2 transition-colors ${
                    fieldErrors.password
                      ? 'border-danger-500 focus:ring-danger-500/20 focus:border-danger-500'
                      : 'border-border focus:ring-primary-500/20 focus:border-primary-500'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-subtle transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="text-xs text-danger-500 mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {fieldErrors.password}
                </p>
              )}
            </div>

            {/* Remember Me */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="remember"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-border text-primary-600 focus:ring-primary-500/30 accent-primary-600 cursor-pointer"
              />
              <label htmlFor="remember" className="text-sm text-subtle cursor-pointer">Keep me signed in</label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="px-8 py-4 border-t border-border bg-surface/30 text-center">
            <p className="text-xs text-muted">FinanceDesk v1.0 — Secure loan management</p>
          </div>
        </div>
      </div>
    </div>
  );
}
