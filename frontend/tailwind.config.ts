import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FAF9F5",
        ink: "#0E1428",
        line: "#E4E1D8",
        dark: {
          bg: "#0B0F1E",
          surface: "#131A2E",
          line: "#232B45",
        },
        primary: {
          DEFAULT: "#2A4DF5",
          dark: "#1B36C4",
          light: "#EAEEFE",
        },
        accent: {
          DEFAULT: "#FF7A45",
          dark: "#E85F2C",
          light: "#FFEEE5",
        },
        grow: {
          DEFAULT: "#1E9E6B",
          light: "#E4F6EE",
        },
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        mono: ["var(--font-mono)"],
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem",
      },
      boxShadow: {
        card: "0 1px 2px rgba(14,20,40,0.04), 0 8px 24px rgba(14,20,40,0.06)",
      },
    },
  },
  plugins: [],
};
export default config;
