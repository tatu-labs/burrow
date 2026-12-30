import { challenges, items, matches, type Challenge } from "./challenges.js";
import { $ } from "./dom.js";
import type { Outcome } from "./run-code.js";

const TIME_LIMIT = 2000;
const STORAGE_KEY = "burrow-build";

const code = $<HTMLTextAreaElement>("#code");
const check = $<HTMLButtonElement>("#check");
const next = $<HTMLButtonElement>("#next");

let current = 0;
/** The learner's code for each challenge, and which ones pass. */
let drafts = challenges.map(({ starter }) => starter);
let passed = challenges.map(() => false);

// ---------- Saving in this browser ----------

function save(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ drafts, passed }));
  } catch {
    // Saving is a bonus. Some browsers block it.
  }
}

function restore(): void {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (saved?.drafts?.length !== challenges.length || saved?.passed?.length !== challenges.length) return;
    drafts = saved.drafts.map(String);
    passed = saved.passed.map(Boolean);
    const open = passed.indexOf(false);
    current = open === -1 ? challenges.length - 1 : open;
  } catch {
    // Broken data is ignored, so the page starts fresh.
  }
}

// ---------- Running the code ----------

function run(source: string, name: string, calls: readonly unknown[][]): Promise<Outcome[]> {
  return new Promise((resolve) => {
    const worker = new Worker(new URL("./runner.ts", import.meta.url), { type: "module" });
    const finish = (outcomes: Outcome[]) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(outcomes);
    };
    const fail = (message: string) => finish(calls.map(() => ({ ok: false, message })));
    const timer = setTimeout(() => fail("It took too long. Is there an endless loop?"), TIME_LIMIT);
    worker.addEventListener("message", ({ data }: MessageEvent<Outcome[]>) => finish(data));
    worker.addEventListener("error", () => fail("The code could not run"));
    worker.postMessage({ code: source, name, calls });
  });
}

/** The learner's earlier functions come first, so later ones can call them. */
const sourceUpTo = (index: number) => drafts.slice(0, index + 1).join("\n\n");

// ---------- Showing ----------

function text(value: unknown): string {
  if (typeof value === "number") return String(Number(value.toFixed(4)));
  return JSON.stringify(value) ?? String(value);
}

function callText({ name }: Challenge, args: readonly unknown[]): string {
  const shown = args.map((arg) => (arg === items ? "movies" : JSON.stringify(arg)));
  return `${name}(${shown.join(", ")})`;
}

function showChecks(challenge: Challenge, outcomes: Outcome[]): void {
  $("#checks").replaceChildren(
    ...challenge.calls.map((args, i) => {
      const outcome = outcomes[i]!;
      const good = outcome.ok && matches(outcome.value, challenge.expected[i]);
      const row = document.createElement("li");
      row.className = good ? "good" : "bad";
      const call = document.createElement("code");
      call.textContent = callText(challenge, args);
      const result = document.createElement("p");
      result.textContent = good
        ? `Passed: ${text(challenge.expected[i])}`
        : outcome.ok
          ? `Expected ${text(challenge.expected[i])}, but got ${text(outcome.value)}`
          : outcome.message;
      row.append(call, result);
      return row;
    }),
  );
}

function showSteps(): void {
  $("#challenges").replaceChildren(
    ...challenges.map(({ title }, i) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = passed[i] ? `${title} ✓` : title;
      button.setAttribute("aria-label", passed[i] ? `${title}, done` : title);
      if (i === current) button.setAttribute("aria-current", "step");
      // Each function uses the ones before it, so they open in order.
      button.disabled = passed.slice(0, i).includes(false);
      button.addEventListener("click", () => open(i));
      item.append(button);
      return item;
    }),
  );
  next.hidden = !passed[current] || current === challenges.length - 1;
}

function open(index: number): void {
  current = index;
  const { title, task, hint, solution } = challenges[index]!;
  $("#title").textContent = title;
  $("#task").textContent = task;
  $("#hint").textContent = hint;
  $("#solution").textContent = solution;
  for (const details of document.querySelectorAll("details")) details.open = false;
  code.value = drafts[index]!;
  $("#checks").replaceChildren();
  $("#result").textContent = "";
  showSteps();
}

async function showEngine(): Promise<void> {
  const done = !passed.includes(false);
  $("#yours").toggleAttribute("hidden", !done);
  if (!done) return;
  const taste = [$<HTMLInputElement>("#action").valueAsNumber, $<HTMLInputElement>("#romance").valueAsNumber];
  $("#action-value").textContent = String(taste[0]);
  $("#romance-value").textContent = String(taste[1]);
  const [outcome] = await run(sourceUpTo(challenges.length - 1), "search", [[items, taste, 3]]);
  const found = outcome?.ok && Array.isArray(outcome.value) ? outcome.value : [];
  $("#found").replaceChildren(
    ...found.map((id) => {
      const item = document.createElement("li");
      item.textContent = String(id);
      return item;
    }),
  );
}

// ---------- Events ----------

async function checkCode(): Promise<void> {
  const index = current;
  const challenge = challenges[index]!;
  check.disabled = true;
  $("#result").textContent = "Running…";
  const outcomes = await run(sourceUpTo(index), challenge.name, challenge.calls);
  check.disabled = false;
  // The learner may have opened another function while this one ran.
  if (index !== current) return;
  const good = outcomes.filter((outcome, i) => outcome.ok && matches(outcome.value, challenge.expected[i])).length;
  passed[index] = good === challenge.calls.length;
  save();
  showChecks(challenge, outcomes);
  $("#result").textContent = passed[index]
    ? "All checks pass. Your answers match Burrow's engine."
    : `${good} of ${challenge.calls.length} checks pass.`;
  showSteps();
  await showEngine();
}

code.addEventListener("input", () => {
  drafts[current] = code.value;
  // Later functions call this one, so they need a new check too.
  passed = passed.map((done, i) => done && i < current);
  save();
  showSteps();
  void showEngine();
});
code.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    void checkCode();
  }
});
check.addEventListener("click", () => void checkCode());
next.addEventListener("click", () => {
  open(current + 1);
  code.focus();
});
$("#reset").addEventListener("click", () => {
  code.value = challenges[current]!.starter;
  code.dispatchEvent(new Event("input"));
  $("#checks").replaceChildren();
  $("#result").textContent = "";
});
for (const input of document.querySelectorAll("#yours input")) input.addEventListener("input", () => void showEngine());

restore();
open(current);
void showEngine();
