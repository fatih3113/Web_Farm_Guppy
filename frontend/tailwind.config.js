/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Strict 3-Color Fish-Inspired Palette (60% Pearl, 30% Abyssal Navy, 10% Coral Guppy)
        pearl: {
          DEFAULT: '#F7F6F2',
          surface: '#FFFFFF',
          border: '#DCE2E6',
        },
        abyss: {
          DEFAULT: '#0B2538',
          muted: '#4A6070',
          soft: '#EBF0F3',
        },
        coral: {
          DEFAULT: '#DF4A2E',
          hover: '#C43B21',
          soft: '#FDF0ED',
        },
        // Backward-compatible aliases mapped strictly to the 3-color system
        aquatic: {
          navy: '#0B2538',
          ocean: '#0B2538',
          teal: '#0B2538',
          accent: '#DF4A2E',
          bg: '#F7F6F2',
          surface: '#FFFFFF',
          text: '#0B2538',
          muted: '#4A6070',
          border: '#DCE2E6',
          sand: '#EBF0F3',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        heading: ['Manrope', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
