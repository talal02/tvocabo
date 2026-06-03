const path = require('path')

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    path.resolve(__dirname, './src/**/*.{ts,tsx}'),
    path.resolve(__dirname, './index.html'),
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: '#0d0f14',
          card: '#161a22',
          elevated: '#1d2230',
        },
        border: {
          DEFAULT: '#2a2f3d',
          subtle: '#1f2433',
        },
        accent: {
          amber: '#f59e0b',
          'amber-dim': '#b45309',
          teal: '#2dd4bf',
          'teal-dim': '#0d9488',
        },
        text: {
          primary: '#e8eaf0',
          secondary: '#8892a4',
          muted: '#4a5568',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        mono: ['"DM Mono"', 'monospace'],
        sans: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.25rem',
      },
      boxShadow: {
        card: '0 4px 24px rgba(0,0,0,0.4)',
        'card-hover': '0 8px 40px rgba(0,0,0,0.6), 0 0 0 1px rgba(245,158,11,0.15)',
        glow: '0 0 20px rgba(245,158,11,0.2)',
      },
      animation: {
        shimmer: 'shimmer 1.5s infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
}
