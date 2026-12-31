/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Midday light over the Lomé campus: the sky of the portrait, and two neutrals tinted towards it.
        sky: { DEFAULT: '#4A90F0', soft: '#8DBDFF', deep: '#1D5FC0' },
        night: { DEFAULT: '#0B0F16', card: '#121822', raised: '#1A2230' },
        mist: { DEFAULT: '#EEF2F8', dim: '#A9B3C3', faint: '#8390A3' },
        paper: { DEFAULT: '#F5F7FA', card: '#FFFFFF' },
        ink: { DEFAULT: '#0F1520', dim: '#465064', faint: '#657084' },
        // One colour per project.
        teal: '#08776E',
        sun: '#FFD23F',
        coral: '#FF7A5C',
        haze: '#CFE1FC',
      },
      fontFamily: {
        sans: ['Archivo', 'system-ui', 'sans-serif'],
      },
      borderRadius: { panel: '20px', card: '28px' },
      transitionTimingFunction: { out: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    },
  },
  plugins: [],
};
