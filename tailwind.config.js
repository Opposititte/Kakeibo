/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#3b82f6',
          secondary: '#14b8a6',
          accent: '#f97316'
        }
      },
      fontFamily: {
        sans: ['"Inter var"', 'system-ui', 'sans-serif']
      },
      borderRadius: {
        xl: '1.5rem'
      }
    }
  },
  plugins: []
};
