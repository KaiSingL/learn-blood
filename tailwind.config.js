/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  future: {
    hoverOnlyWhenSupported: true,
  },
  theme: {
    extend: {
      colors: {
        ground: "#0a0a0a",
        surface: "#140d12",
        panel: "#2a1626",
        panel2: "#4c1f2e",
        ink: "#fff3ec",
        white: "#ffffff",
        muted: "#b5a6ac",
        faint: "#786970",
        red: "#dc1f3a",
        pink: "#ff93ae",
        yellow: "#ffe6a3",
        purple: "#c5b0ce",
        hairline: "rgb(230 230 230 / 0.14)",
        "hairline-soft": "rgb(230 230 230 / 0.08)",
        "hairline-strong": "rgb(230 230 230 / 0.26)",
      },
      fontFamily: {
        mono: [
          "IBM Plex Mono",
          "ui-monospace",
          "SF Mono",
          "Menlo",
          "Consolas",
          "monospace",
        ],
        display: ["Anton", "Impact", "Arial Narrow Bold", "sans-serif"],
      },
      borderRadius: {
        card: "6px",
        panel: "4px",
      },
      maxWidth: {
        prose: "64ch",
      },
    },
  },
  plugins: [],
};
