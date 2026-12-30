import { describe, expect, it } from "vitest";
import { CHOICES, createRounds } from "../../playground/game.js";
import { rankByMeaning } from "../../playground/ranking.js";
import savedVectors from "../../playground/sample-vectors.json" with { type: "json" };
import { sampleSentences, sampleTexts } from "../../playground/samples.js";

const rounds = createRounds();

describe("the guessing game", () => {
  it("asks the three questions in order", () => {
    expect(rounds.map((round) => round.query)).toEqual([
      "I can't log in",
      "I want a refund",
      "Keep my email notifications on",
    ]);
  });

  it.each(rounds)('offers the engine\'s real top result for "$query"', ({ query, ranking, choices }) => {
    const vectors = savedVectors.map((values) => new Float32Array(values));
    const best = rankByMeaning(
      vectors[sampleTexts.indexOf(query)]!,
      vectors.slice(0, sampleSentences.length),
      1,
    )[0]!;
    expect(ranking[0]).toEqual({ sentence: sampleSentences[best.index], score: best.score });
    expect(choices).toContain(ranking[0]!.sentence);
  });

  it.each(rounds)('offers four different sentences for "$query", with their scores', ({ ranking, choices }) => {
    expect(new Set(choices).size).toBe(CHOICES);
    expect([...choices].sort()).toEqual(ranking.map((match) => match.sentence).sort());
    const scores = ranking.map((match) => match.score);
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
  });

  it("does not always put the answer in the same place", () => {
    expect(new Set(rounds.map(({ ranking, choices }) => choices.indexOf(ranking[0]!.sentence))).size).toBeGreaterThan(1);
  });

  it("ends with the opposite of what was asked", () => {
    expect(rounds[2]!.ranking[0]!.sentence).toBe("Turn off email notifications");
    // The page says that no sentence asks to keep them on.
    expect(sampleSentences.filter((sentence) => /notification/i.test(sentence))).toEqual([
      "Turn off email notifications",
    ]);
  });
});
