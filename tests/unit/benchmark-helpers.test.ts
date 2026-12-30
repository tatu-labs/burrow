import { describe, expect, it } from "vitest";
import { createRandom, randomVectors } from "../../benchmarks/random.js";
import { median, percentile } from "../../benchmarks/statistics.js";

describe("randomVectors", () => {
  it("gives the same vectors for the same seed, and others for another seed", () => {
    const first = randomVectors(createRandom(1), 3, 4);
    expect(randomVectors(createRandom(1), 3, 4)).toEqual(first);
    expect(randomVectors(createRandom(2), 3, 4)).not.toEqual(first);
  });

  it("spreads values evenly between -1 and 1", () => {
    const values = randomVectors(createRandom(1), 100, 100).flatMap((v) => [...v]);
    expect(values).toHaveLength(10_000);
    expect(Math.min(...values)).toBeGreaterThanOrEqual(-1);
    expect(Math.max(...values)).toBeLessThanOrEqual(1);
    for (const start of [-1, -0.5, 0, 0.5]) {
      const share = values.filter((v) => v >= start && v < start + 0.5).length / values.length;
      expect(share).toBeGreaterThan(0.23);
      expect(share).toBeLessThan(0.27);
    }
  });
});

describe("statistics", () => {
  it("takes the middle value, or the mean of the middle two", () => {
    expect(median([9, 1, 5])).toBe(5);
    expect(median([10, 1, 2, 4])).toBe(3);
  });

  it("takes the smallest value that covers the percentage", () => {
    const oneToTwoHundred = Array.from({ length: 200 }, (_, i) => 200 - i);
    expect(percentile(oneToTwoHundred, 95)).toBe(190);
    expect(percentile([7], 95)).toBe(7);
  });

  it("does not reorder the samples", () => {
    const samples = [3, 1, 2];
    median(samples);
    percentile(samples, 95);
    expect(samples).toEqual([3, 1, 2]);
  });
});
