/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        teal: {
          DEFAULT: '#1B4F6B',
          light: '#2A6E92',
          dark: '#123749',
        },
        gold: {
          DEFAULT: '#C9A84C',
          light: '#DEC177',
          dark: '#A88A35',
        },
        cream: '#F8F4EC',
        darkbg: '#1A2332',
        darkcard: '#222E40',
      },
      fontFamily: {
        amiri: ['Amiri', 'serif'],
        lora: ['Lora', 'Georgia', 'serif'],
      },
      keyframes: {
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%, 60%': { transform: 'translateX(-6px)' },
          '40%, 80%': { transform: 'translateX(6px)' },
        },
        flip: {
          '0%': { transform: 'rotateX(90deg)', opacity: '0' },
          '100%': { transform: 'rotateX(0)', opacity: '1' },
        },
      },
      animation: {
        'slide-up': 'slide-up 0.45s ease-out both',
        shimmer: 'shimmer 2s infinite linear',
        shake: 'shake 0.4s ease-in-out',
        flip: 'flip 0.5s ease-out both',
      },
    },
  },
  plugins: [],
}
