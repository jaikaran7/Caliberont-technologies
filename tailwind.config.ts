import type { Config } from "tailwindcss";
const mix = (v: string) => `color-mix(in srgb, var(${v}) calc(<alpha-value> * 100%), transparent)`;
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: { DEFAULT: "1rem", sm: "1.5rem", lg: "2rem" }, screens: { sm: "640px", md: "768px", lg: "1024px", xl: "1280px", "2xl": "1400px" } },
    extend: {
      colors: { bg: mix("--bg"), sunken: mix("--bg-sunken"), surface: mix("--surface"), ink: mix("--ink"), muted: mix("--ink-muted"), line: mix("--line"), accent: mix("--accent") },
      fontFamily: { sans: ["var(--font-jost)", "system-ui", "sans-serif"], script: ["var(--font-script)", "cursive"] },
    },
  },
  plugins: [],
};
export default config;
