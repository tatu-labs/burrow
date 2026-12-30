/** Thrown when a caller passes input that an operation cannot accept. */
export class InvalidInputError extends Error {
  override readonly name = "InvalidInputError";
}
