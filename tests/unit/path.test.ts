import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { layers } from "../../playground/layers.js";
import { symbols } from "../../playground/symbols.js";

const path = ["start", "cosine", "search", "meaning", "inside", "build", "play"];
const read = (page: string) => readFileSync(new URL(`../../playground/${page}.html`, import.meta.url), "utf8");
const menu = (html: string) =>
  [...html.slice(html.indexOf("<nav"), html.indexOf("</nav>")).matchAll(/href="\.\/(\w+)\.html"/g)].map((match) => match[1]);

describe("the learning path", () => {
  it.each(["index", ...path])("has the same menu on %s", (page) => {
    expect(menu(read(page))).toEqual(path);
  });

  it.each(path.map((page, i) => ({ page, i })))("numbers $page and links to the next step", ({ page, i }) => {
    const html = read(page);
    expect(html).toContain(`Step ${i + 1} of ${path.length}`);
    const next = path[i + 1];
    if (next) expect(html).toContain(`<a class="next" href="./${next}.html">`);
  });

  it("lists every step on the home page, in order", () => {
    const html = read("index");
    const list = html.slice(html.indexOf('class="levels"'));
    expect([...list.matchAll(/<li><a href="\.\/(\w+)\.html">/g)].map((match) => match[1]).slice(0, path.length)).toEqual(path);
  });
});

describe("the layer symbols", () => {
  it("has one for every layer", () => {
    expect(Object.keys(symbols)).toEqual(layers.map(({ name }) => name));
  });
});
