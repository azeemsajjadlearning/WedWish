/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        champagne: {
          50: '#FDFCF7',
          100: '#FAF7EE',
          200: '#F4ECD7',
          300: '#EADBB6',
          400: '#DEC68F',
          500: '#D4AF37', // metallic gold / champagne
          600: '#B89225',
          700: '#92701B',
          800: '#6C5116',
          900: '#46330E',
        },
        emerald: {
          850: '#064420',
          900: '#032B16',
          950: '#011A0D',
        },
        burgundy: {
          50: '#FAF0F2',
          100: '#F4DFE3',
          200: '#E8BFC7',
          300: '#D794A2',
          400: '#C26378',
          500: '#A33852',
          600: '#85243B',
          700: '#6E1B2E', // royal maroon
          800: '#541221',
          900: '#3D0B16',
          950: '#26040C',
        },
        ivory: '#FFFDF9',
        warmBeige: '#F7F3E9',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'luxury': '0 10px 30px -5px rgba(212, 175, 55, 0.15), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'card-hover': '0 20px 35px -10px rgba(110, 27, 46, 0.12), 0 1px 3px rgba(0, 0, 0, 0.05)',
      }
    },
  },
  plugins: [],
}
