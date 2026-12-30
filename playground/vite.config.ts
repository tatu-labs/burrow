import { defineConfig } from "vite";

export default defineConfig({
  // The page imports the real engine code from ../src.
  server: { fs: { allow: [".", "../src"] } },
});
