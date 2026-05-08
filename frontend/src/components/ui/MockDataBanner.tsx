import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FlaskConical, X, ExternalLink } from 'lucide-react';

export const MockDataBanner: React.FC = () => {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800/40 text-sm mb-4"
    >
      <div className="flex items-center gap-2">
        <FlaskConical size={15} className="text-violet-500 flex-shrink-0" />
        <span className="text-violet-800 dark:text-violet-300 font-medium">Demo mode</span>
        <span className="text-violet-600 dark:text-violet-400">
          — showing sample data. Your API key is activating (can take up to 2 hours).{' '}
          <a
            href="https://openweathermap.org/faq#error401"
            target="_blank"
            rel="noreferrer"
            className="underline inline-flex items-center gap-0.5 hover:text-violet-800"
          >
            Learn more <ExternalLink size={10} />
          </a>
        </span>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="p-1 rounded-lg hover:bg-violet-100 dark:hover:bg-violet-800/30 text-violet-500 flex-shrink-0 transition-colors"
      >
        <X size={13} />
      </button>
    </motion.div>
  );
};
