/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        aquatic: {
          navy: '#102A43',
          ocean: '#256D85',
          teal: '#2B7A78',
          accent: '#45B8AC',
          bg: '#F8FAF9',
          surface: '#FFFFFF',
          text: '#202B33',
          muted: '#64748B',
          border: '#E5E9EC',
          sand: '#F0F4F8'
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        heading: ['Manrope', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
