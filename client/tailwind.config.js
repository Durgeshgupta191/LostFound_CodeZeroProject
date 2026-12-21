/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#172c27',
        muted: '#71817a',
        paper: '#f7f9f7',
        forest: '#16745a',
        mint: '#e8f4ee',
        line: '#e7ece8',
      },
      fontFamily: {
        sans: ['Inter', 'Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 12px 35px rgba(27, 55, 43, .06)',
      },
    },
  },
  plugins: [],
};
