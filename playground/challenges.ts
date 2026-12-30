import { search } from "../src/core/search.js";
import { cosineSimilarity, dotProduct, magnitude } from "../src/core/similarity.js";
import { VectorStore } from "../src/core/vector-store.js";
import { movies } from "./movies.js";

export interface Challenge {
  name: string;
  title: string;
  task: string;
  hint: string;
  starter: string;
  solution: string;
  calls: readonly unknown[][];
  /** The right answers come from Burrow's own engine. */
  expected: readonly unknown[];
}

type Item = { id: string; vector: number[] };

export const items: Item[] = movies.map(({ title, action, romance }) => ({ id: title, vector: [action, romance] }));

const vector = (values: number[]) => new Float32Array(values);

function engineSearch(all: Item[], query: number[], k: number): string[] {
  const store = new VectorStore(query.length);
  for (const { id, vector: values } of all) store.insert(id, vector(values));
  return search(store, vector(query), k).map(({ id }) => id);
}

const pairs = [
  [[4, 1], [2, 3]],
  [[5, 1], [9, 9]],
  [[1, 2, 3], [4, -5, 6]],
];
const lengths = [[[3, 4]], [[5, 1]], [[1, 2, 2]]];
const directions = [
  [[4, 1], [8, 2]],
  [[1, 0], [0, 1]],
  [[5, 1], [9, 9]],
];
const searches: [Item[], number[], number][] = [
  [items, [5, 1], 3],
  [items, [1, 5], 2],
  [items, [7, 7], 1],
];

export const challenges: readonly Challenge[] = [
  {
    name: "dotProduct",
    title: "Dot product",
    task: "Multiply the matching numbers, then add the results. It has to work for lists of any length.",
    hint: "Start a sum at 0. In a loop, add a[i] * b[i].",
    starter: `function dotProduct(a, b) {
  // For [4, 1] and [2, 3]: 4 × 2 + 1 × 3 = 11

}`,
    solution: `function dotProduct(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}`,
    calls: pairs,
    expected: pairs.map(([a, b]) => dotProduct(vector(a!), vector(b!))),
  },
  {
    name: "magnitude",
    title: "Length",
    task: "Return the length of an arrow: square each number, add the squares, and take the square root.",
    hint: "A number times itself is its square, so dotProduct(a, a) gives you the sum of the squares.",
    starter: `function magnitude(a) {
  // For [3, 4] the length is 5. You can call your dotProduct.

}`,
    solution: `function magnitude(a) {
  return Math.sqrt(dotProduct(a, a));
}`,
    calls: lengths,
    expected: lengths.map(([a]) => magnitude(vector(a!))),
  },
  {
    name: "cosineSimilarity",
    title: "Cosine similarity",
    task: "Remove the lengths, so that only the direction counts. Divide the dot product by both lengths.",
    hint: "Multiply the two lengths first, then divide the dot product by the result.",
    starter: `function cosineSimilarity(a, b) {
  // The same direction gives 1, and a right angle gives 0.

}`,
    solution: `function cosineSimilarity(a, b) {
  return dotProduct(a, b) / (magnitude(a) * magnitude(b));
}`,
    calls: directions,
    expected: directions.map(([a, b]) => cosineSimilarity(vector(a!), vector(b!))),
  },
  {
    name: "search",
    title: "Search",
    task: "Score every item against the query, put the best first, and return the ids of the best k.",
    hint: "Use map to give each item a score, sort with (x, y) => y.score - x.score, then use slice(0, k).",
    starter: `function search(items, query, k) {
  // An item looks like { id: "Hard Landing", vector: [10, 2] }

}`,
    solution: `function search(items, query, k) {
  return items
    .map((item) => ({ id: item.id, score: cosineSimilarity(item.vector, query) }))
    .sort((x, y) => y.score - x.score)
    .slice(0, k)
    .map((item) => item.id);
}`,
    calls: searches,
    expected: searches.map(([all, query, k]) => engineSearch(all, query, k)),
  },
];

/** Numbers may differ by a rounding error. Lists must have the same values in the same order. */
export function matches(value: unknown, expected: unknown): boolean {
  if (typeof expected === "number") return typeof value === "number" && Math.abs(value - expected) < 1e-5;
  if (Array.isArray(expected)) {
    return Array.isArray(value) && value.length === expected.length && expected.every((item, i) => value[i] === item);
  }
  return value === expected;
}
