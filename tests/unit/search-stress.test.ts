import { expect, it } from "vitest";
import { createRandom, randomVectors } from "../../benchmarks/random.js";
import { search } from "../../src/core/search.js";
import { VectorStore } from "../../src/core/vector-store.js";

/** Cosine written another way, so it does not share a mistake with the engine. */
function cosineByUnitVectors(a: Float32Array, b: Float32Array): number {
  const lengthA = Math.hypot(...a);
  const lengthB = Math.hypot(...b);
  return a.reduce((sum, value, i) => sum + (value / lengthA) * (b[i]! / lengthB), 0);
}

it("agrees with a second, separate search on 2,000 random collections", () => {
  // Seeded, so a failure can be repeated.
  const random = createRandom(42);
  const upTo = (max: number) => 1 + Math.floor(random() * max);

  for (let round = 0; round < 2_000; round++) {
    const dimension = upTo(16);
    const vectors = randomVectors(random, upTo(40), dimension);
    // Repeating one vector makes a tie, which must be ordered by id.
    vectors.push(vectors[0]!);
    const [query] = randomVectors(random, 1, dimension);
    const k = upTo(50);

    const store = new VectorStore(dimension);
    vectors.forEach((vector, i) => store.insert(`v${i}`, vector));
    const results = search(store, query!, k);

    const expected = vectors.map((v) => cosineByUnitVectors(query!, v)).sort((a, b) => b - a).slice(0, k);
    expect(results).toHaveLength(expected.length);
    results.forEach(({ id, score }, i) => {
      expect(score).toBeCloseTo(expected[i]!, 9);
      expect(score).toBeCloseTo(cosineByUnitVectors(query!, vectors[Number(id.slice(1))]!), 9);
      const next = results[i + 1];
      if (next?.score === score) expect(id < next.id).toBe(true);
    });
    expect(new Set(results.map(({ id }) => id)).size).toBe(results.length);
  }
});
