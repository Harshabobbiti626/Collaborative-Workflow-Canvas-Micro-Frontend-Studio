/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,js,ts,jsx,tsx}', '../canvas-engine/src/**/*.{js,ts,jsx,tsx}', '../mfe-analytics/src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: {
          dark: '#09090b',
          card: '#18181b',
          border: '#27272a',
        },
      },
    },
  },
  plugins: [],
};
