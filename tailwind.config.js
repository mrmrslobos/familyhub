/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,jsx,ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          light: '#7B9ACC',
          DEFAULT: '#5478AC',
          dark: '#3D5D8F',
        },
      },
    },
  },
  plugins: [],
};