/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Syne', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
        serif: ['DM Serif Display', 'serif'],
      },
      colors: {
        auction: {
          green: '#1D9E75',
          amber: '#BA7517',
          coral: '#D85A30',
        },
      },
    },
  },
  plugins: [],
}
