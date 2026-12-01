import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    isolate: true,
    setupFiles: ["./src/test/setup.ts"],
  },
  build: {
    sourcemap: false,
    minify: true,
  },
});
