# Requirements

How the retrieval engine behaves in edge cases. The unit tests check these rules.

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
- **Other rejected vectors:** wrong dimension, NaN or an infinite value, on insert and as a query. A store's dimension must be a positive integer.
  Reason: one bad number would make a score meaningless.
- **Empty id:** rejected with an error.
  Reason: a record without a name cannot be recognised in the results.
- **Empty store:** search returns an empty list, but still rejects a bad query or K.
  Reason: a mistake should not stay hidden until the first insert.
- **Copies:** the vector is copied on insert. Metadata is not copied.
  Reason: changing a vector would silently change scores. Metadata never affects ranking.
- **What counts as a tie:** exactly equal scores.
  Reason: treating close scores as equal needs a cut-off that would be hard to justify. Vectors with the same direction but different lengths can therefore differ in the last digit and not tie.
- **Score limits:** a cosine is kept between -1 and 1.
  Reason: rounding can otherwise give 1.0000000000000002.
