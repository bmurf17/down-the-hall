import type { Config } from "tailwindcss";

const hsl = (variable: string) => `hsl(var(${variable}) / <alpha-value>)`;

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      fontFamily: {
        sans: ["var(--font-archivo)", "system-ui", "sans-serif"],
        display: ["var(--font-archivo)", "system-ui", "sans-serif"],
        mono: [
          "var(--font-space-mono)",
          "ui-monospace",
          "SFMono-Regular",
          "monospace",
        ],
        // Legacy alias: existing headings use `font-serif`. Point them at the
        // editorial display face until each surface is migrated.
        serif: ["var(--font-archivo)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        hard: "3px 3px 0 hsl(var(--foreground))",
        "hard-sm": "2px 2px 0 hsl(var(--foreground))",
        paper: "0 1px 0 hsl(var(--foreground) / 0.05)",
      },
      animation: {
        "fade-in-grow": "fade-in 400ms, grow 400ms",
        "stamp-in": "stamp-in 450ms cubic-bezier(0.22, 1, 0.36, 1) both",
      },
      keyframes: {
        "stamp-in": {
          from: {
            opacity: "0",
            transform: "scale(1.8) rotate(-18deg)",
          },
          to: {
            opacity: "1",
            transform: "scale(1) rotate(-8deg)",
          },
        },
        grow: {
          from: {
            transform: "scale(0.75)",
          },
          to: {
            transform: "scale(1)",
          },
        },
        "fade-in": {
          from: {
            opacity: "0",
          },
          to: {
            opacity: "1",
          },
        },
      },
      colors: {
        background: hsl("--background"),
        foreground: hsl("--foreground"),
        text: hsl("--foreground"),
        paper: hsl("--background"),
        ink: hsl("--foreground"),
        navbar: {
          DEFAULT: hsl("--navbar"),
          foreground: hsl("--navbar-foreground"),
        },
        card: {
          DEFAULT: hsl("--card"),
          foreground: hsl("--card-foreground"),
        },
        popover: {
          DEFAULT: hsl("--popover"),
          foreground: hsl("--popover-foreground"),
        },
        primary: {
          DEFAULT: hsl("--primary"),
          foreground: hsl("--primary-foreground"),
        },
        secondary: {
          DEFAULT: hsl("--secondary"),
          foreground: hsl("--secondary-foreground"),
        },
        muted: {
          DEFAULT: hsl("--muted"),
          foreground: hsl("--muted-foreground"),
        },
        accent: {
          DEFAULT: hsl("--accent"),
          foreground: hsl("--accent-foreground"),
        },
        destructive: {
          DEFAULT: hsl("--destructive"),
          foreground: hsl("--destructive-foreground"),
        },
        rule: hsl("--rule"),
        stamp: hsl("--stamp"),
        highlight: {
          DEFAULT: hsl("--highlight"),
          foreground: hsl("--highlight-foreground"),
        },
        border: hsl("--border"),
        input: hsl("--input"),
        ring: hsl("--ring"),
        chart: {
          1: hsl("--chart-1"),
          2: hsl("--chart-2"),
          3: hsl("--chart-3"),
          4: hsl("--chart-4"),
          5: hsl("--chart-5"),
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
