import { useState, useRef, useMemo } from 'react';
import {
  User, Mail, Phone, Camera, Save, Lock, Eye, EyeOff, Shield, Check, X,
} from 'lucide-react';
import { useToast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { apiClient, API } from '../../api';
import { getPhotoUrl } from '../../utils/photo';

const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'One uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'One number', test: (p: string) => /\d/.test(p) },
  { label: 'One special character', test: (p: string) => /[!@#$%^&*(),.?":{}|<>]/.test(p) },
];

export default function ProfilePage() {
  const toast = useToast();
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    role: 'Owner',
  });

  const [photoPreview, setPhotoPreview] = useState<string | null>(getPhotoUrl(user?.photo));
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [activeTab, setActiveTab] = useState<'profile' | 'security'>('profile');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const strength = useMemo(() => PASSWORD_RULES.filter(r => r.test(passwordData.newPassword)).length, [passwordData.newPassword]);
  const strengthLabel = strength === 0 ? '' : strength <= 1 ? 'Weak' : strength <= 2 ? 'Fair' : strength <= 3 ? 'Good' : 'Strong';
  const strengthColor = strength <= 1 ? 'bg-danger-500' : strength <= 2 ? 'bg-accent-500' : strength <= 3 ? 'bg-primary-500' : 'bg-success-500';
  const passwordsMatch = passwordData.confirmPassword.length > 0 && passwordData.newPassword === passwordData.confirmPassword;
  const passwordsMismatch = passwordData.confirmPassword.length > 0 && passwordData.newPassword !== passwordData.confirmPassword;

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Photo must be less than 5MB.'); return; }
    if (!file.type.startsWith('image/')) { toast.error('Please select an image file.'); return; }
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setPhotoPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handlePhotoUpload = async () => {
    if (!selectedFile || !user) return;
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append('file', selectedFile);
      const { data } = await apiClient.post(API.USERS.UPLOAD_PHOTO(user.id), fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      updateUser({ photo: data.photo });
      setPhotoPreview(getPhotoUrl(data.photo));
      setSelectedFile(null);
      toast.success('Profile photo updated.');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to upload photo.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handlePhotoRemove = async () => {
    if (!user) return;
    try {
      await apiClient.put(API.USERS.UPDATE(user.id), { photo: null });
      updateUser({ photo: null });
      setPhotoPreview(null);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      toast.success('Profile photo removed.');
    } catch { toast.error('Failed to remove photo.'); }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!user) return;
      await apiClient.put(API.USERS.UPDATE(user.id), { name: profileData.name, email: profileData.email, phone: profileData.phone });
      updateUser({ name: profileData.name, email: profileData.email, phone: profileData.phone });
      toast.success('Profile updated successfully.');
    } catch (err: any) { toast.error(err?.response?.data?.message || 'Failed to update profile.'); }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordsMismatch) { toast.error('Passwords do not match.'); return; }
    if (strength < 3) { toast.warning('Please choose a stronger password.'); return; }
    try {
      if (!user) return;
      await apiClient.put(API.USERS.CHANGE_PASSWORD(user.id), { currentPassword: passwordData.currentPassword, newPassword: passwordData.newPassword });
      toast.success('Password changed successfully.');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) { toast.error(err?.response?.data?.message || 'Failed to change password.'); }
  };

  const inputClass = 'w-full px-4 py-2.5 bg-surface border border-border rounded-lg text-sm text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors';

  const initials = user?.name ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : 'U';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-heading">My Profile</h1>
        <p className="text-sm text-subtle mt-1">Manage your account settings and preferences.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left — Avatar Card */}
        <div className="bg-card border border-border rounded-xl p-6 flex flex-col items-center text-center">
          <div className="relative group">
            <div className="w-24 h-24 rounded-full bg-primary-600/10 border-2 border-primary-500/20 flex items-center justify-center overflow-hidden">
              {photoPreview ? (
                <img src={photoPreview} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl font-bold text-primary-600">{initials}</span>
              )}
            </div>
            <button onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-primary-700 transition-colors border-2 border-card cursor-pointer">
              <Camera className="w-3.5 h-3.5" />
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
          </div>

          <h2 className="text-lg font-bold text-heading mt-4">{profileData.name}</h2>
          <p className="text-sm text-subtle">{profileData.email}</p>
          <span className="mt-2 px-2.5 py-1 text-[10px] font-semibold rounded-lg uppercase tracking-wider bg-primary-500/10 text-primary-600 border border-primary-500/20">
            {profileData.role}
          </span>

          {(selectedFile || photoPreview) && (
            <div className="mt-5 pt-5 border-t border-border w-full space-y-2">
              {selectedFile && (
                <button onClick={handlePhotoUpload} disabled={uploadingPhoto}
                  className="w-full px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50">
                  {uploadingPhoto ? (
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                  ) : <Save className="w-4 h-4" />}
                  Save Photo
                </button>
              )}
              <button onClick={handlePhotoRemove}
                className="w-full px-4 py-2 bg-surface border border-border text-heading text-sm font-medium rounded-lg hover:bg-surface/80 transition-colors cursor-pointer">
                Remove Photo
              </button>
              <p className="text-[10px] text-muted text-center">Max 5MB, JPG/PNG</p>
            </div>
          )}
        </div>

        {/* Right — Tabs + Forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tabs */}
          <div className="border-b border-border">
            <div className="flex items-center gap-6">
              {([
                { id: 'profile' as const, label: 'Profile', icon: User },
                { id: 'security' as const, label: 'Security', icon: Shield },
              ]).map(tab => {
                const Icon = tab.icon;
                return (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                    className={`pb-3 text-sm font-semibold transition-colors relative flex items-center gap-2 cursor-pointer ${activeTab === tab.id ? 'text-primary-600' : 'text-subtle hover:text-heading'}`}>
                    <Icon className="w-4 h-4" />
                    {tab.label}
                    {activeTab === tab.id && <span className="absolute left-0 right-0 bottom-0 h-0.5 bg-primary-600 rounded-t-full" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <form onSubmit={handleProfileSubmit}>
                <div className="p-6 space-y-6">
                  <h3 className="text-lg font-semibold text-heading border-b border-border pb-2">Personal Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label htmlFor="name" className="block text-sm font-medium text-heading">Full Name <span className="text-danger-500">*</span></label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                        <input type="text" id="name" name="name" required value={profileData.name} onChange={e => setProfileData(p => ({ ...p, name: e.target.value }))} className={`${inputClass} pl-11`} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="email" className="block text-sm font-medium text-heading">Email <span className="text-danger-500">*</span></label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                        <input type="email" id="email" name="email" required value={profileData.email} onChange={e => setProfileData(p => ({ ...p, email: e.target.value }))} className={`${inputClass} pl-11`} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="phone" className="block text-sm font-medium text-heading">Phone Number</label>
                      <div className="relative">
                        <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                        <input type="tel" id="phone" name="phone" value={profileData.phone} onChange={e => setProfileData(p => ({ ...p, phone: e.target.value }))} className={`${inputClass} pl-11`} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-heading">Role</label>
                      <div className="px-4 py-2.5 bg-surface/50 border border-border rounded-lg text-sm text-subtle">
                        {profileData.role} <span className="text-xs text-muted ml-1">(Cannot be changed)</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="px-6 py-4 border-t border-border bg-surface/30 flex items-center justify-end">
                  <button type="submit" className="px-6 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 cursor-pointer">
                    <Save className="w-4 h-4" /> Save Changes
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <form onSubmit={handlePasswordSubmit}>
                <div className="p-6 space-y-6">
                  <h3 className="text-lg font-semibold text-heading border-b border-border pb-2">Change Password</h3>

                  <div className="space-y-2">
                    <label htmlFor="currentPassword" className="block text-sm font-medium text-heading">Current Password <span className="text-danger-500">*</span></label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                      <input type={showCurrentPassword ? 'text' : 'password'} id="currentPassword" name="currentPassword" required value={passwordData.currentPassword}
                        onChange={e => setPasswordData(p => ({ ...p, currentPassword: e.target.value }))} className={`${inputClass} pl-11 pr-12`} placeholder="Enter current password" />
                      <button type="button" onClick={() => setShowCurrentPassword(!showCurrentPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-subtle transition-colors cursor-pointer">
                        {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="newPassword" className="block text-sm font-medium text-heading">New Password <span className="text-danger-500">*</span></label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                      <input type={showNewPassword ? 'text' : 'password'} id="newPassword" name="newPassword" required value={passwordData.newPassword}
                        onChange={e => setPasswordData(p => ({ ...p, newPassword: e.target.value }))} className={`${inputClass} pl-11 pr-12`} placeholder="Enter new password" />
                      <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-subtle transition-colors cursor-pointer">
                        {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {passwordData.newPassword.length > 0 && (
                      <div className="mt-3 space-y-2.5">
                        <div className="flex items-center gap-2">
                          <div className="flex gap-1 flex-1">
                            {Array.from({ length: 4 }).map((_, i) => (
                              <div key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i < strength ? strengthColor : 'bg-border'}`} />
                            ))}
                          </div>
                          <span className={`text-[11px] font-semibold ${strength <= 1 ? 'text-danger-500' : strength <= 2 ? 'text-accent-600' : strength <= 3 ? 'text-primary-600' : 'text-success-600'}`}>{strengthLabel}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {PASSWORD_RULES.map(rule => {
                            const passed = rule.test(passwordData.newPassword);
                            return (
                              <div key={rule.label} className="flex items-center gap-1.5">
                                {passed ? <Check className="w-3 h-3 text-success-600 shrink-0" /> : <X className="w-3 h-3 text-muted shrink-0" />}
                                <span className={`text-[11px] ${passed ? 'text-success-600' : 'text-muted'}`}>{rule.label}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-heading">Confirm New Password <span className="text-danger-500">*</span></label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                      <input type={showNewPassword ? 'text' : 'password'} id="confirmPassword" name="confirmPassword" required value={passwordData.confirmPassword}
                        onChange={e => setPasswordData(p => ({ ...p, confirmPassword: e.target.value }))}
                        className={`${inputClass} pl-11 pr-12 ${passwordsMismatch ? 'border-danger-500' : passwordsMatch ? 'border-success-500' : ''}`} placeholder="Re-enter new password" />
                      {passwordsMatch && <Check className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-success-600" />}
                      {passwordsMismatch && <X className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-danger-500" />}
                    </div>
                    {passwordsMismatch && <p className="text-xs text-danger-500">Passwords don't match</p>}
                  </div>
                </div>
                <div className="px-6 py-4 border-t border-border bg-surface/30 flex items-center justify-end gap-3">
                  <button type="button" onClick={() => setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })}
                    className="px-4 py-2 bg-surface border border-border text-heading text-sm font-medium rounded-lg hover:bg-surface/80 transition-colors cursor-pointer">Cancel</button>
                  <button type="submit" disabled={!passwordData.currentPassword || !passwordsMatch || strength < 3}
                    className="px-6 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
                    <Lock className="w-4 h-4" /> Change Password
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
