/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  safelist: [
    'bg-sea-green',
    'bg-sea-green-shadow',
    'bg-sea-bright-green',
    'bg-production-purple',
    'bg-production-purple-shadow',
    'bg-wheat',
    'bg-wheat-shadow',
    'text-sea-green',
    'text-sea-green-shadow',
    'text-sea-bright-green',
    'text-production-purple',
    'text-wheat',
    'border-sea-green',
    'hover:bg-sea-green',
    'hover:text-sea-bright-green',
  ],
  theme: {
    extend: {
      colors: {
        // S.E.A. Brand Colors
        'sea-green': '#034334',
        'sea-green-shadow': '#042C23',
        'sea-bright-green': '#00FF55',
        'production-purple': '#2C0651',
        'production-purple-shadow': '#1E0437',
        'wheat': '#F2F2EF',
        'wheat-shadow': '#E8E8E4',
        // Legacy PEACH colors (kept for backwards compatibility)
        peach: {
          50: '#fef5f1',
          100: '#fde8df',
          200: '#facec4',
          300: '#f7ab9d',
          400: '#f17a69',
          500: '#e65a47',
          600: '#d33b2b',
          700: '#b02d21',
          800: '#932820',
          900: '#7b2621',
        },
        green: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        }
      },
      fontFamily: {
        'sans': ['Helvetica Neue', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
