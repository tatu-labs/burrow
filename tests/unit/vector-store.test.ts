import { describe, expect, it } from "vitest";
import { InvalidInputError } from "../../src/core/errors.js";
import { VectorStore } from "../../src/core/vector-store.js";

const vec = (...values: number[]) => new Float32Array(values);

describe("VectorStore", () => {
  it("starts empty and counts what is inserted", () => {
    const store = new VectorStore(2);
    expect(store.size).toBe(0);
    store.insert("a", vec(1, 2));
    store.insert("b", vec(3, 4));
    expect(store.size).toBe(2);
  });

  it("keeps the id, vector and metadata of each record", () => {
    const store = new VectorStore(2);
    store.insert("a", vec(1, 2), { title: "First" });
    store.insert("b", vec(3, 4));
    expect([...store.records()]).toEqual([
      { id: "a", vector: vec(1, 2), metadata: { title: "First" } },
      { id: "b", vector: vec(3, 4) },
    ]);
  });

  it("is not affected when the caller changes the vector after insert", () => {
    const store = new VectorStore(2);
    const vector = vec(1, 2);
    store.insert("a", vector);
    vector[0] = 99;
    expect([...store.records()][0]?.vector).toEqual(vec(1, 2));
  });

  it.each([0, -1, 1.5, NaN, Infinity])("rejects %s as a dimension", (dimension) => {
    expect(() => new VectorStore(dimension)).toThrow(InvalidInputError);
  });

  it("rejects an empty id", () => {
    const store = new VectorStore(2);
    expect(() => store.insert("", vec(1, 2))).toThrow(InvalidInputError);
    expect(store.size).toBe(0);
  });

  it("rejects a duplicate id and keeps the original record", () => {
    const store = new VectorStore(2);
    store.insert("a", vec(1, 2));
    expect(() => store.insert("a", vec(3, 4))).toThrow(InvalidInputError);
    expect([...store.records()]).toEqual([{ id: "a", vector: vec(1, 2) }]);
  });

  it.each([
    ["too few dimensions", vec(1)],
    ["too many dimensions", vec(1, 2, 3)],
    ["NaN", vec(1, NaN)],
    ["Infinity", vec(1, Infinity)],
    ["-Infinity", vec(1, -Infinity)],
    ["only zeros", vec(0, 0)],
  ])("rejects a vector with %s, and its id stays free", (_, vector) => {
    const store = new VectorStore(2);
    expect(() => store.insert("a", vector)).toThrow(InvalidInputError);
    expect(store.size).toBe(0);
    store.insert("a", vec(1, 2));
    expect(store.size).toBe(1);
  });
});
