import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { search } from "../../src/core/search.js";
import { VectorStore } from "../../src/core/vector-store.js";

const text = readFileSync("playground/public/llms.txt", "utf8");
const linksUnder = (base: string) =>
  [...text.matchAll(/\]\((https:[^)]+)\)/g)]
    .map((match) => match[1]!)
    .filter((url) => url.startsWith(base))
    .map((url) => url.slice(base.length));

describe("llms.txt", () => {
  it("starts with a title and a summary, as the format asks", () => {
    expect(text).toMatch(/^# Burrow\n\n> /);
  });

  it("links only to files and pages that exist", () => {
    const files = linksUnder("https://raw.githubusercontent.com/tatu-labs/burrow/main/");
    const pages = linksUnder("https://tatu-labs.github.io/burrow/");
    expect(files.length).toBeGreaterThan(0);
    expect(pages.length).toBeGreaterThan(0);
    const missing = [...files, ...pages.map((page) => `playground/${page}`)].filter((path) => !existsSync(path));
    expect(missing).toEqual([]);
  });

  it("shows the result that the engine really gives", () => {
    const store = new VectorStore(2);
    store.insert("action-movie", new Float32Array([9, 1]), { title: "An action movie" });
    store.insert("romance-movie", new Float32Array([1, 9]));
    const [best] = search(store, new Float32Array([4, 1]), 1);
    expect(best?.id).toBe("action-movie");
    expect(text).toContain(`score: about ${best?.score.toFixed(3)}`);
  });
});
