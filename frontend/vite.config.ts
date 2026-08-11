import Tailwind from "@tailwindcss/vite"
import Wails from "@wailsio/runtime/plugins/vite"
import Icons from "unplugin-icons/vite"
import { defineConfig } from "vite"
import Solid from "vite-plugin-solid"

export default defineConfig({
  plugins: [Wails("./bindings"), Solid(), Tailwind(), Icons({ compiler: "solid" })],
  server: {
    host: "127.0.0.1",
    port: Number(process.env.WAILS_VITE_PORT) || 9245,
    strictPort: true,
  },
  resolve: {
    alias: [
      { find: "~", replacement: "/src" },
      {
        find: "~bindings",
        replacement: "/bindings/github.com/gtumedei/wails-solid-starter/backend/services",
      },
    ],
  },
})
