import { InvalidInputError } from "./errors.js";
import { cosineSimilarity } from "./similarity.js";
import type { Metadata, VectorStore } from "./vector-store.js";

export interface SearchResult {
  readonly id: string;
  /** Cosine similarity to the query, from -1 to 1. */
  readonly score: number;
  readonly metadata?: Metadata;
}

/**
 * Returns the K records most similar to the query, best first. Ties are
 * ordered by id. Returns every record if K is larger than the store.
 *
 * This is exact search: it scores every vector, so it cannot miss a better
 * match. The cost is that the work grows with the size of the store.
 *
 * @throws {InvalidInputError} if K is not a positive integer, or if the store
 * would not accept the query as a vector.
 */
export function search(store: VectorStore, query: Float32Array, k: number): SearchResult[] {
  // Checked here, not only while scoring, so bad input also fails on an empty store.
  if (!Number.isInteger(k) || k < 1) {
    throw new InvalidInputError(`K must be a positive integer, got ${k}`);
  }
  store.assertAccepts(query);

  const results: SearchResult[] = [];
  for (const { id, vector, metadata } of store.records()) {
    const score = cosineSimilarity(query, vector);
    results.push({ id, score, ...(metadata !== undefined && { metadata }) });
  }
  // Sorting everything does more work than keeping only the best K, but it is
  // easy to check by reading.
  return results.sort(byBestScore).slice(0, k);
}

function byBestScore(a: SearchResult, b: SearchResult): number {
  if (a.score !== b.score) return b.score - a.score;
  // "<" compares code units, so the order is the same on every machine.
  // localeCompare would depend on the language settings. Ids are never equal.
  return a.id < b.id ? -1 : 1;
}
