import { describe, expect, it } from "vitest";
import { place } from "../../playground/place.js";

const fromCenter = ({ x, y }: { x: number; y: number }) => Math.hypot(x - 200, y - 200);

describe("the map of meaning", () => {
  it("puts a perfect score in the center and a score of 0 on the edge", () => {
    expect(fromCenter(place({ index: 3, score: 1 }, 10))).toBeCloseTo(0);
    expect(fromCenter(place({ index: 3, score: 0 }, 10))).toBeCloseTo(180);
  });

  it("puts a higher score closer, whatever side it is on", () => {
    const near = fromCenter(place({ index: 1, score: 0.8 }, 10));
    const far = fromCenter(place({ index: 7, score: 0.3 }, 10));
    expect(near).toBeLessThan(far);
  });

  it("keeps scores outside 0 to 1 on the map", () => {
    expect(fromCenter(place({ index: 0, score: -0.4 }, 10))).toBeCloseTo(180);
    expect(fromCenter(place({ index: 0, score: 1.0000001 }, 10))).toBeCloseTo(0);
  });
});
