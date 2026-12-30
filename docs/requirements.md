# Requirements

How the retrieval engine should behave in edge cases. None of this is built yet.

- **Tied scores:** ordered by id, ascending, by UTF-16 code unit (JavaScript's `<` on strings).
  Reason: the same search always returns the same order, on any machine or locale.
- **Duplicate ids:** rejected with an error.
  Reason: silently replacing a vector can hide a bug in the caller's data.
- **K larger than the collection:** returns all vectors.
  Reason: "up to K results" is still a useful answer, and callers need not know the collection size.
- **K itself:** must be a positive integer, otherwise an error.
  Reason: zero, negative or fractional K is almost certainly a mistake.
- **Zero vectors:** for cosine, rejected on insert and as a query.
  Reason: a zero vector has no direction, so its cosine similarity is undefined.
