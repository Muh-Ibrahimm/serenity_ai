/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}', './public/**/*.html'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: 'rgb(var(--color-primary) / <alpha-value>)',
        secondary: 'rgb(var(--color-secondary) / <alpha-value>)',
        accent: 'rgb(var(--color-accent) / <alpha-value>)',
        happy: {
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b'
        },
        content: {
          300: '#fde047',
          400: '#facc15',
          500: '#eab308'
        },
        calm: {
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6'
        },
        sad: {
          300: '#93a7fd',
          400: '#6085fa',
          500: '#3b5cf6'
        },
        stressed: {
          300: '#fda4af',
          400: '#fb7185',
          500: '#f43f5e'
        },
        angry: {
          300: '#f87171',
          400: '#ef4444',
          500: '#dc2626'
        },
        neutral: 'rgb(var(--color-neutral) / <alpha-value>)',
        background: 'rgb(var(--color-background) / <alpha-value>)',
        surface: 'rgb(var(--color-surface) / <alpha-value>)',
        text: 'rgb(var(--color-text) / <alpha-value>)',
      },
      animation: {
        'bounce-slow': 'bounce 3s infinite',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
      },
      boxShadow: {
        'inner-lg': 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
};