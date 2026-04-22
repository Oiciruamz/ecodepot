/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        eco: {
          50: "#f3fbf1",
          100: "#e4f4de",
          200: "#c8e9bd",
          300: "#a7db95",
          400: "#7bcd65",
          500: "#47b04b",
          600: "#20942a",
          700: "#197322",
          800: "#145a1d",
          900: "#0f4518"
        }
      },
      boxShadow: {
        soft: "0 3px 8px rgba(0, 0, 0, 0.16)"
      }
    }
  },
  plugins: []
};
