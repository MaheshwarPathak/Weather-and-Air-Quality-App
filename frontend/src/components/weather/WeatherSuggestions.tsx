import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface Props { suggestions: string[] }

export const WeatherSuggestions: React.FC<Props> = ({ suggestions }) => {
  if (!suggestions?.length) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.32 }}
      className="card p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <Sparkles size={13} className="text-amber-400" />
        <p className="label">Today's Tips</p>
      </div>

      <div className="space-y-2">
        {suggestions.map((s, i) => {
          const emoji = s.split(' ')[0];
          const text  = s.split(' ').slice(1).join(' ');
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.32 + i * 0.06 }}
              className="flex items-start gap-3 p-3 rounded-xl"
              style={{ background: 'rgb(var(--surface-2))', border: '1px solid rgb(var(--border))' }}
            >
              <span className="text-base leading-none mt-0.5 flex-shrink-0">{emoji}</span>
              <p className="text-sm leading-relaxed" style={{ color: 'rgb(var(--text-2))' }}>{text}</p>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};
