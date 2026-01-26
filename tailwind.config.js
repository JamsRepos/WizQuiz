/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  safelist: [
    { pattern: /^(bg-gold|bg-gold-light)\/\d+$/ },
    { pattern: /^w-(1|1\.5|2) h-(1|1\.5|2)$/ },
  ],
  theme: {
    extend: {
      colors: {
        // Wizarding World theme: dark castle, parchment, gold
        castle: {
          DEFAULT: "#0f0d1a",
          light: "#1a1628",
          mid: "#252035",
        },
        parchment: {
          DEFAULT: "#e8e0d0",
          dim: "#b8b0a0",
          dark: "#6b6558",
        },
        gold: {
          DEFAULT: "#c9a227",
          light: "#e5c76b",
          dark: "#9a7b1a",
          muted: "#8b7355",
        },
        gryffindor: { DEFAULT: "#740001", light: "#AE0001", dark: "#5C0000" },
        hufflepuff: { DEFAULT: "#FFD800", light: "#FFED4E", dark: "#CCAD00" },
        ravenclaw: { DEFAULT: "#0E1A40", light: "#222F5B", dark: "#0A1129" },
        slytherin: { DEFAULT: "#1A472A", light: "#2D5A3D", dark: "#143520" },
      },
      fontFamily: {
        heading: ["Cinzel", "serif"],
        body: ["Inter", "system-ui", "sans-serif"],
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-in",
        "slide-up": "slideUp 0.5s ease-out",
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        twinkle: "twinkle 2.5s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        slideUp: { "0%": { transform: "translateY(20px)", opacity: "0" }, "100%": { transform: "translateY(0)", opacity: "1" } },
        twinkle: { "0%, 100%": { opacity: "0.2", transform: "scale(1)" }, "50%": { opacity: "0.5", transform: "scale(1.06)" } },
      },
    },
  },
  plugins: [],
}
