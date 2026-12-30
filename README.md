<h1><img src="playground/public/icon.svg" alt="" width="72" height="72" align="middle"> Burrow</h1>

**An interactive laboratory for AI retrieval engineering, by Tatu Labs.**

[![CI status](https://github.com/tatu-labs/burrow/actions/workflows/ci.yml/badge.svg)](https://github.com/tatu-labs/burrow/actions/workflows/ci.yml) [![TypeScript](https://img.shields.io/badge/TypeScript-555?style=flat)](package.json) [![Node 26 or later](https://img.shields.io/badge/Node-26%2B-555?style=flat)](package.json) [![MIT license](https://img.shields.io/badge/license-MIT-555?style=flat)](LICENSE)

How does a computer know that "I can't log in" means "How to reset a forgotten password"? [Learn it in seven interactive steps](https://tatu-labs.github.io/burrow/).

<a href="https://tatu-labs.github.io/burrow/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/try-online-dark.svg"><img src="docs/images/try-online-light.svg" alt="Try it online"></picture></a>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagrams/vector-database-layers-dark.gif">
  <img alt="Animation: the seven layers of a vector database stack up, then a search passes through the ones Burrow has: API, query, distance math and in-memory storage." src="docs/diagrams/vector-database-layers-light.gif">
</picture>

The seven layers of a vector database. Burrow implements four: API, query, distance math and in-memory storage. It leaves out the index, durability and distribution on purpose. It is a place to study retrieval, not a competitor to Pinecone, Qdrant or pgvector.

This page starts simple on purpose, so anyone can jump in. Each section digs one layer deeper, and the technical terms go deeper with it.

## Burrow in 30 seconds

| | |
| --- | --- |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icons/play-dark.svg"><img src="docs/images/icons/play-light.svg" alt=""></picture> **Learn by doing:** drag, search, write code and test yourself. It matches sentences with no words in common, and it has a weak spot. | [Start](https://tatu-labs.github.io/burrow/) |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icons/code-dark.svg"><img src="docs/images/icons/code-light.svg" alt=""></picture> **Look inside:** the search engine is written from scratch in TypeScript, with 140 automated tests. | [See the code](src/core) |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icons/chart-dark.svg"><img src="docs/images/icons/chart-light.svg" alt=""></picture> **Check the numbers:** a search over 100,000 synthetic vectors takes 214 ms, with the method and limits published. | [See the benchmark](docs/benchmark-methodology.md) |

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icons/see-dark.svg"><img src="docs/images/icons/see-light.svg" alt=""></picture>See it work

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/demo-dark.gif">
  <img src="docs/images/demo-light.gif" alt="The Burrow website in use. An arrow turns and its cosine similarity changes. A map shows How to reset a forgotten password as the closest sentence to I can't log in. Then Keep my email notifications on wrongly finds Turn off email notifications. Last, a search moves through the layers of a vector database.">
</picture>

| Step | What you learn |
| --- | --- |
| 1. [What is it?](https://tatu-labs.github.io/burrow/start.html) | What a vector database is, and why it matters |
| 2. [Two arrows](https://tatu-labs.github.io/burrow/cosine.html) | Why direction matters more than length |
| 3. [Ranking](https://tatu-labs.github.io/burrow/search.html) | How a ranking changes with your taste in movies |
| 4. [Meaning](https://tatu-labs.github.io/burrow/meaning.html) | How embeddings rank sentences by meaning, and how negation breaks them |
| 5. [Inside a database](https://tatu-labs.github.io/burrow/inside.html) | The seven layers, the cost of exact search, and the architecture |
| 6. [Build it](https://tatu-labs.github.io/burrow/build.html) | How to write a search engine yourself, in four small functions |
| 7. [Quiz](https://tatu-labs.github.io/burrow/play.html) | What you remember, in six questions |

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icons/start-dark.svg"><img src="docs/images/icons/start-light.svg" alt=""></picture>Quick start

Requires Node 26 or later.

```sh
npm ci
npm run playground
```

Then open http://localhost:5173. [All commands and the project structure](docs/development.md)

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icons/code-dark.svg"><img src="docs/images/icons/code-light.svg" alt=""></picture>Under the hood

Now the technical layer. If you work with search or AI systems, this is what to know before you read the code.

| Concept | What it means | In Burrow |
| --- | --- | --- |
| **Embedding** | A learned map from text to a vector of d numbers, trained so that related texts land close together | all-MiniLM-L6-v2, d = 384, running in the browser |
| **Similarity metric** | cos(q, x) = (q · x) / (‖q‖ ‖x‖). On unit vectors it equals the dot product and ranks the same as Euclidean distance | Written from scratch, clamped to [-1, 1] against rounding |
| **Exact k-NN** | Score every vector and keep the best k. This is the ground truth for judging any index | O(n × d) to score, O(n log n) to sort |
| **ANN index** | Skips most vectors, trading recall for speed: graphs (HNSW), partitions (IVF), with compression (PQ) to save memory | None yet. The exact baseline comes first |
| **Recall@k** | The share of the true top k that an index returns. Latency means little without it | 1 by definition, because search is exact |
| **Filtered search** | Filter after the search and you can get fewer than k results. Filter before it and a graph index can lose its connections | Not built |
| **Hybrid search** | Lexical ranking (BM25) and dense vectors fail on different queries, so their rankings are often fused, for example with RRF | Not built. The Meaning step compares vectors with plain word matching |

**Measured:** with n = 100,000 synthetic vectors, d = 128 and k = 10, one query takes 214 ms at the median and 257 ms at p95. Each 10× in n costs 10.9× to 11.5×. Raw vectors need 4 × d bytes each, and JavaScript objects add about 285 bytes per record. [Method, limits and raw samples](docs/benchmark-methodology.md)

**Known failure:** "Keep my email notifications on" retrieves "Turn off email notifications" with a cosine of 0.803. Embeddings capture the topic better than the negation. [The research behind it](docs/vector-databases.md#7-where-it-fails)

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icons/layers-dark.svg"><img src="docs/images/icons/layers-light.svg" alt=""></picture>Architecture

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagrams/c4-2-containers-dark.svg">
  <img alt="Burrow's containers: a playground in the browser, a benchmark that writes JSON results, and a planned MCP server. Each one has the Burrow engine inside." src="docs/diagrams/c4-2-containers-light.svg">
</picture>

The engine is a library that the playground and the benchmark both load. [See all three levels](docs/architecture.md)

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icons/decide-dark.svg"><img src="docs/images/icons/decide-light.svg" alt=""></picture>Engineering decisions

| Decision | Why | Cost |
| --- | --- | --- |
| Exact k-NN, no ANN index | Perfect recall, and the ground truth for testing an index later | Latency grows linearly with n × d |
| Full sort for the ranking | Simple to read and test | O(n log n). A bounded heap would need O(n log K) |
| `Float32Array` storage | Half the memory of 64-bit floats | Rounding error, so tests compare with tolerances |
| Ties broken by id | Deterministic results on every run | One more comparison when scores are equal |

[All rules and edge cases](docs/requirements.md)

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icons/read-dark.svg"><img src="docs/images/icons/read-light.svg" alt=""></picture>Read more

The deepest layer, with the research:

1. [The learning path](docs/experiments.md), with screenshots
2. [What is a vector database?](docs/vector-databases.md), with the research papers
3. [Using Burrow with LLM apps](docs/using-with-llms.md), the plan for the MCP server
4. [llms.txt](playground/public/llms.txt), a short guide to Burrow for AI tools

## Tatu Labs

Burrow is the first project of [Tatu Labs](https://github.com/tatu-labs), an open-source lab for engineering and AI. It builds things from scratch to see how they work, and shares what it learns visually. Tatu is Portuguese for armadillo, an animal that digs. **Curiosity goes deeper.**

## Status

First version, built and tested. Data is kept in memory only. Next: an article and an MCP server, so AI agents can search with Burrow.

## License

[MIT](LICENSE)

Built with AI coding agents. The rules they follow are in [AGENTS.md](AGENTS.md).
