# Architecture

These drawings use the [C4 model](https://c4model.com): each level zooms in on the one before. Solid boxes are built and dashed boxes are planned.

## Level 1: who uses Burrow

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="diagrams/c4-1-context-dark.svg">
  <img alt="A developer uses Burrow in a browser. Burrow downloads a model from public hosts. A planned AI agent will search Burrow through MCP." src="diagrams/c4-1-context-light.svg">
</picture>

Burrow has no server and no database. The Meaning step downloads an embedding model after the visitor clicks, and runs it in the browser. The library comes from jsDelivr and the model from Hugging Face.

## Level 2: what runs

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="diagrams/c4-2-containers-dark.svg">
  <img alt="Burrow contains a playground, a benchmark that writes JSON result files, and a planned MCP server. Each program has the engine inside." src="diagrams/c4-2-containers-light.svg">
</picture>

In C4, a container is something that runs or stores data. It doesn't mean Docker. The engine is a library, so it has no box of its own: each program loads it.

**Decision:** `src/core` knows nothing about web pages, MCP, embedding models or files. The benefit is that each program uses the same tested search code. The cost is that each program has to turn its own input into vectors first.

## Level 3: inside the playground

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="diagrams/c4-3-components-dark.svg">
  <img alt="The experiments call search, the vector store and similarity. Search reads the store and scores with similarity." src="diagrams/c4-3-components-light.svg">
</picture>

| File | Job |
|---|---|
| `similarity.ts` | Dot product, length and cosine. It keeps no state. |
| `vector-store.ts` | Keeps vectors in memory, by id. Rejects bad input. |
| `search.ts` | Scores every vector, sorts, and returns the best K. |

All three also use `errors.ts`, which is left out of the drawing.

## Limits

- **Exact search only.** Every search compares every vector. It can't miss a better match, but the work grows with the collection. The [benchmark method](benchmark-methodology.md) explains how this is measured.
- **Memory only.** Vectors are gone when the page or the program closes.
- **One process.** Nothing is shared or copied between machines.
