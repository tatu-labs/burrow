import { rankByMeaning } from "./ranking.js";
import savedVectors from "./sample-vectors.json" with { type: "json" };
import { sampleSentences, sampleTexts } from "./samples.js";

/** How many sentences the visitor can choose from. */
export const CHOICES = 4;

export interface Match {
  sentence: string;
  score: number;
}

export interface Round {
  query: string;
  why: string;
  /** The engine's best matches, best first. The first one is the answer. */
  ranking: Match[];
  /** The same sentences in the order of the full list, so the place gives nothing away. */
  choices: string[];
}

/** The questions, and one sentence on why the engine answers as it does. */
const questions = [
  {
    query: "I can't log in",
    why: "The two share no words. The model still puts them close together, because they are about the same problem.",
  },
  {
    query: "I want a refund",
    why: 'The sentence never says "refund", but getting your money back means the same.',
  },
  {
    query: "Keep my email notifications on",
    why: "Surprise: that is the opposite of what the question asks. No sentence in the list says to keep them on, and the search does not warn you.",
  },
];

function vectorOf(text: string): Float32Array {
  const values = savedVectors[sampleTexts.indexOf(text)];
  if (!values) throw new Error(`No saved vector for: ${text}`);
  return new Float32Array(values);
}

/** Asks the real engine, so the results on the page are never typed in by hand. */
export function createRounds(): Round[] {
  const vectors = sampleSentences.map(vectorOf);
  return questions.map(({ query, why }) => {
    const found = rankByMeaning(vectorOf(query), vectors, CHOICES);
    return {
      query,
      why,
      ranking: found.map(({ index, score }) => ({ sentence: sampleSentences[index]!, score })),
      choices: found.map(({ index }) => index).sort((a, b) => a - b).map((index) => sampleSentences[index]!),
    };
  });
}
