/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#70452f",
        leaf: "#c94c6d",
        lime: "#fff4e6",
        cream: "#fff4e6",
        muted: "#8a7163",
        orange: "#c94c6d",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Manrope", "Inter", "ui-sans-serif", "sans-serif"],
      },
      boxShadow: {
        card: "0 10px 35px rgba(27, 55, 44, 0.06)",
      },
    },
  },
  plugins: [],
};
