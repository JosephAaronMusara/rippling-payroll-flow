import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Rippling-ish palette
        brand: {
          50: "#fff1ef",
          100: "#ffe0db",
          500: "#ff4f2b",
          600: "#ed3e1a",
          700: "#c5300f",
        },
        ink: {
          900: "#0b1f33",
          700: "#1f3a52",
          500: "#5b7388",
        },
      },
    },
  },
  plugins: [],
};

export default config;
