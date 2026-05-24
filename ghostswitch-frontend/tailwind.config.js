/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cyan:   { DEFAULT: '#00f5ff', 400: '#22d3ee', 500: '#06b6d4' },
        violet: { DEFAULT: '#8b5cf6', 400: '#a78bfa', 500: '#8b5cf6' },
        ghost:  {
          bg:      '#08080f',
          surface: '#0d0d1a',
          card:    '#111120',
          border:  '#1e1e35',
          text:    '#e2e8f0',
          muted:   '#64748b',
        },
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      backgroundImage: {
        'cyber-grid': `
          linear-gradient(rgba(0,245,255,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0,245,255,0.03) 1px, transparent 1px)
        `,
      },
      backgroundSize: { 'cyber-grid': '40px 40px' },
      animation: {
        'pulse-cyan': 'pulse-cyan 2s ease-in-out infinite',
        'glow':       'glow 3s ease-in-out infinite',
        'float':      'float 6s ease-in-out infinite',
        'scan':       'scan 2s linear infinite',
      },
      keyframes: {
        'pulse-cyan': {
          '0%, 100%': { opacity: '0.6' },
          '50%':      { opacity: '1' },
        },
        glow: {
          '0%, 100%': { boxShadow: '0 0 8px rgba(0,245,255,0.3)' },
          '50%':      { boxShadow: '0 0 20px rgba(0,245,255,0.6), 0 0 40px rgba(0,245,255,0.2)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-8px)' },
        },
        scan: {
          '0%':   { transform: 'translateY(0%)' },
          '100%': { transform: 'translateY(100%)' },
        },
      },
    },
  },
  plugins: [],
}
