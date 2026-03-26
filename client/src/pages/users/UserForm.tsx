import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, User, Mail, Phone, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useToast } from '../../components/ui/Toast';
import { apiClient, API } from '../../api';

interface FieldErrors {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
}

export default function UserForm() {
  const navigate = useNavigate();
  const toast = useToast();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof FieldErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = (): boolean => {
    const errs: FieldErrors = {};

    if (!formData.name.trim()) errs.name = 'Full name is required';
    else if (formData.name.trim().length < 2) errs.name = 'Name must be at least 2 characters';

    if (!formData.email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errs.email = 'Enter a valid email address';

    if (!formData.phone.trim()) errs.phone = 'Phone number is required';
    else if (!/^\d{10}$/.test(formData.phone)) errs.phone = 'Enter a valid 10-digit phone number';

    if (!formData.password) errs.password = 'Password is required';
    else if (formData.password.length < 6) errs.password = 'Password must be at least 6 characters';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await apiClient.post(API.USERS.CREATE, formData);
      toast.success(`User "${formData.name}" created successfully.`);
      navigate('/users');
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Failed to create user.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const inputBase = 'w-full px-4 py-2.5 bg-surface border rounded-lg text-sm text-heading placeholder:text-muted focus:outline-none focus:ring-2 transition-colors';
  const inputOk = 'border-border focus:ring-primary-500/20 focus:border-primary-500';
  const inputErr = 'border-danger-500 focus:ring-danger-500/20 focus:border-danger-500';

  const fieldClass = (field: keyof FieldErrors) => `${inputBase} ${errors[field] ? inputErr : inputOk}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/users" className="p-2 border border-border rounded-lg hover:bg-surface transition-colors cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-muted" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-heading">Create New User</h1>
          <p className="text-sm text-subtle mt-1">Add a user who can login and use the system.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form — takes 2 columns */}
        <div className="lg:col-span-2">
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <form onSubmit={handleSubmit} noValidate>
              <div className="p-6 space-y-6">
                <h3 className="text-lg font-semibold text-heading border-b border-border pb-2 flex items-center gap-2">
                  <User className="w-5 h-5 text-primary-600" /> User Details
                </h3>

                {/* Name */}
                <div className="space-y-1.5">
                  <label htmlFor="name" className="block text-sm font-medium text-heading">Full Name <span className="text-danger-500">*</span></label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                    <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} className={`${fieldClass('name')} pl-11`} placeholder="e.g. Ravi Kumar" />
                  </div>
                  {errors.name && <p className="text-xs text-danger-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.name}</p>}
                </div>

                {/* Email + Phone */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label htmlFor="email" className="block text-sm font-medium text-heading">Email <span className="text-danger-500">*</span></label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                      <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} className={`${fieldClass('email')} pl-11`} placeholder="ravi@financedesk.com" />
                    </div>
                    {errors.email && <p className="text-xs text-danger-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.email}</p>}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="phone" className="block text-sm font-medium text-heading">Phone Number <span className="text-danger-500">*</span></label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                      <input type="tel" id="phone" name="phone" maxLength={10} value={formData.phone} onChange={handleChange} className={`${fieldClass('phone')} pl-11`} placeholder="9876543210" />
                    </div>
                    {errors.phone && <p className="text-xs text-danger-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.phone}</p>}
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-1.5">
                  <label htmlFor="password" className="block text-sm font-medium text-heading">Password <span className="text-danger-500">*</span></label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                    <input type={showPassword ? 'text' : 'password'} id="password" name="password" value={formData.password} onChange={handleChange} className={`${fieldClass('password')} pl-11 pr-12`} placeholder="Min 6 characters" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-subtle transition-colors cursor-pointer">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password ? (
                    <p className="text-xs text-danger-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.password}</p>
                  ) : (
                    <p className="text-[11px] text-muted">This user will use this password to login. They can change it later.</p>
                  )}
                </div>
              </div>

              <div className="px-6 py-4 border-t border-border bg-surface/30 flex items-center justify-end gap-3">
                <Link to="/users" className="px-4 py-2 bg-surface border border-border text-heading text-sm font-medium rounded-lg hover:bg-surface/80 transition-colors cursor-pointer">Cancel</Link>
                <button type="submit" disabled={loading} className="px-6 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                  {loading ? (
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                  ) : <Save className="w-4 h-4" />}
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Info Panel — takes 1 column */}
        <div className="space-y-6">
          <div className="bg-card border border-border rounded-xl p-6">
            <h4 className="text-sm font-semibold text-heading mb-3">How it works</h4>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-primary-500/10 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-[10px] font-bold text-primary-600">1</span>
                </div>
                <p className="text-xs text-subtle">Create the user with name, email, phone, and password</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-primary-500/10 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-[10px] font-bold text-primary-600">2</span>
                </div>
                <p className="text-xs text-subtle">Share the login credentials with the user</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-primary-500/10 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-[10px] font-bold text-primary-600">3</span>
                </div>
                <p className="text-xs text-subtle">They login and can update their profile & password</p>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <h4 className="text-sm font-semibold text-heading mb-3">Required Fields</h4>
            <div className="space-y-2">
              {[
                { field: 'Full Name', rule: 'Min 2 characters' },
                { field: 'Email', rule: 'Valid email format' },
                { field: 'Phone', rule: '10-digit number' },
                { field: 'Password', rule: 'Min 6 characters' },
              ].map(r => (
                <div key={r.field} className="flex items-center justify-between text-xs">
                  <span className="text-heading font-medium">{r.field}</span>
                  <span className="text-muted">{r.rule}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
