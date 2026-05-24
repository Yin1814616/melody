/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        anime: {
          light: '#f0f4f8',
          lighter: '#e8f0f7',
          text: '#2c3e50',
          accent: '#ff6b9d',
          accent2: '#a78bfa',
        }
      },
      fontSize: {
        'anime-sm': '1.05rem',
        'anime-base': '1.1rem',
        'anime-lg': '1.3rem',
        'anime-xl': '1.6rem',
        'anime-2xl': '2rem',
        'anime-3xl': '2.5rem',
      }
    },
  },
  plugins: [],
};
