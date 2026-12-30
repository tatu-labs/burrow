# Benchmark methodology

How the numbers in the README were measured, and what they do not show.

## What is measured

Exact search as Burrow does it today: score every vector with cosine similarity, sort all the scores, return the best 10.

| Measure | Meaning |
| --- | --- |
| Query time | One call to `search` with K = 10, including its input checks and any garbage collection that happens during it |
| Build time | Creating a `VectorStore` and inserting every vector, including the checks and the copy. Making the random numbers is not included |
| Memory | Growth in JavaScript heap plus array buffers after building one store, measured after garbage collection. The source vectors and the ids exist before and after, so they are not counted |

The collections have 1,000, 10,000 and 100,000 vectors of 128 dimensions.

## How

- **Data:** synthetic. Every value is a random number spread evenly between -1 and 1, from a seeded generator (seed 20261230). The same seed gives the same vectors and queries on every run.
- **Queries:** 250 different queries for each collection. The first 50 are warmup and are not counted, so 200 are measured.
- **Builds:** 13 for each collection. The first 3 are warmup, so 10 are measured. Garbage is collected before each one.
- **Results are used:** every returned score is added to a checksum, so the JavaScript engine cannot skip the work. The checksum was the same in all runs.
- **Median and p95:** the median is the middle sample. The p95 is the sample that 95% of samples do not exceed (nearest rank).
- **Runs:** five separate processes, one after another.

## Run it

```sh
npm run bench         # one run, about a minute, saved in benchmarks/results
npm run bench:report  # a table from every saved run
```

The report refuses to mix runs that used different code, settings or machines. To measure your own machine, move the saved files out of `benchmarks/results` first.

## Environment

| | |
| --- | --- |
| CPU | AMD Ryzen 5 5600, with 4 logical CPUs given to WSL2 |
| Memory | 16.8 GB given to WSL2 |
| System | Ubuntu 24.04.3 LTS on WSL2, kernel 6.6.87.2 |
| Node | 26.15.1 (V8 14.6) |
| Date | 2026-12-30 |
| Code | commit `0a5ac75`, no uncommitted changes. The raw files show its earlier id, `65f1732`: the history was later rewritten to edit two documents, not code |

## Results

Each cell is the median of the five runs, with the lowest and highest run in brackets. The [raw samples](../benchmarks/results) are in the repository.

| Vectors | Query, median (ms) | Query, p95 (ms) | Build, median (ms) | Memory (MB) |
| ---: | ---: | ---: | ---: | ---: |
| 1,000 | 1.70 (1.66 to 1.99) | 2.37 (2.24 to 2.79) | 1.64 (1.26 to 2.02) | 0.790 (0.790 to 0.790) |
| 10,000 | 19.6 (18.7 to 19.7) | 23.0 (21.7 to 24.1) | 13.9 (13.0 to 14.5) | 8.07 (8.06 to 8.07) |
| 100,000 | 214 (208 to 218) | 257 (240 to 260) | 131 (129 to 133) | 79.7 (79.7 to 79.7) |

The gap between the lowest and highest run, as a share of the median run:

| Vectors | Query, median | Query, p95 | Build, median |
| ---: | ---: | ---: | ---: |
| 1,000 | 19% | 23% | 46% |
| 10,000 | 5% | 10% | 11% |
| 100,000 | 5% | 8% | 3% |

The smallest collection varies most, so read its numbers as "about 2 ms", not to the last digit.

## Does it grow as expected?

Scoring n vectors of d dimensions takes work proportional to n × d. Sorting n scores takes work proportional to n × log n.

| Step | If only scoring counted | If only sorting counted | Measured |
| --- | ---: | ---: | ---: |
| 1,000 to 10,000 | 10.0× | 13.3× | 11.5× |
| 10,000 to 100,000 | 10.0× | 12.5× | 10.9× |

Both measured steps fall between the two, which fits a mix of scoring and sorting. It does not prove how the time is split, because the two parts were not timed separately. Larger data leaving the CPU cache could also add to the growth. That is a guess, not something this benchmark tests.

Memory is easier to explain. The numbers alone need 128 × 4 = 512 bytes per vector, or 51.2 MB for 100,000. That is exactly what the array buffers grew by. The other 28.5 MB is JavaScript objects: about 285 bytes per record.

## To test next

`search` works out the length of every stored vector again on each query, and checks its values again, although neither changes after insert. Keeping the lengths from insert time should make queries faster. This is a hypothesis: it has not been measured.

## Limits

- One machine, one Node version, and WSL2 rather than Linux running directly on the hardware.
- The computer was in light use, with a browser open. It was not an isolated test machine.
- Synthetic data. Exact search does the same scoring work for real embeddings of the same size, but real ones often have more dimensions, which costs more.
- A single process with one query at a time. Nothing here says how it behaves with many users.
- All collection sizes run in the same process, smallest first, so the larger ones start with code that is already warmed up.
- There is no comparison with another tool, so these numbers do not say whether Burrow is fast or slow.
