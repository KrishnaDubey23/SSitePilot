import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#172033",
        mist: "#eef2f7",
        moss: "#1f7a5b",
        ember: "#2563eb",
      },
      boxShadow: {
        soft: "0 20px 50px rgba(23, 32, 51, 0.10)",
      },
    },
  },
  plugins: [],
};

export default config;
