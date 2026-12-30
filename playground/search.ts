import { InvalidInputError } from "../src/core/errors.js";
import { search, type SearchResult } from "../src/core/search.js";
import { cosineSimilarity, dotProduct, magnitude } from "../src/core/similarity.js";
import { $, makeDraggable, svgElement } from "./dom.js";
import { createMovieStore, movies, rankByDotProduct } from "./movies.js";

const LIMIT = 10;

const store = createMovieStore();
const actionInput = $<HTMLInputElement>("#action");
const romanceInput = $<HTMLInputElement>("#romance");
const kInput = $<HTMLInputElement>("#k");

// ---------- Drawing ----------

/** The arrow and the title of each movie, so both can be highlighted. */
const drawings = new Map<string, SVGElement[]>();

function drawPlane(): void {
  for (let i = 0; i <= LIMIT; i++) {
    const vertical = svgElement("line", { x1: i, x2: i, y1: 0, y2: -LIMIT });
    const horizontal = svgElement("line", { x1: 0, x2: LIMIT, y1: -i, y2: -i });
    if (i === 0) for (const line of [vertical, horizontal]) line.classList.add("axis");
    $("#grid").append(vertical, horizontal);
  }
  for (const { title, action, romance } of movies) {
    const arrow = svgElement("g", { class: "movie" });
    arrow.append(
      svgElement("line", { x2: action, y2: -romance }),
      svgElement("circle", { cx: action, cy: -romance, r: 0.13 }),
    );
    // Titles near the right edge grow to the left, so they stay on the plane.
    // The rest sit below the tip, clear of arrows that pass above it.
    const nearEdge = action > LIMIT / 2;
    const label = svgElement("text", {
      class: "movie",
      x: nearEdge ? action + 0.3 : action + 0.2,
      y: nearEdge ? -romance - 0.35 : -romance + 0.45,
      "text-anchor": nearEdge ? "end" : "start",
    });
    label.textContent = title;
    $("#movies").append(arrow);
    $("#titles").append(label);
    drawings.set(title, [arrow, label]);
  }
}

function showRanking(selector: string, results: readonly { id: string; score: number }[], digits: number): void {
  $(selector).replaceChildren(
    ...results.map(({ id, score }) => {
      const item = document.createElement("li");
      const title = document.createElement("span");
      title.textContent = id;
      const value = document.createElement("strong");
      value.textContent = score.toFixed(digits);
      item.append(title, value);
      return item;
    }),
  );
}

/** Says in words how the two rankings differ. */
function compare(byCosine: readonly SearchResult[], byDot: readonly { id: string }[]): string {
  const found = new Set(byCosine.map((result) => result.id));
  const intruder = byDot.find((result) => !found.has(result.id));
  const movie = movies.find(({ title }) => title === intruder?.id);
  if (movie) {
    const length = magnitude(new Float32Array([movie.action, movie.romance]));
    return `${movie.title} gets into the dot product list because its arrow is long (${length.toFixed(1)}), not because it points closer to your taste.`;
  }
  const sameOrder = byCosine.every((result, i) => result.id === byDot[i]?.id);
  return sameOrder ? "Both rankings agree here." : "Both lists have the same movies, in a different order.";
}

/** The four words, worked out by the engine for the taste and one movie. */
function showWords(taste: Float32Array): void {
  const movie = movies.find(({ title }) => title === "Double Feature")!;
  const other = new Float32Array([movie.action, movie.romance]);
  const [action, romance] = taste;
  const length = magnitude(taste);
  $("#word-vector").textContent = `(${action}, ${romance})`;
  $("#word-dot").textContent = String(dotProduct(taste, other));
  $("#word-sum").textContent = `${action} × ${movie.action} + ${romance} × ${movie.romance}`;
  $("#word-length").textContent = length.toFixed(2);
  $("#word-cosine").textContent = length === 0 ? "Not defined" : cosineSimilarity(taste, other).toFixed(2);
}

// ---------- Searching ----------

function render(): void {
  const action = actionInput.valueAsNumber;
  const romance = romanceInput.valueAsNumber;
  const k = kInput.valueAsNumber;
  $("#action-value").textContent = action.toFixed(1);
  $("#romance-value").textContent = romance.toFixed(1);
  $("#k-value").textContent = String(k);

  const line = $("#line-taste");
  line.setAttribute("x2", String(action));
  line.setAttribute("y2", String(-romance));
  line.toggleAttribute("hidden", action === 0 && romance === 0);
  $("#tip-taste").setAttribute("transform", `translate(${action} ${-romance})`);

  const taste = new Float32Array([action, romance]);
  showWords(taste);
  $<HTMLButtonElement>("#longer").disabled = Math.max(action, romance) === 0 || 2 * Math.max(action, romance) > LIMIT;
  const byDot = rankByDotProduct(store, taste, k);
  showRanking("#by-dot", byDot, 1);

  let byCosine: SearchResult[] = [];
  let problem = "";
  try {
    byCosine = search(store, taste, k);
  } catch (error) {
    if (!(error instanceof InvalidInputError)) throw error;
    problem = error.message;
  }
  showRanking("#by-cosine", byCosine, 3);
  $("#error").textContent = problem && `The engine rejected this search: ${problem}.`;
  $("#error").toggleAttribute("hidden", problem === "");
  $("#reading").textContent = problem
    ? "With a taste of (0, 0) every dot product is 0, so that order is only alphabetical. Move a slider to search."
    : compare(byCosine, byDot);

  const found = new Set(byCosine.map((result) => result.id));
  for (const [title, parts] of drawings) {
    for (const part of parts) part.classList.toggle("found", found.has(title));
  }
}

drawPlane();
$("#size").textContent = String(store.size);
for (const input of [actionInput, romanceInput, kInput]) input.addEventListener("input", render);

function setTaste(action: number, romance: number): void {
  // A range input keeps its value inside its own limits and steps.
  actionInput.value = String(action);
  romanceInput.value = String(romance);
  render();
}

makeDraggable($<SVGGElement>("#tip-taste"), $<SVGSVGElement>("#plane"), (p) => setTaste(p.x, p.y));
$("#action-fan").addEventListener("click", () => setTaste(5, 1));
$("#romance-fan").addEventListener("click", () => setTaste(1, 5));
$("#longer").addEventListener("click", () => setTaste(2 * actionInput.valueAsNumber, 2 * romanceInput.valueAsNumber));
render();
