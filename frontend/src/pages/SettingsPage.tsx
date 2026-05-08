import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, Sun, Moon, Monitor, Thermometer, Trash2 } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { preferencesApi, locationsApi } from '../lib/api';
import { useAuthStore } from '../store/authStore';
import { useWeatherStore } from '../store/weatherStore';
import { useTheme } from '../hooks/useTheme';
import { Preferences } from '../types';
import toast from 'react-hot-toast';

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="card p-5">
    <h2 className="text-sm font-semibold mb-4" style={{ color: 'rgb(var(--text))' }}>{title}</h2>
    {children}
  </div>
);

const Toggle: React.FC<{ label: string; desc?: string; checked: boolean; onChange: (v: boolean) => void }> = ({
  label, desc, checked, onChange,
}) => (
  <div className="flex items-center justify-between py-3" style={{ borderBottom: '1px solid rgb(var(--border))' }}>
    <div>
      <p className="text-sm font-medium" style={{ color: 'rgb(var(--text))' }}>{label}</p>
      {desc && <p className="text-xs mt-0.5" style={{ color: 'rgb(var(--text-3))' }}>{desc}</p>}
    </div>
    <button
      onClick={() => onChange(!checked)}
      className="relative w-10 h-5.5 rounded-full transition-colors duration-200 flex-shrink-0"
      style={{
        background: checked ? 'rgb(var(--accent))' : 'rgb(var(--border))',
        width: 40, height: 22,
      }}
      role="switch" aria-checked={checked}
    >
      <span
        className="absolute top-0.5 left-0.5 w-4.5 h-4.5 rounded-full bg-white shadow transition-transform duration-200"
        style={{ width: 18, height: 18, transform: checked ? 'translateX(18px)' : 'translateX(0)' }}
      />
    </button>
  </div>
);

export const SettingsPage: React.FC = () => {
  const { isAuthenticated, user, updateUser } = useAuthStore();
  const { unit, setUnit } = useWeatherStore();
  const { theme, setTheme } = useTheme();
  const qc = useQueryClient();
  const [name, setName] = useState(user?.name || '');

  const { data: prefs } = useQuery({
    queryKey: ['preferences'],
    queryFn: async () => (await preferencesApi.get()).data.data as Preferences,
    enabled: isAuthenticated,
  });

  const updatePref = useMutation({
    mutationFn: (d: Partial<Preferences>) => preferencesApi.update(d as Record<string, unknown>),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['preferences'] }); toast.success('Saved'); },
  });

  const clearHistory = useMutation({
    mutationFn: () => locationsApi.clearHistory(),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['search-history'] }); toast.success('History cleared'); },
  });

  const themeOpts = [
    { value: 'light',  label: 'Light',  icon: Sun },
    { value: 'dark',   label: 'Dark',   icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ] as const;

  const stagger = (i: number) => ({ initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.05 } });

  return (
    <div className="max-w-xl mx-auto space-y-3">
      <motion.div {...stagger(0)}>
        <h1 className="text-xl font-bold flex items-center gap-2 mb-6" style={{ color: 'rgb(var(--text))' }}>
          <Settings size={18} style={{ color: 'rgb(var(--accent))' }} /> Settings
        </h1>
      </motion.div>

      {/* Theme */}
      <motion.div {...stagger(1)}>
        <Section title="Appearance">
          <div className="grid grid-cols-3 gap-2">
            {themeOpts.map(({ value, label, icon: Icon }) => {
              const active = theme === value;
              return (
                <button
                  key={value}
                  onClick={() => setTheme(value)}
                  className="flex flex-col items-center gap-2 p-3 rounded-xl transition-all duration-150"
                  style={{
                    background: active ? 'rgba(99,102,241,.08)' : 'rgb(var(--surface-2))',
                    border: active ? '1px solid rgba(99,102,241,.3)' : '1px solid rgb(var(--border))',
                  }}
                >
                  <Icon size={16} style={{ color: active ? 'rgb(var(--accent))' : 'rgb(var(--text-3))' }} />
                  <span className="text-xs font-medium" style={{ color: active ? 'rgb(var(--accent))' : 'rgb(var(--text-2))' }}>
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </Section>
      </motion.div>

      {/* Units */}
      <motion.div {...stagger(2)}>
        <Section title="Units">
          <div>
            <p className="text-xs font-medium mb-2 flex items-center gap-1.5" style={{ color: 'rgb(var(--text-3))' }}>
              <Thermometer size={12} /> Temperature
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(['metric', 'imperial'] as const).map(u => {
                const active = unit === u;
                return (
                  <button
                    key={u}
                    onClick={() => setUnit(u)}
                    className="py-2.5 rounded-xl text-sm font-medium transition-all duration-150"
                    style={{
                      background: active ? 'rgba(99,102,241,.08)' : 'rgb(var(--surface-2))',
                      border: active ? '1px solid rgba(99,102,241,.3)' : '1px solid rgb(var(--border))',
                      color: active ? 'rgb(var(--accent))' : 'rgb(var(--text-2))',
                    }}
                  >
                    {u === 'metric' ? '°C — Celsius' : '°F — Fahrenheit'}
                  </button>
                );
              })}
            </div>
          </div>
        </Section>
      </motion.div>

      {/* Notifications */}
      {isAuthenticated && prefs && (
        <motion.div {...stagger(3)}>
          <Section title="Notifications">
            <Toggle label="Enable notifications" desc="Weather updates and alerts"
              checked={prefs.notifications_enabled}
              onChange={v => updatePref.mutate({ notifications_enabled: v })} />
            <Toggle label="Severe weather alerts" desc="Storms, floods, extreme conditions"
              checked={prefs.severe_weather_alerts}
              onChange={v => updatePref.mutate({ severe_weather_alerts: v })} />
            <div style={{ borderBottom: 'none' }}>
              <Toggle label="Daily forecast" desc="Morning weather summary"
                checked={prefs.daily_forecast_alerts}
                onChange={v => updatePref.mutate({ daily_forecast_alerts: v })} />
            </div>
          </Section>
        </motion.div>
      )}

      {/* Profile */}
      {isAuthenticated && (
        <motion.div {...stagger(4)}>
          <Section title="Profile">
            <div className="space-y-3">
              <div>
                <label className="label mb-1.5 block">Display name</label>
                <div className="flex gap-2">
                  <input value={name} onChange={e => setName(e.target.value)} className="input flex-1" placeholder="Your name" />
                  <button
                    onClick={() => { updateUser({ name }); toast.success('Name updated'); }}
                    className="btn-primary px-4 py-2.5 text-sm"
                  >
                    Save
                  </button>
                </div>
              </div>
              <div>
                <label className="label mb-1.5 block">Email</label>
                <p className="text-sm px-4 py-3 rounded-xl" style={{ background: 'rgb(var(--surface-2))', color: 'rgb(var(--text-2))' }}>
                  {user?.email}
                </p>
              </div>
            </div>
          </Section>
        </motion.div>
      )}

      {/* Data */}
      <motion.div {...stagger(5)}>
        <Section title="Data & Privacy">
          <button
            onClick={() => clearHistory.mutate()}
            className="flex items-center gap-2 text-sm text-red-400 transition-colors hover:text-red-500"
          >
            <Trash2 size={13} /> Clear search history
          </button>
        </Section>
      </motion.div>
    </div>
  );
};
