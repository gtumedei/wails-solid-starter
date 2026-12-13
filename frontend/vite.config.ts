import solid from "@solidjs/vite-plugin"
import tailwind from "@tailwindcss/vite"
import wails from "@wailsio/runtime/plugins/vite"
import icons from "unplugin-icons/vite"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [
    solid({
      start: {
        document: "src/document.tsx",
        app: "src/app.tsx",
      },
      diagnostics: true,
    }),
    wails("./bindings"),
    tailwind(),
    icons({ compiler: "solid" }),
  ],
  server: {
    host: "127.0.0.1",
    port: Number(process.env.WAILS_VITE_PORT) || 9245,
    strictPort: true,
  },
  build: {
    target: "esnext",
    assetsInlineLimit: 0,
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
