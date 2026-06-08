import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const rootDir = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: rootDir,
  cacheDir: resolve(rootDir, "node_modules/.vite"),
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    fs: {
      strict: true,
      allow: [rootDir]
    }
  },
  preview: {
    host: "127.0.0.1"
  },
  optimizeDeps: {
    noDiscovery: true,
    entries: [resolve(rootDir, "src/main.jsx")],
    include: []
  }
});
