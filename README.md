<h1><img src="playground/public/icon.svg" alt="" width="72" height="72" align="middle"> Burrow</h1>

**An interactive laboratory for AI retrieval engineering, by Tatu Labs.**

[![CI status](https://github.com/tatu-labs/burrow/actions/workflows/ci.yml/badge.svg)](https://github.com/tatu-labs/burrow/actions/workflows/ci.yml) [![TypeScript](https://img.shields.io/badge/TypeScript-555?style=flat)](package.json) [![Node 26 or later](https://img.shields.io/badge/Node-26%2B-555?style=flat)](package.json) [![MIT license](https://img.shields.io/badge/license-MIT-555?style=flat)](LICENSE)

How does a computer know that "I can't log in" means "How to reset a forgotten password"? [Play with it](https://tatu-labs.github.io/burrow/play.html) and find out.

<a href="https://tatu-labs.github.io/burrow/play.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/try-online-dark.svg"><img src="docs/images/try-online-light.svg" alt="Try it online"></picture></a>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagrams/vector-database-layers-dark.gif">
  <img alt="Animation: the seven layers of a vector database stack up, then a search passes through the ones Burrow has: API, query, distance math and in-memory storage." src="docs/diagrams/vector-database-layers-light.gif">
</picture>

The seven parts of a vector database. Burrow builds the four needed for a simple search. It is a place to learn, not a competitor to Pinecone, Qdrant or pgvector.

## Burrow in 30 seconds

| | | |
| --- | --- | --- |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icons/play-dark.svg"><img src="docs/images/icons/play-light.svg" alt=""></picture> | **Play:** guess what the search finds. It can match sentences with no words in common, and it has a weak spot. | [Play](https://tatu-labs.github.io/burrow/play.html) |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icons/code-dark.svg"><img src="docs/images/icons/code-light.svg" alt=""></picture> | **Look inside:** the search engine is written from scratch in TypeScript, with 96 automated tests. | [See the code](src/core) |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icons/chart-dark.svg"><img src="docs/images/icons/chart-light.svg" alt=""></picture> | **Check the numbers:** a search over 100,000 synthetic vectors takes 214 ms, with the method and limits published. | [See the benchmark](docs/benchmark-methodology.md) |

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icons/see-dark.svg"><img src="docs/images/icons/see-light.svg" alt=""></picture>See it work

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/demo-dark.gif">
  <img src="docs/images/demo-light.gif" alt="The Burrow playground in use. First, search by meaning: I can't log in finds How to reset a forgotten password, although they share no words. Keep my email notifications on wrongly finds Turn off email notifications. Then a taste in movies is dragged from action to romance, and the ranking changes with it.">
</picture>

| Experiment | What you see |
| --- | --- |
| [Cosine similarity](https://tatu-labs.github.io/burrow/) | Why direction matters more than length |
| [Search](https://tatu-labs.github.io/burrow/search.html) | How a ranking changes with your taste in movies |
| [Search by meaning](https://tatu-labs.github.io/burrow/meaning.html) | How an AI model's numbers find a sentence, and when that fails |

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icons/start-dark.svg"><img src="docs/images/icons/start-light.svg" alt=""></picture>Quick start

Requires Node 26 or later.

```sh
npm ci
npm run playground
```

Then open http://localhost:5173. [All commands and the project structure](docs/development.md)

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icons/layers-dark.svg"><img src="docs/images/icons/layers-light.svg" alt=""></picture>Architecture

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagrams/c4-2-containers-dark.svg">
  <img alt="Burrow's containers: a playground in the browser, a benchmark that writes JSON results, and a planned MCP server. Each one has the Burrow engine inside." src="docs/diagrams/c4-2-containers-light.svg">
</picture>

The engine is a library that the playground and the benchmark both load. [See all three levels](docs/architecture.md)

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icons/decide-dark.svg"><img src="docs/images/icons/decide-light.svg" alt=""></picture>Engineering decisions

| Decision | Why | Cost |
| --- | --- | --- |
| Exact search, no index | Always finds the closest vectors, and gives a baseline for testing an index later | Time grows with the number of vectors |
| Full sort for the ranking | Simple to read and test | Sorts everything to return K; a heap would do less work |
| `Float32Array` storage | 4 bytes per number instead of 8 | Less precise than JavaScript's 64-bit numbers, so tests use tolerances |
| Same score: ordered by id | The same search always gives the same order | One more comparison when scores are equal |

[All rules and edge cases](docs/requirements.md)

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icons/read-dark.svg"><img src="docs/images/icons/read-light.svg" alt=""></picture>Read more

From easiest to deepest:

1. [The experiments](docs/experiments.md), with screenshots
2. [What is a vector database?](docs/vector-databases.md), with the research papers
3. [Using Burrow with LLM apps](docs/using-with-llms.md), the plan for the MCP server

## Status

First version, built and tested. Data is kept in memory only. Next: an article and an MCP server, so AI agents can search with Burrow.

## License

[MIT](LICENSE)

Built with AI coding agents. The rules they follow are in [AGENTS.md](AGENTS.md).
