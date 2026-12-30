export interface Point {
  x: number;
  y: number;
}

export function $<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing element: ${selector}`);
  return element;
}

export function svgElement<K extends keyof SVGElementTagNameMap>(
  name: K,
  attributes: Record<string, string | number> = {},
): SVGElementTagNameMap[K] {
  const element = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  return element;
}

/** Where a pointer is on a plane. SVG's y axis points down, so y is flipped. */
export function pointFromEvent(plane: SVGSVGElement, event: PointerEvent): Point | null {
  const matrix = plane.getScreenCTM();
  if (!matrix) return null;
  const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
  return { x: p.x, y: -p.y };
}

/** Calls `move` with the pointer's position while the handle is being dragged. */
export function makeDraggable(
  handle: SVGGElement,
  plane: SVGSVGElement,
  move: (p: Point) => void,
): void {
  handle.addEventListener("pointerdown", (event) => {
    if (event.button === 0) handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener("pointermove", (event) => {
    if (!handle.hasPointerCapture(event.pointerId)) return;
    const p = pointFromEvent(plane, event);
    if (p) move(p);
  });
}
