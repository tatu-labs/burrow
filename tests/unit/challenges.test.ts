import { describe, expect, it } from "vitest";
import { challenges, matches } from "../../playground/challenges.js";
import { runCode } from "../../playground/run-code.js";

const passes = (index: number, last: string) => {
  const { name, calls, expected } = challenges[index]!;
  const code = [...challenges.slice(0, index).map(({ solution }) => solution), last].join("\n");
  return runCode(code, name, calls).map((outcome, i) => outcome.ok && matches(outcome.value, expected[i]));
};

describe("the build-it challenges", () => {
  it.each(challenges.map(({ name }, i) => ({ name, i })))("accepts the shown solution for $name", ({ i }) => {
    expect(passes(i, challenges[i]!.solution)).toEqual([true, true, true]);
  });

  it.each(challenges.map(({ name }, i) => ({ name, i })))("rejects the empty start of $name", ({ i }) => {
    expect(passes(i, challenges[i]!.starter)).toEqual([false, false, false]);
  });

  it("rejects a search that ranks by dot product", () => {
    const wrong = challenges[3]!.solution.replace("cosineSimilarity", "dotProduct");
    expect(passes(3, wrong)).toContain(false);
  });
});

describe("running a learner's code", () => {
  it("reports broken code and errors instead of throwing", () => {
    expect(runCode("function f( {", "f", [[]])[0]).toMatchObject({ ok: false });
    expect(runCode("function f() { throw new Error('no'); }", "f", [[]])[0]).toEqual({ ok: false, message: "Error: no" });
  });

  it("gives each call its own copy of the data", () => {
    const list = [2, 1];
    runCode("function f(a) { a.sort(); return a; }", "f", [[list]]);
    expect(list).toEqual([2, 1]);
  });
});
