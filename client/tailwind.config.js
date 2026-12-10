/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F8FAF8',
        mutedSurface: '#F1F5F2',
        pine: {
          DEFAULT: '#0B3B2E',
          light: '#134E3E',
          dark: '#072920',
        },
        civicGreen: {
          DEFAULT: '#15803D',
          hover: '#166534',
          soft: '#DCFCE7',
        },
        marigold: {
          DEFAULT: '#D97706',
          soft: '#FEF3C7',
        },
        civicRed: {
          DEFAULT: '#DC2626',
          soft: '#FEE2E2',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(15, 23, 42, 0.04), 0 4px 12px -2px rgba(15, 23, 42, 0.03)',
        elevated: '0 8px 24px -4px rgba(11, 59, 46, 0.08)',
      },
    },
  },
  plugins: [],
};
