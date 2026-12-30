export interface Concept {
  question: string;
  choices: readonly string[];
  answer: string;
  why: string;
  /** The page that teaches it. */
  page: { href: string; name: string };
}

export const concepts: readonly Concept[] = [
  {
    question: "Arrow B points the same way as A, but it is twice as long. What is their cosine similarity?",
    choices: ["0.5", "1", "2"],
    answer: "1",
    why: "Cosine compares only the direction, and the direction is the same. The length does not count.",
    page: { href: "./cosine.html", name: "Two arrows" },
  },
  {
    question: "A movie wins only because its arrow is long. Which score ranked it?",
    choices: ["Dot product", "Cosine similarity", "The angle"],
    answer: "Dot product",
    why: "The dot product mixes direction and length, so a long arrow can win while pointing elsewhere.",
    page: { href: "./search.html", name: "Ranking" },
  },
  {
    question: "You add an approximate index, such as HNSW, to make search faster. What do you give up?",
    choices: ["The use of cosine similarity", "The ids of the vectors", "Some recall: it can miss true matches"],
    answer: "Some recall: it can miss true matches",
    why: "The index skips most vectors, and a true match can be among them. Exact search never misses one, but it compares everything.",
    page: { href: "./inside.html#cost", name: "Inside a database" },
  },
];
