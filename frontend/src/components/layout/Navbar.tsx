import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home, Heart, BarChart2, Settings, LogIn, Menu, X,
  Sun, Moon, Thermometer, LogOut, ChevronDown, Cloud,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useWeatherStore } from '../../store/weatherStore';
import { useTheme } from '../../hooks/useTheme';
import toast from 'react-hot-toast';

const navItems = [
  { path: '/',           label: 'Weather',   icon: Cloud },
  { path: '/favorites',  label: 'Favorites', icon: Heart },
  { path: '/dashboard',  label: 'Dashboard', icon: BarChart2 },
  { path: '/settings',   label: 'Settings',  icon: Settings },
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen]   = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location  = useLocation();
  const navigate  = useNavigate();
  const { isAuthenticated, user, logout } = useAuthStore();
  const { unit, setUnit } = useWeatherStore();
  const { isDark, toggleTheme } = useTheme();

  const handleLogout = () => {
    logout(); setUserMenuOpen(false); navigate('/');
    toast.success('Signed out');
  };

  return (
    <header
      className="sticky top-0 z-50 border-b"
      style={{
        background: isDark ? 'rgba(10,10,15,0.85)' : 'rgba(250,250,252,0.85)',
        borderColor: 'rgb(var(--border))',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
          <div className="w-7 h-7 rounded-lg bg-primary-500 flex items-center justify-center shadow-glow-sm">
            <Cloud size={14} className="text-white" strokeWidth={2.5} />
          </div>
          <span className="font-bold text-base tracking-tight" style={{ color: 'rgb(var(--text))' }}>
            SkyPulse
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-0.5">
          {navItems.map(({ path, label, icon: Icon }) => {
            const active = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className="relative flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-150"
                style={{
                  color: active ? 'rgb(var(--accent))' : 'rgb(var(--text-2))',
                  background: active ? 'rgba(99,102,241,.08)' : 'transparent',
                }}
              >
                <Icon size={14} strokeWidth={active ? 2.5 : 2} />
                {label}
                {active && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute inset-0 rounded-lg"
                    style={{ background: 'rgba(99,102,241,.08)' }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-1.5">
          {/* Unit toggle */}
          <button
            onClick={() => setUnit(unit === 'metric' ? 'imperial' : 'metric')}
            className="btn-ghost hidden sm:flex text-xs font-semibold px-2.5 py-1.5 rounded-lg"
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            <Thermometer size={13} />
            {unit === 'metric' ? '°C' : '°F'}
          </button>

          {/* Theme */}
          <button onClick={toggleTheme} className="btn-ghost p-2 rounded-lg" aria-label="Toggle theme">
            {isDark
              ? <Sun size={15} strokeWidth={2} />
              : <Moon size={15} strokeWidth={2} />
            }
          </button>

          {/* Auth */}
          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-lg transition-all duration-150"
                style={{ background: userMenuOpen ? 'rgb(var(--surface-2))' : 'transparent' }}
              >
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                  style={{ background: 'rgb(var(--accent))' }}
                >
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <ChevronDown
                  size={12}
                  style={{ color: 'rgb(var(--text-3))' }}
                  className={`transition-transform duration-200 ${userMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.12 }}
                    className="absolute right-0 top-full mt-2 w-52 rounded-xl shadow-card-lg overflow-hidden z-50"
                    style={{ background: 'rgb(var(--surface))', border: '1px solid rgb(var(--border))' }}
                  >
                    <div className="px-4 py-3" style={{ borderBottom: '1px solid rgb(var(--border))' }}>
                      <p className="text-sm font-semibold" style={{ color: 'rgb(var(--text))' }}>{user?.name}</p>
                      <p className="text-xs mt-0.5 truncate" style={{ color: 'rgb(var(--text-3))' }}>{user?.email}</p>
                    </div>
                    <div className="p-1">
                      <Link
                        to="/settings"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors"
                        style={{ color: 'rgb(var(--text-2))' }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'rgb(var(--surface-2))')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                      >
                        <Settings size={13} /> Settings
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-red-500 transition-colors"
                        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(239,68,68,.06)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                      >
                        <LogOut size={13} /> Sign out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link to="/login" className="btn-primary text-xs px-3.5 py-2">
              <LogIn size={13} /> Sign in
            </Link>
          )}

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="btn-ghost p-2 rounded-lg md:hidden"
          >
            {mobileOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden overflow-hidden"
            style={{ borderTop: '1px solid rgb(var(--border))', background: 'rgb(var(--surface))' }}
          >
            <div className="p-3 space-y-0.5">
              {navItems.map(({ path, label, icon: Icon }) => {
                const active = location.pathname === path;
                return (
                  <Link
                    key={path}
                    to={path}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors"
                    style={{
                      color: active ? 'rgb(var(--accent))' : 'rgb(var(--text-2))',
                      background: active ? 'rgba(99,102,241,.08)' : 'transparent',
                    }}
                  >
                    <Icon size={16} strokeWidth={active ? 2.5 : 2} />
                    {label}
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
