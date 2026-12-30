import { InvalidInputError } from "./errors.js";

// Float32Array values are added up as JavaScript numbers (64-bit). That keeps
// rounding error small, and squaring even the largest 32-bit value cannot overflow.

/**
 * Returns the dot product of two vectors.
 *
 * @throws {InvalidInputError} if the vectors have different dimensions.
 */
export function dotProduct(a: Float32Array, b: Float32Array): number {
  if (a.length !== b.length) {
    throw new InvalidInputError(`Vectors have different dimensions: ${a.length} and ${b.length}`);
  }
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    // The loop bounds make both reads safe; "!" tells the compiler so.
    sum += a[i]! * b[i]!;
  }
  return sum;
}

/** Returns the magnitude (Euclidean length) of a vector. */
export function magnitude(v: Float32Array): number {
  // Pythagoras in any number of dimensions: a vector times itself sums its squares.
  return Math.sqrt(dotProduct(v, v));
}

/**
 * Checks that a vector has a direction, which is all that cosine compares.
 *
 * @throws {InvalidInputError} if the vector is a zero vector, or contains NaN
 * or an infinite value.
 */
export function assertHasDirection(v: Float32Array): void {
  let isZero = true;
  for (const value of v) {
    if (!Number.isFinite(value)) {
      throw new InvalidInputError(`Vector contains a value that is not finite: ${value}`);
    }
    if (value !== 0) isZero = false;
  }
  if (isZero) throw new InvalidInputError("A zero vector has no direction");
}

/**
 * Returns the cosine similarity of two vectors, from -1 (opposite directions)
 * to 1 (same direction).
 *
 * @throws {InvalidInputError} if the vectors have different dimensions, if
 * either is a zero vector, or if either contains NaN or an infinite value.
 */
export function cosineSimilarity(a: Float32Array, b: Float32Array): number {
  assertHasDirection(a);
  assertHasDirection(b);
  // Dividing by both lengths removes their effect and leaves only direction.
  const cosine = dotProduct(a, b) / (magnitude(a) * magnitude(b));
  // Rounding can give 1.0000000000000002, which is not a valid cosine.
  return Math.min(1, Math.max(-1, cosine));
}
