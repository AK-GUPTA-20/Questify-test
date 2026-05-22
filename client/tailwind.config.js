/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#080C14',
        surface: 'rgba(255,255,255,0.04)',
        border: 'rgba(255,255,255,0.08)',
        // Mode accents
        mint: '#6EE7B7',      // CodeQuest
        sky: '#60A5FA',       // TripFlow
        amber: '#F59E0B',     // LearnSprint
        violet: '#C084FC',    // TaskPilot
        danger: '#F87171',
        // Text
        primary: '#F1F5F9',
        muted: '#64748B',
        subtle: '#94A3B8',
      },
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        outfit: ['Outfit', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'glass': 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)',
        'noise': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.03'/%3E%3C/svg%3E\")",
      },
      boxShadow: {
        'glow-mint': '0 0 20px rgba(110,231,183,0.2)',
        'glow-sky': '0 0 20px rgba(96,165,250,0.2)',
        'glow-amber': '0 0 20px rgba(245,158,11,0.2)',
        'glow-violet': '0 0 20px rgba(192,132,252,0.2)',
        'glow-danger': '0 0 20px rgba(248,113,113,0.2)',
        'card': '0 0 0 1px rgba(255,255,255,0.06), 0 4px 24px rgba(0,0,0,0.4)',
        'card-hover': '0 0 0 1px rgba(255,255,255,0.12), 0 8px 40px rgba(0,0,0,0.5)',
      },
      backdropBlur: {
        xs: '4px',
        glass: '16px',
        heavy: '40px',
      },
      animation: {
        'shimmer': 'shimmer 2s infinite',
        'pulse-slow': 'pulse 3s infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'cursor-blink': 'cursor-blink 1s step-end infinite',
        'glitch': 'glitch 3s infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(110,231,183,0.3)' },
          '100%': { boxShadow: '0 0 20px rgba(110,231,183,0.6), 0 0 40px rgba(110,231,183,0.2)' },
        },
        'cursor-blink': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        glitch: {
          '0%, 90%, 100%': { transform: 'translateX(0)', clipPath: 'none' },
          '92%': { transform: 'translateX(-4px)', clipPath: 'inset(0 0 80% 0)' },
          '94%': { transform: 'translateX(4px)', clipPath: 'inset(20% 0 60% 0)' },
          '96%': { transform: 'translateX(-2px)', clipPath: 'inset(60% 0 20% 0)' },
          '98%': { transform: 'translateX(2px)', clipPath: 'inset(80% 0 0 0)' },
        },
      },
    },
  },
  plugins: [],
};
