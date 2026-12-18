import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#101a2b",
        steel: "#68758a",
        signal: "#3978df",
      },
    },
  },
  plugins: [],
} satisfies Config;
