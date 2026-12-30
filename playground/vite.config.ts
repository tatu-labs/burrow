import { defineConfig } from "vite";

const pages = ["index", "start", "cosine", "search", "meaning", "inside", "build", "play"];

export default defineConfig({
  // The pages import the real engine code from ../src and a drawing from ../docs.
  server: { fs: { allow: [".", "../src", "../docs"] } },
  // Each step of the path is a page of its own.
  build: { rolldownOptions: { input: pages.map((page) => `playground/${page}.html`) } },
});
