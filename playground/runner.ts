import { runCode } from "./run-code.js";

// A worker, so that an endless loop can be stopped without freezing the page.
addEventListener("message", ({ data }: MessageEvent<{ code: string; name: string; calls: unknown[][] }>) => {
  let outcomes = runCode(data.code, data.name, data.calls);
  try {
    postMessage(outcomes);
  } catch {
    // Some values, such as functions, cannot leave the worker.
    outcomes = data.calls.map(() => ({ ok: false, message: "It returned something that is not data" }));
    postMessage(outcomes);
  }
});
