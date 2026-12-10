/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}', './app/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        lightBg: '#F4F8FD',
        lightCard: '#FFFFFF',
        lightBorder: '#DCE6F4',
        darkBg: '#F4F8FD',
        darkCard: '#FFFFFF',
        darkBorder: '#DCE6F4',
        electricBlue: '#0A9CFF',
        cyberCyan: '#0284C7',
        neonPurple: '#7C3AED',
        deepPurple: '#581C87',
        magentaPink: '#D946EF',
        crimsonRed: '#E11D48',
        alertRed: '#EF4444',
        emeraldGreen: '#059669',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'DM Mono', 'monospace'],
      },
      animation: {
        'pulse-glow': 'pulseGlow 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'orbit-spin': 'spin 50s linear infinite',
        'orbit-reverse': 'spinReverse 40s linear infinite',
        'float-slow': 'floatSlow 6s ease-in-out infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '0.8', transform: 'scale(1.05)' },
        },
        spinReverse: {
          '0%': { transform: 'rotate(360deg)' },
          '100%': { transform: 'rotate(0deg)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
};
