import React, { Component, ErrorInfo, ReactNode } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, RefreshCw, Key, Database } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center p-8 text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-red-100 dark:bg-red-900/20 flex items-center justify-center mb-4">
            <AlertTriangle size={28} className="text-red-500" />
          </div>
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-2">
            Something went wrong
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 max-w-xs">
            {this.state.error?.message || 'An unexpected error occurred'}
          </p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="btn-primary flex items-center gap-2"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </motion.div>
      );
    }

    return this.props.children;
  }
}

const isApiKeyError = (message: string) =>
  message.toLowerCase().includes('api key') || message.toLowerCase().includes('503');

const isDbError = (message: string) =>
  message.toLowerCase().includes('database') || message.toLowerCase().includes('econnrefused');

export const WeatherError: React.FC<{ message?: string; onRetry?: () => void }> = ({
  message = 'Failed to load weather data',
  onRetry,
}) => {
  const apiKeyIssue = isApiKeyError(message);
  const dbIssue = isDbError(message);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card-solid p-8 text-center max-w-lg mx-auto"
    >
      <div className="text-4xl mb-3">
        {apiKeyIssue ? '🔑' : dbIssue ? '🗄️' : '🌧️'}
      </div>
      <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-2">
        {apiKeyIssue
          ? 'Weather API Key Required'
          : dbIssue
          ? 'Database Not Connected'
          : 'Weather data unavailable'}
      </h3>

      {apiKeyIssue ? (
        <div className="text-left bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/30 rounded-xl p-4 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Key size={14} className="text-amber-600" />
            <span className="text-sm font-semibold text-amber-700 dark:text-amber-400">Setup Required</span>
          </div>
          <ol className="text-xs text-slate-600 dark:text-slate-400 space-y-1 list-decimal list-inside">
            <li>Get a free API key at <a href="https://openweathermap.org/api" target="_blank" rel="noreferrer" className="text-primary-500 underline">openweathermap.org/api</a></li>
            <li>Open <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">backend/.env</code></li>
            <li>Set <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">OPENWEATHER_API_KEY=your_key</code></li>
            <li>Restart the backend server</li>
          </ol>
        </div>
      ) : dbIssue ? (
        <div className="text-left bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800/30 rounded-xl p-4 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Database size={14} className="text-blue-600" />
            <span className="text-sm font-semibold text-blue-700 dark:text-blue-400">Database Setup Required</span>
          </div>
          <ol className="text-xs text-slate-600 dark:text-slate-400 space-y-1 list-decimal list-inside">
            <li>Install and start PostgreSQL</li>
            <li>Create database: <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">createdb weather_saas</code></li>
            <li>Update <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">DATABASE_URL</code> in <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">backend/.env</code></li>
            <li>Run: <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">npm run db:migrate</code></li>
          </ol>
        </div>
      ) : (
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{message}</p>
      )}

      {onRetry && (
        <button onClick={onRetry} className="btn-primary flex items-center gap-2 mx-auto">
          <RefreshCw size={14} />
          Retry
        </button>
      )}
    </motion.div>
  );
};
