/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        slate: {
          950: '#0F172A',
          800: '#1E293B',
          400: '#94A3B8',
          50: '#F8FAFC',
        },
        emerald: {
          500: '#10B981',
        },
        amber: {
          500: '#F59E0B',
        },
      },
    },
  },
  plugins: [],
};
