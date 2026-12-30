import { search } from "../src/core/search.js";
import { VectorStore } from "../src/core/vector-store.js";

/** One sentence per line. Blank lines and spaces around a sentence are dropped. */
export function parseSentences(text: string): string[] {
  return text.split("\n").map((line) => line.trim()).filter((line) => line !== "");
}

/** Ranks sentence vectors with the engine and returns their positions, best first. */
export function rankByMeaning(
  query: Float32Array,
  sentences: readonly Float32Array[],
  k: number,
): { index: number; score: number }[] {
  const store = new VectorStore(query.length);
  // The position is the id, because two sentences can have the same text. The
  // zeros in front keep ties in list order: as text, "10" comes before "2".
  sentences.forEach((vector, index) => store.insert(String(index).padStart(6, "0"), vector));
  return search(store, query, k).map(({ id, score }) => ({ index: Number(id), score }));
}
