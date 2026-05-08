/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      colors: {
        primary: {
          50:  '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },
      },
      animation: {
        'float':   'float-up 4s ease-in-out infinite',
        'glow':    'pulse-glow 3s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'spin-slow': 'spin 8s linear infinite',
      },
      backdropBlur: { '3xl': '64px' },
      boxShadow: {
        'glow-sm': '0 0 12px rgba(99,102,241,.25)',
        'glow':    '0 0 24px rgba(99,102,241,.3)',
        'glow-lg': '0 0 48px rgba(99,102,241,.35)',
        'card':    '0 1px 3px rgba(0,0,0,.06), 0 1px 2px rgba(0,0,0,.04)',
        'card-lg': '0 4px 24px rgba(0,0,0,.08), 0 1px 4px rgba(0,0,0,.04)',
      },
    },
  },
  plugins: [],
};
