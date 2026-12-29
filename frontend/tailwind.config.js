/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { cloth: '#b0162c', ink: '#1b2a6b', soft: '#5d6480', field: '#eef1f8' }
    }
  },
  plugins: []
};
