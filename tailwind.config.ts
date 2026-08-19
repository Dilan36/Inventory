import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "#FAF7F2",
        "cream-dark": "#E8DEC9",
        ink: "#3A3630",
        divider: "#E7DED2",
        tan: {
          DEFAULT: "#DEB295",
          light: "#F2E2D2",
          dark: "#C98F5F",
        },
        warn: {
          DEFAULT: "#B6604A",
          dark: "#9C4C38",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "1rem",
      },
    },
  },
  plugins: [],
};

export default config;
