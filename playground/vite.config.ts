import { defineConfig } from "vite";

export default defineConfig({
  // The pages import the real engine code from ../src.
  server: { fs: { allow: [".", "../src"] } },
  // Each experiment is a page of its own.
  build: { rolldownOptions: { input: ["playground/index.html", "playground/play.html", "playground/search.html", "playground/meaning.html"] } },
});
