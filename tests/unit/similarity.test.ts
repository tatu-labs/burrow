import { describe, expect, it } from "vitest";
import { InvalidInputError } from "../../src/core/errors.js";
import {
  cosineSimilarity,
  dotProduct,
  magnitude,
} from "../../src/core/similarity.js";

// Float32Array keeps about 7 significant digits, so results are compared to
// 5 decimal places instead of exactly.
const DECIMAL_PLACES = 5;

const vec = (...values: number[]) => new Float32Array(values);

describe("dotProduct", () => {
  it("computes a small example", () => {
    expect(dotProduct(vec(1, 2, 3), vec(4, 5, 6))).toBeCloseTo(32, DECIMAL_PLACES);
  });

  it("is zero for orthogonal vectors", () => {
    expect(dotProduct(vec(1, 0), vec(0, 1))).toBeCloseTo(0, DECIMAL_PLACES);
  });

  it("can be negative", () => {
    expect(dotProduct(vec(1, 2), vec(-3, -1))).toBeCloseTo(-5, DECIMAL_PLACES);
  });

  it("throws when dimensions differ", () => {
    expect(() => dotProduct(vec(1, 2), vec(1, 2, 3))).toThrow(InvalidInputError);
    expect(() => dotProduct(vec(1, 2, 3), vec(1, 2))).toThrow(InvalidInputError);
  });
});

describe("magnitude", () => {
  it("is 5 for (3, 4)", () => {
    expect(magnitude(vec(3, 4))).toBeCloseTo(5, DECIMAL_PLACES);
  });

  it("is 0 for a zero vector", () => {
    expect(magnitude(vec(0, 0, 0))).toBe(0);
  });
});

describe("cosineSimilarity", () => {
  it("is 1 for identical vectors", () => {
    expect(cosineSimilarity(vec(1, 2, 3), vec(1, 2, 3))).toBeCloseTo(1, DECIMAL_PLACES);
  });

  it("is 0 for orthogonal vectors", () => {
    expect(cosineSimilarity(vec(1, 0), vec(0, 1))).toBeCloseTo(0, DECIMAL_PLACES);
  });

  it("is -1 for opposite vectors", () => {
    expect(cosineSimilarity(vec(1, 2), vec(-1, -2))).toBeCloseTo(-1, DECIMAL_PLACES);
  });

  it("ignores vector length", () => {
    // These pairs are 45 degrees apart, whatever their lengths.
    expect(cosineSimilarity(vec(1, 0), vec(1, 1))).toBeCloseTo(Math.SQRT1_2, DECIMAL_PLACES);
    expect(cosineSimilarity(vec(10, 0), vec(0.5, 0.5))).toBeCloseTo(Math.SQRT1_2, DECIMAL_PLACES);
  });

  it("throws when either vector is a zero vector", () => {
    expect(() => cosineSimilarity(vec(0, 0), vec(1, 2))).toThrow(InvalidInputError);
    expect(() => cosineSimilarity(vec(1, 2), vec(0, 0))).toThrow(InvalidInputError);
  });

  it("throws when dimensions differ", () => {
    expect(() => cosineSimilarity(vec(1, 2), vec(1, 2, 3))).toThrow(InvalidInputError);
    expect(() => cosineSimilarity(vec(1, 2, 3), vec(1, 2))).toThrow(InvalidInputError);
  });

  it.each([NaN, Infinity, -Infinity])("throws when a value is %s", (bad) => {
    expect(() => cosineSimilarity(vec(1, bad), vec(1, 2))).toThrow(InvalidInputError);
    expect(() => cosineSimilarity(vec(1, 2), vec(1, bad))).toThrow(InvalidInputError);
  });
});
