import { InvalidInputError } from "../src/core/errors.js";
import * as similarity from "../src/core/similarity.js";

interface Point {
  x: number;
  y: number;
}

type Result =
  | { kind: "value"; value: number }
  | { kind: "waiting" }
  | { kind: "invalid"; message: string }
  | { kind: "error"; message: string };

const LIMIT = 5;
const ARC_RADIUS = 0.9;

let engine: typeof similarity = similarity;
let a: Point = { x: 4, y: 1 };
let b: Point = { x: 2, y: 3 };

function $<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing element: ${selector}`);
  return element;
}

// ---------- Calling the engine ----------

/** Runs an engine function and sorts out what happened. */
function run(fn: () => number): Result {
  try {
    const value: unknown = fn();
    return typeof value === "number" && Number.isFinite(value)
      ? { kind: "value", value }
      : { kind: "error", message: `Returned ${String(value)}, expected a number` };
  } catch (error) {
    if (error instanceof InvalidInputError) return { kind: "invalid", message: error.message };
    if (error instanceof Error && error.message === "Not implemented") return { kind: "waiting" };
    return { kind: "error", message: `Unexpected error: ${String(error)}` };
  }
}

function format(value: number, digits = 3): string {
  const text = value.toFixed(digits);
  return Number(text) === 0 ? (0).toFixed(digits) : text;
}

function showCard(id: string, functionName: string, result: Result): void {
  const card = $<HTMLElement>(id);
  card.dataset["state"] = result.kind;
  const texts = {
    value: () => (result.kind === "value" ? format(result.value) : ""),
    waiting: () => `Waiting for your ${functionName}`,
    invalid: () => `Not defined here${"message" in result && result.message ? `: ${result.message}` : ""}`,
    error: () => ("message" in result ? result.message : ""),
  };
  $(`${id} dd`).textContent = texts[result.kind]();
}

function describe(cosine: number): string {
  if (Math.abs(cosine) > 1.001) return "Cosine similarity should stay between -1 and 1. Check your function.";
  if (cosine >= 0.999) return "Same direction.";
  if (cosine <= -0.999) return "Opposite directions.";
  if (cosine >= 0.5) return "Similar: they point in close directions.";
  if (cosine <= -0.5) return "Mostly opposite: they point away from each other.";
  if (cosine >= 0.1) return "Slightly similar: closer to 90 degrees than to the same direction.";
  if (cosine <= -0.1) return "Slightly opposite: a little past 90 degrees.";
  return "Unrelated: about 90 degrees apart.";
}

// ---------- Drawing ----------

const isZero = (p: Point) => p.x === 0 && p.y === 0;

/** Signed turn from A to B in radians, the short way round. Null if either has no direction. */
function turn(): number | null {
  if (isZero(a) || isZero(b)) return null;
  let angle = Math.atan2(b.y, b.x) - Math.atan2(a.y, a.x);
  if (angle > Math.PI) angle -= 2 * Math.PI;
  if (angle <= -Math.PI) angle += 2 * Math.PI;
  return angle;
}

function drawVector(name: "a" | "b", p: Point): void {
  // SVG's y axis points down, so y is flipped here and in pointFromEvent.
  const line = $(`#line-${name}`);
  line.setAttribute("x2", String(p.x));
  line.setAttribute("y2", String(-p.y));
  line.toggleAttribute("hidden", isZero(p));
  const tip = $(`#tip-${name}`);
  tip.setAttribute("transform", `translate(${p.x} ${-p.y})`);
  // The letter sits just past the tip, so it never covers the arrowhead.
  const direction = Math.atan2(p.y, p.x);
  const label = $(`#tip-${name} text`);
  label.setAttribute("x", String(0.6 * Math.cos(direction)));
  label.setAttribute("y", String(-0.6 * Math.sin(direction)));
  tip.setAttribute("aria-valuenow", p.x.toFixed(1));
  tip.setAttribute("aria-valuetext", `x ${p.x.toFixed(1)}, y ${p.y.toFixed(1)}`);
}

function drawArc(angle: number | null): void {
  if (angle === null) {
    $("#arc").setAttribute("d", "");
    return;
  }
  const start = Math.atan2(a.y, a.x);
  const at = (t: number) => `${ARC_RADIUS * Math.cos(t)} ${-ARC_RADIUS * Math.sin(t)}`;
  const sweep = angle > 0 ? 0 : 1;
  $("#arc").setAttribute(
    "d",
    `M${at(start)} A${ARC_RADIUS} ${ARC_RADIUS} 0 0 ${sweep} ${at(start + angle)}`,
  );
}

function render(): void {
  drawVector("a", a);
  drawVector("b", b);

  const angle = turn();
  drawArc(angle);
  const angleCard = $<HTMLElement>("#card-angle");
  angleCard.dataset["state"] = angle === null ? "invalid" : "value";
  $("#card-angle dd").textContent =
    angle === null
      ? "Not defined here: a zero vector has no direction"
      : `${format((Math.abs(angle) * 180) / Math.PI, 1)}°`;

  const va = new Float32Array([a.x, a.y]);
  const vb = new Float32Array([b.x, b.y]);
  showCard("#card-dot", "dotProduct", run(() => engine.dotProduct(va, vb)));
  showCard("#card-length-a", "magnitude", run(() => engine.magnitude(va)));
  showCard("#card-length-b", "magnitude", run(() => engine.magnitude(vb)));
  const cosine = run(() => engine.cosineSimilarity(va, vb));
  showCard("#card-cosine", "cosineSimilarity", cosine);
  $("#reading").textContent = cosine.kind === "value" ? describe(cosine.value) : "";
}

function drawGrid(): void {
  for (let i = -LIMIT; i <= LIMIT; i++) {
    for (const ends of [
      { x1: i, x2: i, y1: -LIMIT, y2: LIMIT },
      { x1: -LIMIT, x2: LIMIT, y1: i, y2: i },
    ]) {
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      for (const [key, value] of Object.entries(ends)) line.setAttribute(key, String(value));
      if (i === 0) line.classList.add("axis");
      $("#grid").append(line);
    }
  }
}

// ---------- Moving the vectors ----------

const clamp = (n: number) => Math.min(LIMIT, Math.max(-LIMIT, n));
const snap = (n: number) => Math.round(clamp(n) * 10) / 10;

function move(name: "a" | "b", p: Point): void {
  if (name === "a") a = p;
  else b = p;
  $("#message").textContent = "";
  render();
}

function pointFromEvent(event: PointerEvent): Point | null {
  const matrix = $<SVGSVGElement>("#plane").getScreenCTM();
  if (!matrix) return null;
  const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
  return { x: snap(p.x), y: snap(-p.y) };
}

function makeMovable(name: "a" | "b"): void {
  const tip = $<SVGGElement>(`#tip-${name}`);

  tip.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    tip.setPointerCapture(event.pointerId);
  });
  tip.addEventListener("pointermove", (event) => {
    if (!tip.hasPointerCapture(event.pointerId)) return;
    const p = pointFromEvent(event);
    if (p) move(name, p);
  });

  const directions: Record<string, Point> = {
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    ArrowUp: { x: 0, y: 1 },
    ArrowDown: { x: 0, y: -1 },
  };
  tip.addEventListener("keydown", (event) => {
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    const step = event.shiftKey ? 0.5 : 0.1;
    const p = name === "a" ? a : b;
    move(name, { x: snap(p.x + direction.x * step), y: snap(p.y + direction.y * step) });
  });
}

const reach = (p: Point) => Math.max(Math.abs(p.x), Math.abs(p.y));

function onButton(id: string, action: () => string | void): void {
  $(id).addEventListener("click", () => {
    const message = action();
    $("#message").textContent = message ?? "";
  });
}

function placeB(from: (p: Point) => Point): string | void {
  if (isZero(a)) return "A is a zero vector, so it has no direction. Move A first.";
  move("b", from(a));
}

onButton("#same", () =>
  placeB((p) => {
    // A different length from A, so the two tips don't sit on top of each other.
    const scale = reach(p) * 2 <= LIMIT ? 2 : 0.5;
    return { x: p.x * scale, y: p.y * scale };
  }),
);
onButton("#right-angle", () => placeB((p) => ({ x: -p.y, y: p.x })));
onButton("#opposite", () => placeB((p) => ({ x: -p.x, y: -p.y })));
onButton("#longer", () => {
  if (isZero(b)) return "B is a zero vector, so it has no direction to grow in. Move B first.";
  const scale = Math.min(1.25, LIMIT / reach(b));
  if (scale < 1.001) return "B already reaches the edge of the plane.";
  move("b", { x: b.x * scale, y: b.y * scale });
  return "B is longer. Its direction did not change.";
});

// ---------- Lesson ----------

const steps = [...document.querySelectorAll<HTMLElement>("#steps article")];
let current = 0;

function parsePoint(text: string | undefined): Point {
  const [x = 0, y = 0] = (text ?? "").split(",").map(Number);
  return { x, y };
}

function showStep(index: number): void {
  current = index;
  steps.forEach((step, i) => step.toggleAttribute("hidden", i !== index));
  const step = steps[index];
  move("a", parsePoint(step?.dataset["a"]));
  move("b", parsePoint(step?.dataset["b"]));
  $("#back").toggleAttribute("disabled", index === 0);
  $("#next").textContent = index === steps.length - 1 ? "Start again" : "Next";
}

$("#back").addEventListener("click", () => showStep(current - 1));
$("#next").addEventListener("click", () => showStep((current + 1) % steps.length));

drawGrid();
makeMovable("a");
makeMovable("b");
render();

// Saving similarity.ts updates the cards without losing the vectors' positions.
import.meta.hot?.accept("../src/core/similarity.ts", (updated) => {
  if (!updated) return;
  engine = updated as unknown as typeof similarity;
  render();
});
