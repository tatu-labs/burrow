<h1><img src="playground/public/icon.svg" alt="" width="72" height="72" align="middle"> Burrow</h1>

**An interactive laboratory for AI retrieval engineering, by Tatu Labs.**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/demo-dark.gif">
  <img src="docs/images/demo-light.gif" alt="The Burrow playground in use. First, search by meaning: I can't log in finds How to reset a forgotten password, although they share no words. Keep my email notifications on wrongly finds Turn off email notifications. Then a taste in movies is dragged from action to romance, and the ranking changes with it.">
</picture>

## Why

Retrieval decides what an AI system gets to read before it answers, yet it often feels like a black box. Burrow lets engineers see how it works and test it for themselves: small experiments in the browser, running on an engine written to be read.

It is a place to learn, not a competitor to Pinecone, Qdrant or pgvector.

## Status

First version: small on purpose, and tested.

| Part | State |
| --- | --- |
| Playground | Three experiments built |
| Vector math | Built and tested |
| Vector store and exact search | Built and tested, in memory only |
| Benchmark | Built, five runs on one machine |
| MCP server | Planned: [how it will work with LLM apps](docs/using-with-llms.md) |

## Experiment 01: Cosine similarity

![Two vectors, A and B, with an angle between them. Extending B makes it longer but leaves the angle unchanged. Direction is what cosine similarity compares.](docs/images/hero.svg)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/playground-dark.png">
  <img src="docs/images/playground-light.png" alt="The cosine similarity experiment: a guided lesson above draggable vectors A and B on a grid, 42.3 degrees apart. The cards show a dot product of 11, lengths of 4.123 and 3.606, and a cosine similarity of 0.740.">
</picture>

Follow the six-step lesson, or drag either vector and watch what changes. Turning a vector changes the angle; stretching it does not. Cosine similarity depends only on that angle, which is why it is widely used to compare text embeddings.

## Experiment 02: Search

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/search-dark.png">
  <img src="docs/images/search-light.png" alt="The search experiment: eight movies and a taste drawn as arrows, with sliders for action, romance and K. Cosine ranks Hard Landing first. The dot product ranks Double Feature first because its arrow is long.">
</picture>

Set a taste in movies and the engine ranks eight of them. Beside it is the ranking the dot product would give, where long arrows win even when they point elsewhere. The movies and their numbers are invented.

## Experiment 03: Search by meaning

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/meaning-dark.png">
  <img src="docs/images/meaning-light.png" alt="The search by meaning experiment. For the question I can't log in, the best match by meaning is How to reset a forgotten password, with a score of 0.406 and no shared words. The search by words finds nothing.">
</picture>

An AI model turns sentences into vectors, and the same engine ranks them. A plain keyword ranking beside it shows what each kind of search finds or misses. One example goes wrong on purpose: "Keep my email notifications on" finds "Turn off email notifications".

The examples work without a download, because their vectors are saved in the repository. To search your own sentences, press the button on the page:

- It downloads about 30 MB the first time: [Transformers.js](https://github.com/huggingface/transformers.js) 4.4.0 and its runtime from jsDelivr, and the model [all-MiniLM-L6-v2](https://huggingface.co/Xenova/all-MiniLM-L6-v2) from Hugging Face. The library and the model use the Apache 2.0 license.
- The model runs in your browser. What you type is not sent anywhere.
- The model works best in English.

The library is not an npm dependency, because installing it would add about 500 MB, most of it for servers. The versions are fixed in [`playground/embed.ts`](playground/embed.ts).

## Benchmark

Exact search over synthetic vectors with 128 dimensions, K = 10. Each number is the median of five runs, with the lowest and highest run in brackets.

| Vectors | Query, median (ms) | Query, p95 (ms) | Memory (MB) |
| ---: | ---: | ---: | ---: |
| 1,000 | 1.70 (1.66 to 1.99) | 2.37 (2.24 to 2.79) | 0.79 |
| 10,000 | 19.6 (18.7 to 19.7) | 23.0 (21.7 to 24.1) | 8.07 |
| 100,000 | 214 (208 to 218) | 257 (240 to 260) | 79.7 |

Measured on 2026-12-30 with Node 26.15.1 on an AMD Ryzen 5 5600, in Ubuntu 24.04 on WSL2. Ten times more vectors takes about eleven times longer, because exact search looks at every one. [How it was measured, and its limits](docs/benchmark-methodology.md). The [raw samples](benchmarks/results) are in the repository.

## Quick start

Requires Node 26 or later.

```sh
npm ci
npm run playground
```

Then open http://localhost:5173.

| Command | Purpose |
| --- | --- |
| `npm test` | Run the tests once |
| `npm run test:watch` | Rerun tests on change |
| `npm run typecheck` | Check types, including the playground |
| `npm run build` | Compile `src` to `dist` |
| `npm run playground:build` | Build the playground to `playground/dist` |
| `npm run bench` | Run the benchmark once, about a minute |

## Architecture

### What makes up a vector database

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagrams/vector-database-layers-dark.gif">
  <img alt="Animation: the seven layers of a vector database stack up, then a search passes through the ones Burrow has: API, query, distance math and in-memory storage." src="docs/diagrams/vector-database-layers-light.gif">
</picture>

Blue layers find what is close. Orange layers keep data safe. Burrow leaves out the dashed ones on purpose, so the search stays small enough to read. Real products draw these lines in different places.

New to this? [What is a vector database?](docs/vector-databases.md) explains the ideas, with references to the research papers.

### How Burrow is built

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagrams/c4-2-containers-dark.svg">
  <img alt="Burrow's containers: a playground in the browser, a benchmark that writes JSON results, and a planned MCP server. Each one has the Burrow engine inside." src="docs/diagrams/c4-2-containers-light.svg">
</picture>

The engine is a library in `src/core`. The playground and the benchmark each load it, so a new way to use Burrow doesn't change the search code. [See all three levels](docs/architecture.md).

## Project structure

```text
src/core/     engine code
tests/unit/   engine tests
playground/   the experiment pages
benchmarks/   the benchmark and its raw results
docs/         requirements, architecture, benchmark method, background, LLM plan and images
```

Edge cases such as tied scores and zero vectors are covered in [docs/requirements.md](docs/requirements.md).

## Roadmap to v0.1.0

- [x] Project setup and first experiment page
- [x] Dot product, magnitude and cosine similarity
- [x] In-memory vector store with exact search
- [x] One reproducible benchmark
- [ ] An article explaining the implementation

Next: an MCP server, so AI agents can search with Burrow.

## AI assistance

Built with AI coding agents. The rules they follow are in [AGENTS.md](AGENTS.md).

## License

To be decided.
