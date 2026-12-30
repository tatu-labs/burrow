import { describe, expect, it } from "vitest";
import { DIMENSION } from "../../playground/embed.js";
import { parseSentences, rankByMeaning } from "../../playground/ranking.js";
import savedVectors from "../../playground/sample-vectors.json" with { type: "json" };
import { sampleQueries, sampleSentences, sampleTexts } from "../../playground/samples.js";
import { magnitude } from "../../src/core/similarity.js";

const vec = (...values: number[]) => new Float32Array(values);

describe("parseSentences", () => {
  it("takes one sentence per line and drops blank lines", () => {
    expect(parseSentences("  one \r\n\n   \ntwo")).toEqual(["one", "two"]);
    expect(parseSentences(" \n ")).toEqual([]);
  });
});

describe("rankByMeaning", () => {
  it("returns positions, best first", () => {
    const ranking = rankByMeaning(vec(1, 0), [vec(0, 1), vec(2, 0), vec(1, 1)], 2);
    expect(ranking.map((result) => result.index)).toEqual([1, 2]);
    expect(ranking[0]?.score).toBeCloseTo(1, 5);
  });

  it("keeps ties in list order, also past ten sentences", () => {
    const same = Array.from({ length: 12 }, () => vec(1, 0));
    expect(rankByMeaning(vec(1, 0), same, 12).map((result) => result.index)).toEqual([
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
    ]);
  });
});

describe("the saved sample vectors", () => {
  it("has one vector of the right size and length for every text", () => {
    expect(savedVectors).toHaveLength(sampleTexts.length);
    for (const values of savedVectors) {
      expect(values).toHaveLength(DIMENSION);
      expect(magnitude(new Float32Array(values))).toBeCloseTo(1, 3);
    }
  });

  // The page's notes describe these results, so they must stay true.
  it.each([
    ["I can't log in", "How to reset a forgotten password"],
    ["I want a refund", "Get your money back for a damaged item"],
    ["Can I speak with a human?", "Talk to a person on the support team"],
    ["Keep my email notifications on", "Turn off email notifications"],
  ])('finds for "%s": "%s"', (query, best) => {
    const vectors = savedVectors.map((values) => new Float32Array(values));
    const ranking = rankByMeaning(
      vectors[sampleTexts.indexOf(query)]!,
      vectors.slice(0, sampleSentences.length),
      1,
    );
    expect(sampleSentences[ranking[0]!.index]).toBe(best);
  });

  it("covers every example question above", () => {
    expect(sampleQueries).toHaveLength(4);
  });
});
