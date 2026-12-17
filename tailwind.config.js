/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './lib/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'rgb(var(--color-primary-rgb) / <alpha-value>)',
          contrast: 'rgb(var(--color-primary-contrast-rgb) / <alpha-value>)',
          ink: '#8a5400',
        },
        secondary: 'rgb(var(--color-secondary-rgb) / <alpha-value>)',
        accent: 'rgb(var(--color-accent-rgb) / <alpha-value>)',
        background: 'rgb(var(--color-background-rgb) / <alpha-value>)',
        surface: 'rgb(var(--color-surface-rgb) / <alpha-value>)',
        text: 'rgb(var(--color-text-rgb) / <alpha-value>)',
        muted: 'rgb(var(--color-muted-rgb) / <alpha-value>)',
        border: 'rgb(var(--color-border-rgb) / <alpha-value>)',
        success: 'rgb(var(--color-success-rgb) / <alpha-value>)',
        error: 'rgb(var(--color-error-rgb) / <alpha-value>)',
        brand: {
          cream: '#fff8ec',
          sand: '#fdebc8',
          sun: '#ffd23f',
          orange: '#fc8b2c',
          'orange-ink': '#a84300',
          coral: '#ff6b57',
          'coral-ink': '#b42318',
          rose: '#ffe1e6',
          teal: '#0fa697',
          'teal-ink': '#0a6b60',
          mint: '#ddf5ea',
          sky: '#5cc8f5',
          blue: '#2563eb',
          'blue-ink': '#1e40af',
          purple: '#7a5af8',
          'purple-ink': '#5636c9',
          lilac: '#efe8ff',
          clay: '#a06a4a',
          ink: '#17212b',
        },
      },
      borderRadius: {
        DEFAULT: 'var(--radius-base)',
        base: 'var(--radius-base)',
        button: 'var(--radius-button)',
        card: 'var(--radius-card)',
        blob: '2.5rem',
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
      },
      boxShadow: {
        card: '0 10px 30px -18px rgba(15, 23, 42, 0.35)',
        soft: '0 18px 45px -28px rgba(23, 33, 43, 0.35)',
        lift: '0 26px 60px -30px rgba(23, 33, 43, 0.45)',
        glow: '0 20px 55px -25px rgba(252, 139, 44, 0.55)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-16px) rotate(2deg)' },
        },
        'spin-slow': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.75', transform: 'scale(1.04)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'float-slow 9s ease-in-out infinite',
        'spin-slow': 'spin-slow 22s linear infinite',
        'pulse-soft': 'pulse-soft 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
