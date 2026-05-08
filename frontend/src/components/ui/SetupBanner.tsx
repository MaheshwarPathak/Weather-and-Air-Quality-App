import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';

interface SetupStep {
  label: string;
  done: boolean;
}

interface SetupBannerProps {
  steps: SetupStep[];
}

export const SetupBanner: React.FC<SetupBannerProps> = ({ steps }) => {
  const [dismissed, setDismissed] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const incomplete = steps.filter((s) => !s.done);

  if (dismissed || incomplete.length === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="mb-4 rounded-2xl border border-amber-200 dark:border-amber-800/40 bg-amber-50 dark:bg-amber-900/10 overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <AlertTriangle size={16} className="text-amber-600 dark:text-amber-400 flex-shrink-0" />
            <span className="text-sm font-semibold text-amber-800 dark:text-amber-300">
              Setup required — {incomplete.length} step{incomplete.length > 1 ? 's' : ''} remaining
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setExpanded(!expanded)}
              className="p-1 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-800/20 text-amber-600 transition-colors"
            >
              {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            <button
              onClick={() => setDismissed(true)}
              className="p-1 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-800/20 text-amber-600 transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              exit={{ height: 0 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-4 space-y-2">
                {steps.map((step, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <div className={`w-4 h-4 rounded-full flex-shrink-0 mt-0.5 flex items-center justify-center text-xs font-bold ${
                      step.done
                        ? 'bg-green-500 text-white'
                        : 'bg-amber-200 dark:bg-amber-800 text-amber-700 dark:text-amber-300'
                    }`}>
                      {step.done ? '✓' : i + 1}
                    </div>
                    <span className={`text-xs ${step.done ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-300'}`}>
                      {step.label}
                    </span>
                  </div>
                ))}

                <div className="pt-2 flex gap-3">
                  <a
                    href="https://openweathermap.org/api"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-xs text-primary-500 hover:text-primary-600 font-medium"
                  >
                    Get free API key <ExternalLink size={10} />
                  </a>
                  <a
                    href="https://www.postgresql.org/download/"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-xs text-primary-500 hover:text-primary-600 font-medium"
                  >
                    Install PostgreSQL <ExternalLink size={10} />
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
};
