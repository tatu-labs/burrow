# Burrow

**An interactive laboratory for AI retrieval engineering, by Tatu Labs.**

Vector search sits behind much of modern AI, usually hidden inside a database. Burrow opens it up: small experiments you can move with your hands, running on an engine written to be read. It is a place to learn, not a competitor to Pinecone, Qdrant or pgvector.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/playground-dark.png">
  <img src="docs/images/playground-light.png" alt="The cosine similarity experiment: two draggable vectors, A and B, on a grid with a 42.3 degree angle between them. Cards for dot product, lengths and cosine similarity are waiting for their functions to be written.">
</picture>

*Experiment 01, as it is today. The dashed cards fill in as the engine functions are written.*

## Status

Early development.

| Part | What it does | State |
| --- | --- | --- |
| Playground | Interactive experiments in the browser | First experiment built |
| Engine | Vector math, storage and search | Similarity functions specified by tests, not written yet |
| Benchmarks | Reproducible measurements of speed and quality | Planned |
| MCP server | Lets AI agents use the engine | Planned |

The similarity tests fail until those functions are written.

## Experiment 01: Cosine similarity

Drag either vector and watch what changes. Turning a vector changes the angle; stretching it does not. Cosine similarity depends only on that angle, which is why it is widely used to compare text embeddings.

The page contains no similarity math of its own. It calls the functions in [`src/core/similarity.ts`](src/core/similarity.ts), so what you see is what the engine does.

## Run it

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

## Project layout

```text
src/core/     engine code
tests/unit/   engine tests
playground/   the experiments page
docs/         requirements and images
```

Edge cases such as tied scores and zero vectors are covered in [docs/requirements.md](docs/requirements.md).

## AI assistance

Built with AI coding agents.
