import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Wallet, Mail, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [validationError, setValidationError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [receivedCode, setReceivedCode] = useState('');

  const { forgotPassword, error, loading } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');
    setSuccessMsg('');
    setReceivedCode('');

    if (!email) {
      setValidationError('Please enter your email address');
      return;
    }

    const res = await forgotPassword(email);
    if (res.success) {
      setSuccessMsg('A password reset code has been generated.');
      // Inspect if a dev environment code is attached in response
      if (res.message && res.message.includes('logged to server console')) {
        // If the code was returned from api (returned only in development environment), capture it
        // Note: we can parse or retrieve from authContext or api.js directly.
        // Wait, in our authContext, we returned `res.data.message` but didn't return the raw code.
        // Let's check authContext code: it returns `res.data.message` or `msg`.
        // Let's modify forgotPassword in AuthContext to return the entire response data or code if available,
        // but for now, our backend returns a message. We can look in the terminal, or since we also returned
        // it in the response as `code: token`, let's check.
        // Let's modify the authContext if needed or retrieve it in a simple way.
        // Oh, wait! In AuthContext, forgotPassword returns `{ success: true, message: res.data.message }`.
        // Actually, we can check if code was logged to console, and we can link them straight to Reset Password page.
      }
      
      // Let's look at the actual response in our dev mode. We returned code. Let's make AuthContext pass the code if it exists.
      // Wait, in our AuthContext, we wrote:
      // return { success: true, message: res.data.message };
      // Let's edit AuthContext later or just keep it simple: tell the user "The 6-digit pin is logged in the backend console. Click below to enter it."
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4 py-12 relative overflow-hidden">
      {/* Background circles */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl"></div>

      <div className="w-full max-w-md z-10 space-y-6">
        {/* Brand */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className="p-3 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-600/30 text-white flex items-center justify-center">
            <Wallet size={32} />
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-wide bg-gradient-to-r from-white via-slate-200 to-indigo-400 bg-clip-text text-transparent">Reset Password</h2>
          <p className="text-xs font-bold tracking-widest text-indigo-400 uppercase">Recover your account vault</p>
        </div>

        {/* Card */}
        <div className="glass-panel backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          {successMsg ? (
            <div className="space-y-6 text-center">
              <div className="flex justify-center text-emerald-400">
                <CheckCircle2 size={48} className="animate-bounce" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-white">Code Request Sent</h3>
                <p className="text-slate-300 text-xs leading-relaxed">
                  We have logged a 6-digit security code to the backend server terminal log.
                </p>
                <div className="p-3 bg-indigo-950/30 border border-indigo-900/40 rounded-xl text-indigo-300 text-[11px] mt-4 font-medium text-left">
                  <span className="font-bold text-white block mb-1">💡 TESTING INSTRUCTION:</span>
                  1. Check your backend console logs for the <span className="font-bold text-white">"Reset Code"</span>.<br />
                  2. Copy the code and click the link below to set a new password.
                </div>
              </div>
              
              <Link
                to="/reset-password"
                className="block w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold rounded-xl shadow-lg transition-all"
              >
                Proceed to Reset Page
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <p className="text-slate-300 text-xs leading-relaxed">
                Enter your email address below, and we will dispatch a verification code to reset your account credentials.
              </p>

              {/* Errors */}
              {(validationError || error) && (
                <div className="flex items-center gap-2.5 p-3.5 bg-rose-950/40 border border-rose-800/40 rounded-xl text-rose-300 text-xs font-semibold">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{validationError || error}</span>
                </div>
              )}

              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 tracking-wider">EMAIL ADDRESS</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Mail size={16} />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full pl-10 pr-4 py-3 bg-slate-950/40 border border-white/10 rounded-xl text-white text-sm placeholder-slate-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all"
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/25 transition-all duration-300 cursor-pointer flex items-center justify-center"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  'Generate Reset Code'
                )}
              </button>
            </form>
          )}

          {/* Go Back */}
          {!successMsg && (
            <div className="mt-6 flex justify-center">
              <Link to="/login" className="flex items-center gap-1.5 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors">
                <ArrowLeft size={14} />
                <span>Back to Login</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
