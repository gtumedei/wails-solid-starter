import Tailwind from "@tailwindcss/vite"
import Icons from "unplugin-icons/vite"
import { defineConfig } from "vite"
import Solid from "vite-plugin-solid"

export default defineConfig({
  plugins: [Solid(), Tailwind(), Icons({ compiler: "solid" })],
  resolve: {
    alias: [
      { find: "~", replacement: "/src" },
      { find: "~wailsjs", replacement: "/wailsjs" },
    ],
  },
})
