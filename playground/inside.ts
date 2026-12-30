import dark from "../docs/diagrams/c4-2-containers-dark.svg";
import light from "../docs/diagrams/c4-2-containers-light.svg";
import { $, svgElement } from "./dom.js";
import { layers, trace } from "./layers.js";
import { symbols } from "./symbols.js";

function drawSymbol(name: string): SVGGElement {
  const group = svgElement("g", { class: "symbol" });
  const { lines, fills } = symbols[name]!;
  if (lines) group.append(svgElement("path", { d: lines, class: "lines" }));
  if (fills) group.append(svgElement("path", { d: fills, class: "fills" }));
  return group;
}

const STEP_TIME = 1800;
const follow = $<HTMLButtonElement>("#follow");

const items = layers.map((layer) => {
  const item = document.createElement("li");
  item.classList.toggle("missing", !layer.built);
  const button = document.createElement("button");
  button.type = "button";
  const name = document.createElement("strong");
  name.textContent = layer.name;
  const icon = svgElement("svg", { viewBox: "0 0 100 100", class: "layer-icon", "aria-hidden": "true" });
  icon.append(drawSymbol(layer.name));
  button.append(icon, name);
  if (!layer.built) {
    const mark = document.createElement("small");
    mark.textContent = "not in Burrow";
    button.append(mark);
  }
  const detail = document.createElement("div");
  const job = document.createElement("p");
  job.textContent = layer.job;
  const inBurrow = document.createElement("p");
  inBurrow.className = "note";
  inBurrow.textContent = `In Burrow: ${layer.inBurrow}`;
  detail.append(job, inBurrow);
  item.append(button, detail);
  return { item, button, detail };
});
$("#layers").append(...items.map(({ item }) => item));

// The bottom slab is drawn first, so that each one covers the slab below it.
const slabs = layers.map((layer, i) => {
  const slab = svgElement("g", { class: layer.built ? "slab" : "slab missing" });
  const y = 10 + i * 104;
  // Lays the flat symbol down on the top of the slab.
  const symbol = drawSymbol(layer.name);
  symbol.setAttribute("transform", `matrix(1.3 .5 -1.3 .5 150 ${y})`);
  slab.append(
    svgElement("path", { d: `M20 ${y + 50}L150 ${y + 100}L280 ${y + 50}V${y + 62}L150 ${y + 112}L20 ${y + 62}Z`, class: "side" }),
    svgElement("path", { d: `M150 ${y}L280 ${y + 50}L150 ${y + 100}L20 ${y + 50}Z` }),
    symbol,
  );
  slab.addEventListener("click", () => choose(i));
  return slab;
});
$("#stack").append(...[...slabs].reverse());

function select(index: number): void {
  items.forEach(({ item, button, detail }, i) => {
    item.classList.toggle("selected", i === index);
    button.setAttribute("aria-expanded", String(i === index));
    detail.hidden = i !== index;
  });
  slabs.forEach((slab, i) => slab.classList.toggle("selected", i === index));
}

let timer: ReturnType<typeof setTimeout> | undefined;

function stop(): void {
  clearTimeout(timer);
  follow.textContent = "Follow a search";
  follow.dataset["running"] = "false";
}

function choose(index: number): void {
  stop();
  $("#trace").textContent = "";
  select(index);
}

function showStep(step: number): void {
  const { layer, text } = trace[step]!;
  select(layers.findIndex(({ name }) => name === layer));
  $("#trace").textContent = `${step + 1} of ${trace.length}: ${text}`;
  if (step === trace.length - 1) stop();
  else timer = setTimeout(() => showStep(step + 1), STEP_TIME);
}

items.forEach(({ button }, i) => button.addEventListener("click", () => choose(i)));
follow.addEventListener("click", () => {
  if (follow.dataset["running"] === "true") {
    stop();
    return;
  }
  follow.textContent = "Stop";
  follow.dataset["running"] = "true";
  showStep(0);
});
select(0);

$<HTMLSourceElement>("#drawing-dark").srcset = dark;
$<HTMLImageElement>("#drawing").src = light;
