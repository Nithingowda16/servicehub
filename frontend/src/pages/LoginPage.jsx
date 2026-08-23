import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Wrench, Mail, Lock, LogIn, ShieldAlert, Sparkles, User, Briefcase, Shield } from 'lucide-react';

const LoginPage = () => {
  const { login } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter email and password');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      showToast(`Welcome back, ${res.user.name}!`, 'success');
      const target =
        location.state?.from?.pathname ||
        (res.user.role === 'ADMIN'
          ? '/admin/dashboard'
          : res.user.role === 'PROVIDER'
          ? '/provider/dashboard'
          : '/customer/dashboard');
      navigate(target, { replace: true });
    } else {
      setErrorMsg(res.message);
    }
  };

  const fillDemoAccount = (role) => {
    if (role === 'ADMIN') {
      setEmail('admin@smartservicehub.com');
      setPassword('admin123');
    } else if (role === 'PROVIDER') {
      setEmail('provider@smartservicehub.com');
      setPassword('provider123');
    } else {
      setEmail('customer@smartservicehub.com');
      setPassword('customer123');
    }
  };

  return (
    <div className="min-h-[calc(100vh-12rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-cyan-400 mx-auto flex items-center justify-center shadow-lg shadow-brand-500/20">
            <Wrench className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-black text-white">Sign In to Smart ServiceHub</h2>
          <p className="text-xs text-slate-400">Access your customer, provider, or admin portal</p>
        </div>

        {/* Demo Quick-Fill Bar */}
        <div className="glass-panel p-3.5 rounded-2xl border border-brand-500/30 space-y-2 bg-brand-950/20">
          <div className="flex items-center space-x-1.5 text-xs font-bold text-brand-300">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Hackathon Quick-Fill Demo Login</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillDemoAccount('CUSTOMER')}
              className="py-1.5 px-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-semibold text-emerald-400 flex items-center justify-center space-x-1 transition-colors"
            >
              <User className="w-3 h-3" />
              <span>Customer</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('PROVIDER')}
              className="py-1.5 px-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-semibold text-cyan-400 flex items-center justify-center space-x-1 transition-colors"
            >
              <Briefcase className="w-3 h-3" />
              <span>Provider</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('ADMIN')}
              className="py-1.5 px-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-semibold text-purple-400 flex items-center justify-center space-x-1 transition-colors"
            >
              <Shield className="w-3 h-3" />
              <span>Admin</span>
            </button>
          </div>
        </div>

        {/* Login Form */}
        <div className="glass-panel p-8 rounded-3xl border border-slate-800 shadow-2xl">
          
          {errorMsg && (
            <div className="mb-6 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
                  required
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-brand-600 to-cyan-500 hover:from-brand-500 hover:to-cyan-400 text-xs font-bold text-white shadow-xl shadow-brand-500/25 transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <span>Authenticating...</span>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Sign In</span>
                  </>
                )}
              </button>
            </div>

          </form>

          <div className="mt-6 pt-6 border-t border-slate-800 text-center text-xs text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-brand-400 hover:underline">
              Create an Account
            </Link>
          </div>

        </div>

      </div>
    </div>
  );
};

export default LoginPage;
