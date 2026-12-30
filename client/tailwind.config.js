/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dala: {
          50: '#fdf4ec',
          100: '#fbe7d6',
          500: '#b45309',
          600: '#92400e',
          700: '#78350f',
        },
        stone: {
          50: '#fafaf9',
          100: '#f5f5f4',
          900: '#1c1917',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'serif'],
        body: ['Inter', 'sans-serif'],
      },
      aspectRatio: {
        '298/409': '298 / 409',
        '298/320': '298 / 320',
      },
    },
  },
  plugins: [],
}