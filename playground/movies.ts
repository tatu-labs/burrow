import { dotProduct } from "../src/core/similarity.js";
import { VectorStore } from "../src/core/vector-store.js";

export interface Movie {
  title: string;
  action: number;
  romance: number;
}

/** Invented titles and numbers. No two point in the same direction. */
export const movies: readonly Movie[] = [
  { title: "Hard Landing", action: 10, romance: 2 },
  { title: "Iron Detour", action: 4, romance: 1 },
  { title: "Rooftop Chase", action: 6, romance: 3 },
  { title: "Two Tickets North", action: 3, romance: 2 },
  { title: "Double Feature", action: 9, romance: 9 },
  { title: "Slow Ferry Home", action: 3, romance: 6 },
  { title: "The Borrowed Waltz", action: 3, romance: 8 },
  { title: "Letters in May", action: 1, romance: 5 },
];

export function createMovieStore(): VectorStore {
  const store = new VectorStore(2);
  for (const { title, action, romance } of movies) {
    store.insert(title, new Float32Array([action, romance]));
  }
  return store;
}

/**
 * The ranking you would get from the dot product instead of cosine. The engine
 * offers only cosine search, so this lives here, as something to compare with.
 */
export function rankByDotProduct(
  store: VectorStore,
  query: Float32Array,
  k: number,
): { id: string; score: number }[] {
  return Array.from(store.records(), ({ id, vector }) => ({ id, score: dotProduct(query, vector) }))
    .sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1))
    .slice(0, k);
}
