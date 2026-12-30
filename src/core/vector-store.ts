import { InvalidInputError } from "./errors.js";
import { assertHasDirection } from "./similarity.js";

/** Extra information about a record, such as a title. Search returns it but never reads it. */
export type Metadata = Readonly<Record<string, unknown>>;

export interface VectorRecord {
  readonly id: string;
  readonly vector: Float32Array;
  readonly metadata?: Metadata;
}

/** Holds vectors of one fixed dimension in memory. Nothing is saved to disk. */
export class VectorStore {
  readonly #dimension: number;
  // Keyed by id, so finding a duplicate does not mean scanning every record.
  readonly #records = new Map<string, VectorRecord>();

  /** @throws {InvalidInputError} if the dimension is not a positive integer. */
  constructor(dimension: number) {
    if (!Number.isInteger(dimension) || dimension < 1) {
      throw new InvalidInputError(`Dimension must be a positive integer, got ${dimension}`);
    }
    this.#dimension = dimension;
  }

  get size(): number {
    return this.#records.size;
  }

  /**
   * Adds a record. If it is rejected, the store does not change.
   *
   * @throws {InvalidInputError} if the id is empty or already used, or if
   * `assertAccepts` rejects the vector.
   */
  insert(id: string, vector: Float32Array, metadata?: Metadata): void {
    if (id === "") throw new InvalidInputError("Id must not be empty");
    if (this.#records.has(id)) throw new InvalidInputError(`Id already exists: ${id}`);
    this.assertAccepts(vector);
    this.#records.set(id, {
      id,
      // A copy, so the caller can reuse or change their array without
      // silently changing what is stored.
      vector: new Float32Array(vector),
      ...(metadata !== undefined && { metadata }),
    });
  }

  /**
   * Checks a vector against the store's rules. Insert and search share this,
   * so a query always follows the same rules as the stored vectors.
   *
   * @throws {InvalidInputError} if the vector has the wrong dimension, is a
   * zero vector, or contains NaN or an infinite value.
   */
  assertAccepts(vector: Float32Array): void {
    if (vector.length !== this.#dimension) {
      throw new InvalidInputError(
        `Expected a vector with dimension ${this.#dimension}, got ${vector.length}`,
      );
    }
    assertHasDirection(vector);
  }

  /**
   * Every record, for search to scan. These are the stored vectors, not
   * copies, because copying them all on each search would be wasteful.
   * Treat them as read-only.
   */
  records(): Iterable<VectorRecord> {
    return this.#records.values();
  }
}
