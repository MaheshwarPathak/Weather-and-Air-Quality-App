import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export const NotFoundPage: React.FC = () => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex flex-col items-center justify-center min-h-[70vh] text-center"
  >
    <motion.div
      animate={{ rotate: [0, 8, -8, 0] }}
      transition={{ duration: 3, repeat: Infinity }}
      className="text-7xl mb-6 select-none"
    >
      🌪️
    </motion.div>
    <h1 className="text-5xl font-bold mb-2" style={{ color: 'rgb(var(--text))' }}>404</h1>
    <p className="text-base mb-1 font-medium" style={{ color: 'rgb(var(--text-2))' }}>Page not found</p>
    <p className="text-sm mb-8 max-w-xs" style={{ color: 'rgb(var(--text-3))' }}>
      This page got swept away by the wind.
    </p>
    <Link to="/" className="btn-primary">
      <Home size={14} /> Back to home
    </Link>
  </motion.div>
);
