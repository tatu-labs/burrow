<h1><img src="playground/public/icon.svg" alt="" width="72" height="72" align="middle"> Burrow</h1>

**An interactive laboratory for AI retrieval engineering, by Tatu Labs.**

[Try it online](https://tatu-labs.github.io/burrow/)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagrams/vector-database-layers-dark.gif">
  <img alt="Animation: the seven layers of a vector database stack up, then a search passes through the ones Burrow has: API, query, distance math and in-memory storage." src="docs/diagrams/vector-database-layers-light.gif">
</picture>

The seven parts of a vector database. Burrow builds the four needed for a simple search. New to this? Read [What is a vector database?](docs/vector-databases.md)

Burrow lets engineers see how AI search works: small experiments in the browser, running on an engine written to be read. It is a place to learn, not a competitor to Pinecone, Qdrant or pgvector.

## See it work

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/demo-dark.gif">
  <img src="docs/images/demo-light.gif" alt="The Burrow playground in use. First, search by meaning: I can't log in finds How to reset a forgotten password, although they share no words. Keep my email notifications on wrongly finds Turn off email notifications. Then a taste in movies is dragged from action to romance, and the ranking changes with it.">
</picture>

| Experiment | What you see |
| --- | --- |
| Cosine similarity | Why direction matters more than length |
| Search | How a ranking changes with your taste in movies |
| Search by meaning | How a sentence finds another with no shared words, and when that fails |

[More about the experiments](docs/experiments.md)

## Quick start

Requires Node 26 or later.

```sh
npm ci
npm run playground
```

Then open http://localhost:5173. [All commands and the project structure](docs/development.md)

## Architecture

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagrams/c4-2-containers-dark.svg">
  <img alt="Burrow's containers: a playground in the browser, a benchmark that writes JSON results, and a planned MCP server. Each one has the Burrow engine inside." src="docs/diagrams/c4-2-containers-light.svg">
</picture>

The engine is a library that the playground and the benchmark both load. [See all three levels](docs/architecture.md)

## Read more

- **[Benchmark](docs/benchmark-methodology.md):** exact search over 100,000 synthetic vectors takes 214 ms (median of five runs, one machine). Method and limits.
- **[Requirements](docs/requirements.md):** edge cases, such as tied scores and zero vectors.
- **[Using Burrow with LLM apps](docs/using-with-llms.md):** the plan for the MCP server.

## Status

First version, built and tested. Data is kept in memory only. Next: an article and an MCP server, so AI agents can search with Burrow.

## License

[MIT](LICENSE)

Built with AI coding agents. The rules they follow are in [AGENTS.md](AGENTS.md).
