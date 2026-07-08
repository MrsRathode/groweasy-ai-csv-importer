/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0B0E14",
          900: "#11151E",
          800: "#1A2030",
          700: "#242C40",
        },
        amber: {
          400: "#F2B84B",
          500: "#E0A02E",
        },
        mint: {
          400: "#4ADE9C",
        },
        coral: {
          400: "#F2726B",
        },
      },
      fontFamily: {
        display: ["'IBM Plex Mono'", "monospace"],
        body: ["'Inter'", "sans-serif"],
      },
    },
  },
  plugins: [],
};
