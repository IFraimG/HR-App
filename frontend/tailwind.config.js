/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'color-1': '#61b8a5',
        'color-2': '#f6c4a7',
        'color-3': '#f9e2b4',
        'color-4': '#f1b74b',
        'color-5': '#e76a6a',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: 0, transform: 'translateY(8px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 200ms ease-out forwards',
      },
    },
  },
  plugins: [],
}

