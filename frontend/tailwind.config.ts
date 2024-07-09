import type { Config } from "tailwindcss"

export default {
  content: ["./index.html", "./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}"],
  theme: {
    fontFamily: {
      sans: ["Inter"],
      mono: [`"Fira Code"`],
    },
    extend: {},
  },
  plugins: [],
} satisfies Config
