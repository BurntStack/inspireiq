import { defineConfig } from "vite";
export default defineConfig({
  server: {
    host: "127.0.0.1",
    port: 5500,
    strictPort: true,
    headers: { "Cache-Control": "no-store" },
  },
  preview: { host: "127.0.0.1", port: 5500, strictPort: true },
});
