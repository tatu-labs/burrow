import { describe, expect, it } from "vitest";
import { concepts } from "../../playground/concepts.js";
import { layers, trace } from "../../playground/layers.js";
import { cosineSimilarity } from "../../src/core/similarity.js";

describe("the quiz questions", () => {
  it.each(concepts)('has its answer among different choices: "$question"', ({ choices, answer }) => {
    expect(choices).toContain(answer);
    expect(new Set(choices).size).toBe(choices.length);
  });

  it("agrees with the engine about an arrow that is twice as long", () => {
    const a = new Float32Array([4, 1]);
    const b = new Float32Array([8, 2]);
    expect(cosineSimilarity(a, b)).toBeCloseTo(Number(concepts[0]!.answer), 6);
  });
});

describe("the seven layers", () => {
  it("has seven, and Burrow has four of them", () => {
    expect(layers).toHaveLength(7);
    expect(layers.filter(({ built }) => built).map(({ name }) => name)).toEqual([
      "API",
      "Query",
      "Distance math",
      "Storage",
    ]);
  });

  it("follows a search only through layers that exist in the list", () => {
    const names = layers.map(({ name }) => name);
    for (const { layer } of trace) expect(names).toContain(layer);
  });
});
