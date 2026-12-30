import { describe, expect, it } from "vitest";
import { rankByKeywords, sharedWords } from "../../playground/keywords.js";

describe("sharedWords", () => {
  it("finds words in both texts, ignoring case, punctuation and repeats", () => {
    expect(sharedWords("Reset my PASSWORD, password!", "How do I reset a password?")).toEqual([
      "reset",
      "password",
    ]);
  });

  it("ignores very common words", () => {
    expect(sharedWords("the cat is on the mat", "the dog is on the sofa")).toEqual([]);
  });

  it("matches whole words only", () => {
    expect(sharedWords("car", "a carpet")).toEqual([]);
    expect(sharedWords("log", "logged in")).toEqual([]);
  });

  it("keeps accents and apostrophes inside a word", () => {
    expect(sharedWords("São Paulo can't", "são paulo can’t")).toEqual(["são", "paulo", "can't"]);
  });

  it("finds nothing in an empty text", () => {
    expect(sharedWords("", "anything")).toEqual([]);
  });
});

describe("rankByKeywords", () => {
  it("puts texts sharing more words first, and leaves out texts sharing none", () => {
    const texts = ["bread recipe", "fresh sourdough bread recipe", "train times"];
    expect(rankByKeywords("sourdough bread recipe", texts)).toEqual([
      { index: 1, words: ["sourdough", "bread", "recipe"] },
      { index: 0, words: ["bread", "recipe"] },
    ]);
  });

  it("keeps the original order for ties", () => {
    expect(rankByKeywords("bread", ["bread b", "bread a"]).map((match) => match.index)).toEqual([0, 1]);
  });
});
