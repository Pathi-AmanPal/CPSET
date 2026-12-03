import type { Config } from "tailwindcss";
import defaultColors from "tailwindcss/colors";

const config: Config = {
  content: [
    "./src/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        /* ── Restrained Dark Academic Palette ── */
        bg:            "#080A0D",   // primary background — almost-black charcoal
        "bg-surface":  "#0D1116",   // secondary background — slightly lighter charcoal
        "bg-elevated": "#121820",   // elevated surfaces — subtle dark graphite
        "border-subtle": "#28313B", // thin, low-contrast graphite borders

        /* Text hierarchy */
        "text-primary":   "#F2F4F5", // warm off-white
        "text-secondary": "#A5ADB6", // muted grey
        "text-tertiary":  "#6F7882", // subdued technical grey

        /* Accent — desaturated steel blue */
        accent:         "#6E8EAE",  // primary accent
        "accent-light": "#91A9C2",  // secondary accent (sparingly)
        highlight:      "#C9D5E1",  // pale metallic blue-grey for interactive states

        /* Legacy aliases — keep existing components from breaking */
        surface: "#0D1116",
        cobalt:  "#6E8EAE",
        royal:   "#F2F4F5",
        /* `violet` keeps the legacy steel-blue as its DEFAULT (text-violet, border-violet/50)
           while restoring Tailwind's real shades (violet-300, to-violet-500 …), which a plain
           string here used to wipe out site-wide. */
        violet:  { ...defaultColors.violet, DEFAULT: "#6E8EAE" },
        body:    "#A5ADB6",
        heading: "#F2F4F5",
        alert:   "#FF4466",
      },
      fontFamily: {
        heading: ["var(--font-inter)", "system-ui", "sans-serif"],
        body:    ["var(--font-inter)", "system-ui", "sans-serif"],
        mono:    ["var(--font-jetbrains-mono)", "Consolas", "monospace"],
      },
      animation: {
        "float":      "float 6s ease-in-out infinite",
        "slide-up":   "slide-up 0.5s ease-out",
        "marquee":    "marquee 30s linear infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%":      { transform: "translateY(-10px)" },
        },
        "slide-up": {
          "0%":   { opacity: "0", transform: "translateY(30px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        marquee: {
          "0%":   { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
