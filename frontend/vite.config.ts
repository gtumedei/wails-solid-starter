import Autoprefixer from "autoprefixer"
import Tailwind from "tailwindcss"
import Nesting from "tailwindcss/nesting"
import Icons from "unplugin-icons/vite"
import { defineConfig } from "vite"
import Solid from "vite-plugin-solid"

export default defineConfig({
  plugins: [Solid(), Icons({ compiler: "solid" })],
  css: {
    postcss: {
      plugins: [Nesting(), Tailwind(), Autoprefixer()],
    },
  },
  resolve: {
    alias: [
      { find: "~", replacement: "/src" },
      { find: "~wailsjs", replacement: "/wailsjs" },
    ],
  },
})
