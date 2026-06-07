import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  User, 
  Mail, 
  Lock, 
  CheckCircle2, 
  AlertCircle,
  ShieldCheck,
  Calendar
} from 'lucide-react';

const Profile = () => {
  const { user, updateProfile, error, loading } = useAuth();
  
  // Form values
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Status alerts
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [updating, setUpdating] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSuccessMsg('');
    setUpdating(true);

    if (!name.trim() || !email.trim()) {
      setFormError('Name and Email fields cannot be blank');
      setUpdating(false);
      return;
    }

    const payload = { name, email };

    if (password) {
      if (password !== confirmPassword) {
        setFormError('New passwords do not match');
        setUpdating(false);
        return;
      }
      if (password.length < 6) {
        setFormError('New password must be at least 6 characters long');
        setUpdating(false);
        return;
      }
      payload.password = password;
    }

    const res = await updateProfile(payload);
    if (res.success) {
      setSuccessMsg('Your user profile has been successfully updated.');
      setPassword('');
      setConfirmPassword('');
    } else {
      setFormError(res.message || 'Failed to update profile details.');
    }
    setUpdating(false);
  };

  // Format creation date
  const memberSince = user?.createdAt 
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : 'Recently';

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="p-6 glass-panel glow-indigo rounded-2xl">
        <h2 className="text-xl font-black text-slate-800 dark:text-white">Account Settings</h2>
        <p className="text-xs text-slate-400 font-medium mt-1">Manage display name, credentials, and password policies.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Profile Stats Widget */}
        <div className="glass-panel p-6 rounded-2xl glow-indigo border border-slate-200/20 dark:border-slate-800/20 space-y-6 flex flex-col items-center justify-center text-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-indigo-500 to-sky-400 flex items-center justify-center text-white text-3xl font-black shadow-lg border-4 border-white dark:border-slate-800 uppercase animate-pulse">
            {user?.name ? user.name.slice(0, 2) : 'US'}
          </div>
          
          <div>
            <h3 className="font-extrabold text-slate-800 dark:text-white text-lg tracking-wide">{user?.name}</h3>
            <span className="text-xs text-slate-400 font-medium">{user?.email}</span>
          </div>

          <div className="w-full pt-4 border-t border-slate-100 dark:border-slate-800/40 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400 font-bold">
              <span className="flex items-center gap-1.5"><Calendar size={14} /> Registered</span>
              <span className="text-slate-600 dark:text-slate-350">{memberSince}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400 font-bold">
              <span className="flex items-center gap-1.5"><ShieldCheck size={14} /> Security</span>
              <span className="text-emerald-500 flex items-center gap-1">Verified</span>
            </div>
          </div>
        </div>

        {/* Edit profile form */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl glow-indigo border border-slate-200/20 dark:border-slate-800/20">
          <h3 className="font-bold text-slate-800 dark:text-white text-sm tracking-wide mb-6">Modify Profile Info</h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Status alerts */}
            {formError && (
              <div className="flex items-center gap-2.5 p-3.5 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 rounded-xl text-rose-800 dark:text-rose-350 text-xs font-semibold animate-shake">
                <AlertCircle size={15} className="shrink-0" />
                <span>{formError}</span>
              </div>
            )}
            
            {successMsg && (
              <div className="flex items-center gap-2.5 p-3.5 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 rounded-xl text-emerald-800 dark:text-emerald-350 text-xs font-semibold">
                <CheckCircle2 size={15} className="shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 tracking-wider">FULL NAME</label>
                <div className="relative">
                  <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-8 pr-4 py-2 bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 tracking-wider">EMAIL ADDRESS</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-8 pr-4 py-2 bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800/40 mt-4 space-y-4">
              <span className="block text-xs font-black text-slate-400 tracking-wider uppercase">Update Credentials (Optional)</span>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* New Password */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 tracking-wider">NEW PASSWORD</label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-8 pr-4 py-2 bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
                    />
                  </div>
                </div>

                {/* Confirm New Password */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 tracking-wider">CONFIRM NEW PASSWORD</label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-8 pr-4 py-2 bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={updating || loading}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold rounded-xl shadow-lg transition-colors cursor-pointer text-xs ml-auto"
            >
              {updating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Saving...</span>
                </>
              ) : (
                <span>Save Changes</span>
              )}
            </button>

          </form>
        </div>

      </div>
    </div>
  );
};

export default Profile;
