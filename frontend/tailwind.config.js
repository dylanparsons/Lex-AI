/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
      colors: {
        navy: { 950: "#081327", 900: "#0b1a33", 800: "#14284d", 700: "#1d3866", 300: "#9fb0cc", 200: "#c6d1e3" },
        canvas: "#f4f6fa",
        line: "#e4e8f0",
        ink: { DEFAULT: "#0f1b2d", soft: "#3b4a61", muted: "#66748b", faint: "#97a3b6" },
        accent: { DEFAULT: "#2f6bf2", hover: "#2459d6", soft: "#e8effe" },
        risk: {
          high: "#d93a3f", "high-bg": "#fdeced",
          medium: "#b46a00", "medium-dot": "#f59e0b", "medium-bg": "#fff3d9",
          low: "#1b8a4c", "low-dot": "#22a35a", "low-bg": "#e3f5ea",
        },
      },
      boxShadow: {
        card: "0 1px 2px rgba(15, 27, 45, 0.04)",
      },
    },
  },
  plugins: [],
};
