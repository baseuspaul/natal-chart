import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { inspectAttr } from 'kimi-plugin-inspect-react'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [inspectAttr(), react()],
  server: {
    port: 3000,
  },
  optimizeDeps: {
    // swisseph-wasm грузит .wasm/.data через new URL(..., import.meta.url):
    // пребандлинг ломает относительные пути, поэтому исключаем пакет из optimizeDeps.
    exclude: ['swisseph-wasm'],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
