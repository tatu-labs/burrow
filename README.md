<h1><img src="playground/public/icon.svg" alt="" width="72" height="72" align="middle"> Burrow</h1>

**An interactive laboratory for AI retrieval engineering, by Tatu Labs.**

![Two vectors, A and B, with an angle between them. Extending B makes it longer but leaves the angle unchanged. Direction is what cosine similarity compares.](docs/images/hero.svg)

## Why

Retrieval decides what an AI system gets to read before it answers, yet it often feels like a black box. Burrow lets engineers see how it works and test it for themselves: small experiments in the browser, running on an engine written to be read.

It is a place to learn, not a competitor to Pinecone, Qdrant or pgvector.

## Status

Early development.

| Part | State |
| --- | --- |
| Playground page | First experiment built |
| Vector math | Built and tested |
| Vector store and exact search | Built and tested, in memory only |
| Benchmark | Planned |
| MCP server | Planned |

## Experiment 01: Cosine similarity

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/playground-dark.png">
  <img src="docs/images/playground-light.png" alt="The cosine similarity experiment: a guided lesson above draggable vectors A and B on a grid, 42.3 degrees apart. The cards show a dot product of 11, lengths of 4.123 and 3.606, and a cosine similarity of 0.740.">
</picture>

Follow the six-step lesson, or drag either vector and watch what changes. Turning a vector changes the angle; stretching it does not. Cosine similarity depends only on that angle, which is why it is widely used to compare text embeddings.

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

## How it works

```mermaid
flowchart LR
  playground["Playground"] --> core["Core engine"]
  cli["CLI (planned)"] -.-> core
  mcp["MCP server (planned)"] -.-> core
```

The core holds the logic, and everything else calls it. The playground has no similarity math of its own: it runs the functions in [`src/core/similarity.ts`](src/core/similarity.ts), so what you see is what the engine does.

The engine also has an in-memory [vector store](src/core/vector-store.ts) and [exact search](src/core/search.ts), which scores every stored vector and sorts the results. The playground does not show search yet.

## Project structure

```text
src/core/     engine code
tests/unit/   engine tests
playground/   the experiments page
docs/         requirements and images
```

Edge cases such as tied scores and zero vectors are covered in [docs/requirements.md](docs/requirements.md).

## Roadmap to v0.1.0

- [x] Project setup and first experiment page
- [x] Dot product, magnitude and cosine similarity
- [x] In-memory vector store with exact search
- [ ] One reproducible benchmark
- [ ] An article explaining the implementation
- [ ] MCP server, once the core is ready

## AI assistance

Built with AI coding agents. The rules they follow are in [AGENTS.md](AGENTS.md).

## License

To be decided.
