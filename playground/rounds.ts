import { rankByMeaning } from "./ranking.js";
import savedVectors from "./sample-vectors.json" with { type: "json" };
import { sampleTexts } from "./samples.js";

export interface Round {
  query: string;
  /** The burrows on the page: positions in the list of sample sentences. */
  burrows: readonly number[];
}

/** The first question goes right. In the second, no burrow has the answer. */
export const rounds: readonly Round[] = [
  { query: "I can't log in", burrows: [1, 0, 9, 2] },
  { query: "Keep my email notifications on", burrows: [8, 3, 5, 6] },
];

const vectors = savedVectors.map((values) => new Float32Array(values));

/** Asks the real engine. Returns the burrows of a round, closest first. */
export function dig({ query, burrows }: Round): { index: number; score: number }[] {
  const ranking = rankByMeaning(
    vectors[sampleTexts.indexOf(query)]!,
    burrows.map((index) => vectors[index]!),
    burrows.length,
  );
  return ranking.map(({ index, score }) => ({ index: burrows[index]!, score }));
}
