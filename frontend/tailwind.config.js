/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Playfair Display'", "serif"],
        body: ["'DM Sans'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"]
      },
      colors: {
        vermillion: { 50: "#fff1f0", 100: "#ffe0de", 200: "#ffc7c2", 300: "#ff9f98", 400: "#ff6b60", 500: "#f83b2f", 600: "#e51d11", 700: "#c1160c", 800: "#a0150e", 900: "#841812" },
        saffron: { 50: "#fff8eb", 100: "#ffedc7", 500: "#f59e0b", 600: "#d97706" },
        jade: { 50: "#f0fdf4", 400: "#4ade80", 500: "#22c55e", 600: "#16a34a" },
        slate: { 800: "#1e293b", 900: "#0f172a", 950: "#020617" }
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
        "pulse-slow": "pulse 3s infinite",
        "spin-slow": "spin 8s linear infinite",
        "score-fill": "scoreFill 1.5s ease-out"
      },
      keyframes: {
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        slideUp: { "0%": { opacity: "0", transform: "translateY(20px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        scoreFill: { "0%": { width: "0%" }, "100%": { width: "var(--score-width)" } }
      }
    }
  },
  plugins: []
};
