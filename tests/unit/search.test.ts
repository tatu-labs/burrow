import { describe, expect, it } from "vitest";
import { InvalidInputError } from "../../src/core/errors.js";
import { search } from "../../src/core/search.js";
import { VectorStore } from "../../src/core/vector-store.js";

const DECIMAL_PLACES = 5;

const vec = (...values: number[]) => new Float32Array(values);

function storeOf(vectors: Record<string, Float32Array>): VectorStore {
  const store = new VectorStore(2);
  for (const [id, vector] of Object.entries(vectors)) store.insert(id, vector);
  return store;
}

const ids = (store: VectorStore, query: Float32Array, k: number) =>
  search(store, query, k).map((result) => result.id);

describe("search", () => {
  it("ranks movies by how closely they match a taste", () => {
    // Made-up vectors: (action, romance).
    const store = storeOf({
      "Letters in May": vec(1, 5),
      "Double Feature": vec(9, 9),
      "Hard Landing": vec(10, 2),
    });
    const results = search(store, vec(5, 1), 3);

    expect(results.map((result) => result.id)).toEqual([
      "Hard Landing",
      "Double Feature",
      "Letters in May",
    ]);
    // Worked out by hand: 52 / 52, 54 / sqrt(26 * 162) and 10 / 26.
    expect(results[0]?.score).toBeCloseTo(1, DECIMAL_PLACES);
    // Without the limit in cosineSimilarity, rounding gives 1.0000000000000002 here.
    expect(results[0]?.score).toBeLessThanOrEqual(1);
    expect(results[1]?.score).toBeCloseTo(0.83205, DECIMAL_PLACES);
    expect(results[2]?.score).toBeCloseTo(0.384615, DECIMAL_PLACES);
  });

  it("puts negative scores last", () => {
    const store = storeOf({ opposite: vec(-1, 0), right: vec(0, 1), same: vec(1, 0) });
    const results = search(store, vec(1, 0), 3);
    expect(results.map((result) => result.id)).toEqual(["same", "right", "opposite"]);
    expect(results[2]?.score).toBeCloseTo(-1, DECIMAL_PLACES);
  });

  it("orders ties by id, whatever the insertion order", () => {
    const v = vec(1, 2);
    expect(ids(storeOf({ a: v, b: v, c: v }), v, 3)).toEqual(["a", "b", "c"]);
    expect(ids(storeOf({ c: v, a: v, b: v }), v, 3)).toEqual(["a", "b", "c"]);
  });

  it("compares tied ids by code unit, not by language rules", () => {
    const v = vec(1, 2);
    // By code point, the emoji would come after "\uFF5E".
    const store = storeOf({ "\uFF5E": v, "é": v, a: v, "\u{1F600}": v, B: v });
    expect(ids(store, v, 5)).toEqual(["B", "a", "é", "\u{1F600}", "\uFF5E"]);
  });

  it("applies the tie rule before cutting to K", () => {
    const v = vec(1, 2);
    expect(ids(storeOf({ c: v, b: v, a: v }), v, 2)).toEqual(["a", "b"]);
  });

  it("returns only the K best", () => {
    const store = storeOf({ far: vec(0, 1), near: vec(2, 1), nearest: vec(1, 0) });
    expect(ids(store, vec(1, 0), 2)).toEqual(["nearest", "near"]);
  });

  it("returns every vector when K is larger than the store", () => {
    expect(ids(storeOf({ a: vec(1, 0), b: vec(0, 1) }), vec(1, 0), 10)).toEqual(["a", "b"]);
  });

  it("returns an empty list for an empty store", () => {
    expect(search(new VectorStore(2), vec(1, 0), 3)).toEqual([]);
  });

  it("returns metadata only for records that have it", () => {
    const store = new VectorStore(2);
    store.insert("a", vec(1, 0), { title: "First" });
    store.insert("b", vec(0, 1));
    const [first, second] = search(store, vec(1, 0), 2);
    expect(first?.metadata).toEqual({ title: "First" });
    expect(second).not.toHaveProperty("metadata");
  });

  it("is not affected when the caller changes a vector after insert", () => {
    const store = new VectorStore(2);
    const vector = vec(1, 0);
    store.insert("a", vector);
    vector.set([-1, 0]);
    expect(search(store, vec(1, 0), 1)[0]?.score).toBeCloseTo(1, DECIMAL_PLACES);
  });

  // An empty store has nothing to score, so it shows that the checks run first.
  describe.each([
    ["an empty store", storeOf({})],
    ["a filled store", storeOf({ a: vec(1, 2) })],
  ])("with %s", (_, store) => {
    it.each([0, -1, 1.5, NaN, Infinity])("rejects %s as K", (k) => {
      expect(() => search(store, vec(1, 2), k)).toThrow(InvalidInputError);
    });

    it.each([
      ["too few dimensions", vec(1)],
      ["too many dimensions", vec(1, 2, 3)],
      ["NaN", vec(1, NaN)],
      ["Infinity", vec(1, Infinity)],
      ["-Infinity", vec(1, -Infinity)],
      ["only zeros", vec(0, 0)],
    ])("rejects a query with %s", (_, query) => {
      expect(() => search(store, query, 1)).toThrow(InvalidInputError);
    });
  });
});
