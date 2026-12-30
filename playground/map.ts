import { svgElement } from "./dom.js";
import { CENTER, MAX_DOTS, place, RADIUS, type Dot } from "./place.js";

/** Draws the question in the center and the matches around it, best first. */
export function drawMap(map: SVGSVGElement, dots: readonly Dot[], total: number, label: string): void {
  if (!map.firstChild) {
    map.setAttribute("viewBox", "0 0 400 400");
    for (const score of [0, 0.25, 0.5, 0.75]) {
      const r = (1 - score) * RADIUS;
      map.append(svgElement("circle", { cx: CENTER, cy: CENTER, r, class: "circle" }));
      const text = svgElement("text", { x: CENTER, y: CENTER + r - 5, class: "circle-score" });
      text.textContent = String(score);
      map.append(text);
    }
    map.append(
      svgElement("line", { x1: CENTER, y1: CENTER, x2: CENTER, y2: CENTER, class: "link" }),
      svgElement("circle", { cx: CENTER, cy: CENTER, r: 7, class: "question" }),
    );
  }
  map.setAttribute("aria-label", label);

  const shown = dots.slice(0, MAX_DOTS);
  // A dot that is already there is moved, so the page can animate the change.
  const old = new Map([...map.querySelectorAll<SVGGElement>(".dot")].map((dot) => [dot.dataset["index"], dot]));
  shown.forEach((dot, rank) => {
    const key = String(dot.index);
    let group = old.get(key);
    if (!group) {
      group = svgElement("g", { class: "dot" });
      group.dataset["index"] = key;
      group.append(svgElement("circle", { r: 13 }), svgElement("text"));
      map.append(group);
    }
    old.delete(key);
    const { x, y } = place(dot, total);
    group.style.transform = `translate(${x}px, ${y}px)`;
    group.classList.toggle("best", rank === 0);
    group.querySelector("text")!.textContent = String(rank + 1);
    if (rank === 0) {
      const line = map.querySelector(".link")!;
      line.setAttribute("x2", String(x));
      line.setAttribute("y2", String(y));
    }
  });
  for (const dot of old.values()) dot.remove();
}
