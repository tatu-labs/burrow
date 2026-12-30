/** Runs a learner's function on each list of arguments. It returns results and never throws. */
export type Outcome = { ok: true; value: unknown } | { ok: false; message: string };

export function runCode(code: string, name: string, calls: readonly unknown[][]): Outcome[] {
  let fn: unknown;
  try {
    // The code comes from the person on this page and runs only in their browser.
    fn = new Function(`"use strict";\n${code}\nreturn ${name};`)();
  } catch (error) {
    return calls.map(() => ({ ok: false, message: String(error) }));
  }
  if (typeof fn !== "function") return calls.map(() => ({ ok: false, message: `${name} is not a function` }));
  return calls.map((args) => {
    try {
      return { ok: true, value: fn(...structuredClone(args)) };
    } catch (error) {
      return { ok: false, message: String(error) };
    }
  });
}
