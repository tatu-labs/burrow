import { describe, expect, it } from "vitest";
import { sharedWords } from "../../playground/keywords.js";
import { dig, rounds } from "../../playground/rounds.js";
import { sampleSentences } from "../../playground/samples.js";

const best = (number: number) => sampleSentences[dig(rounds[number]!)[0]!.index]!;

// The first page tells a story. These tests keep the story true.
describe("the two rounds on the first page", () => {
  it("finds the answer to the first question without any shared word", () => {
    expect(best(0)).toBe("How to reset a forgotten password");
    expect(sharedWords(rounds[0]!.query, best(0))).toEqual([]);
  });

  it("finds the opposite of what the second question asks", () => {
    expect(best(1)).toBe("Turn off email notifications");
  });

  it("ranks every burrow of a round once", () => {
    for (const round of rounds) {
      expect(dig(round).map(({ index }) => index).sort()).toEqual([...round.burrows].sort());
    }
  });
});
