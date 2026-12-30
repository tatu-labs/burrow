export const CENTER = 200;
export const RADIUS = 180;
/** More dots than this would hide each other. */
export const MAX_DOTS = 20;

export interface Dot {
  /** Position in the list of sentences. It fixes the side, so a dot only moves in or out. */
  index: number;
  score: number;
}

/** Where a dot goes: a score of 1 is the center, and 0 or less is the edge. */
export function place({ index, score }: Dot, total: number): { x: number; y: number } {
  const distance = (1 - Math.min(1, Math.max(0, score))) * RADIUS;
  const angle = (index / total) * 2 * Math.PI - Math.PI / 2;
  return { x: CENTER + distance * Math.cos(angle), y: CENTER + distance * Math.sin(angle) };
}
