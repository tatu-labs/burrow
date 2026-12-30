import { describe, expect, it } from "vitest";
import { createMovieStore, movies, rankByDotProduct } from "../../playground/movies.js";
import { search } from "../../src/core/search.js";

const vec = (...values: number[]) => new Float32Array(values);

describe("the movie experiment", () => {
  it("loads every movie into the engine's store", () => {
    expect(createMovieStore().size).toBe(movies.length);
  });

  it("shows long vectors beating closer directions under the dot product", () => {
    const store = createMovieStore();
    const taste = vec(5, 1);
    // Worked out by hand: 5 * 9 + 9 = 54, 5 * 10 + 2 = 52, 5 * 6 + 3 = 33.
    expect(rankByDotProduct(store, taste, 3)).toEqual([
      { id: "Double Feature", score: 54 },
      { id: "Hard Landing", score: 52 },
      { id: "Rooftop Chase", score: 33 },
    ]);
    expect(search(store, taste, 3).map((result) => result.id)).toEqual([
      "Hard Landing",
      "Iron Detour",
      "Rooftop Chase",
    ]);
  });

  it("orders tied dot products by title", () => {
    const titles = rankByDotProduct(createMovieStore(), vec(0, 0), 8).map((result) => result.id);
    expect(titles).toEqual(movies.map((movie) => movie.title).sort());
  });
});
