import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, Loader2, Cloud } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../lib/api';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

type Mode = 'login' | 'register';

export const LoginPage: React.FC = () => {
  const [mode, setMode]             = useState<Mode>('login');
  const [showPw, setShowPw]         = useState(false);
  const [loading, setLoading]       = useState(false);
  const [form, setForm]             = useState({ email: '', password: '', name: '' });
  const { setAuth }                 = useAuthStore();
  const navigate                    = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = mode === 'login'
        ? await authApi.login(form.email, form.password)
        : await authApi.register(form.email, form.password, form.name);
      const { user, token, refreshToken } = res.data.data;
      setAuth(user, token, refreshToken);
      toast.success(mode === 'login' ? 'Welcome back!' : 'Account created!');
      navigate('/');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Something went wrong';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-sm"
      >
        {/* Card */}
        <div
          className="rounded-2xl p-8 shadow-card-lg"
          style={{ background: 'rgb(var(--surface))', border: '1px solid rgb(var(--border))' }}
        >
          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-11 h-11 rounded-2xl bg-primary-500 flex items-center justify-center mb-4 shadow-glow-sm">
              <Cloud size={20} className="text-white" strokeWidth={2.5} />
            </div>
            <h1 className="text-xl font-bold" style={{ color: 'rgb(var(--text))' }}>
              {mode === 'login' ? 'Welcome back' : 'Create account'}
            </h1>
            <p className="text-sm mt-1" style={{ color: 'rgb(var(--text-3))' }}>
              {mode === 'login' ? 'Sign in to your SkyPulse account' : 'Start tracking weather today'}
            </p>
          </div>

          {/* Google */}
          <button
            onClick={() => toast('Google OAuth — add your Client ID to .env', { icon: 'ℹ️' })}
            className="w-full flex items-center justify-center gap-2.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 mb-4"
            style={{
              background: 'rgb(var(--surface-2))',
              border: '1px solid rgb(var(--border))',
              color: 'rgb(var(--text))',
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgb(var(--accent))')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgb(var(--border))')}
          >
            <svg width="16" height="16" viewBox="0 0 18 18">
              <path fill="#4285F4" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 0 0 2.38-5.88c0-.57-.05-.66-.15-1.18z"/>
              <path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2a4.8 4.8 0 0 1-7.18-2.54H1.83v2.07A8 8 0 0 0 8.98 17z"/>
              <path fill="#FBBC05" d="M4.5 10.52a4.8 4.8 0 0 1 0-3.04V5.41H1.83a8 8 0 0 0 0 7.18l2.67-2.07z"/>
              <path fill="#EA4335" d="M8.98 4.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 0 0 1.83 5.4L4.5 7.49a4.77 4.77 0 0 1 4.48-3.3z"/>
            </svg>
            Continue with Google
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px" style={{ background: 'rgb(var(--border))' }} />
            <span className="text-xs" style={{ color: 'rgb(var(--text-3))' }}>or</span>
            <div className="flex-1 h-px" style={{ background: 'rgb(var(--border))' }} />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <AnimatePresence>
              {mode === 'register' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="relative">
                    <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'rgb(var(--text-3))' }} />
                    <input
                      type="text"
                      placeholder="Full name"
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      className="input pl-10"
                      required={mode === 'register'}
                      minLength={2}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="relative">
              <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'rgb(var(--text-3))' }} />
              <input
                type="email"
                placeholder="Email address"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="input pl-10"
                required
                autoComplete="email"
              />
            </div>

            <div className="relative">
              <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'rgb(var(--text-3))' }} />
              <input
                type={showPw ? 'text' : 'password'}
                placeholder="Password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                className="input pl-10 pr-10"
                required
                minLength={8}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors"
                style={{ color: 'rgb(var(--text-3))' }}
              >
                {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-2.5 mt-1"
            >
              {loading
                ? <Loader2 size={15} className="animate-spin" />
                : <>
                    {mode === 'login' ? 'Sign in' : 'Create account'}
                    <ArrowRight size={14} />
                  </>
              }
            </button>
          </form>

          {/* Toggle */}
          <p className="text-center text-sm mt-5" style={{ color: 'rgb(var(--text-3))' }}>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
              className="font-semibold transition-colors"
              style={{ color: 'rgb(var(--accent))' }}
            >
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>

        <p className="text-center text-xs mt-4" style={{ color: 'rgb(var(--text-3))' }}>
          By continuing you agree to our{' '}
          <span className="cursor-pointer" style={{ color: 'rgb(var(--accent))' }}>Terms</span>
          {' '}and{' '}
          <span className="cursor-pointer" style={{ color: 'rgb(var(--accent))' }}>Privacy Policy</span>
        </p>
      </motion.div>
    </div>
  );
};
