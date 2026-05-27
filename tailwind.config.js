/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-geist-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-syne)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'monospace'],
      },
      colors: {
        brand: {
          gold: '#C9922B',
          'gold-light': '#E8B84B',
          red: '#C41E1E',
          blue: '#1E2EC4',
          dark: '#0A0A0F',
        },
        surface: {
          DEFAULT: '#0F0F17',
          raised: '#16161F',
          overlay: '#1E1E2A',
          high: '#252535',
        },
        border: {
          DEFAULT: 'rgba(255,255,255,0.08)',
          subtle: 'rgba(255,255,255,0.04)',
          strong: 'rgba(255,255,255,0.16)',
        },
        rank: {
          bronze: '#CD7F32',
          silver: '#9CA3AF',
          gold: '#F59E0B',
          platinum: '#22D3EE',
        }
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #C9922B 0%, #E8B84B 50%, #C9922B 100%)',
        'dark-gradient': 'linear-gradient(180deg, #0A0A0F 0%, #0F0F17 100%)',
        'glass': 'linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)',
      },
      boxShadow: {
        'gold': '0 0 20px rgba(201,146,43,0.3)',
        'gold-strong': '0 0 40px rgba(201,146,43,0.5)',
        'glass': '0 8px 32px rgba(0,0,0,0.3)',
        'card': '0 2px 8px rgba(0,0,0,0.4)',
        'elevated': '0 8px 24px rgba(0,0,0,0.5)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      animation: {
        'pulse-gold': 'pulse-gold 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'slide-up': 'slide-up 0.4s ease-out',
        'fade-in': 'fade-in 0.3s ease-out',
      },
      keyframes: {
        'pulse-gold': {
          '0%, 100%': { boxShadow: '0 0 10px rgba(201,146,43,0.3)' },
          '50%': { boxShadow: '0 0 30px rgba(201,146,43,0.6)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-4px)' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}