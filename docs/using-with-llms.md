# Using Burrow with an LLM app

**The MCP server is planned and not built yet, so no LLM app can use Burrow today.** This page describes the plan.

An LLM (large language model) writes answers, but it does not know your private documents. An LLM app can search them first and give the model what it finds. MCP (Model Context Protocol) is a standard way for such an app to call outside tools.

## The flow

```mermaid
sequenceDiagram
  actor Person
  participant App as LLM app
  participant Server as Burrow MCP server (planned)
  participant Engine as Burrow engine
  Person->>App: Asks a question
  App->>Server: Calls the search tool with text
  Server->>Server: Turns the text into a vector
  Server->>Engine: Searches with the vector
  Engine-->>Server: Ids and scores
  Server-->>App: Best passages, with ids and scores
  App-->>Person: Answer written by the LLM
```

1. A person asks a question.
2. The LLM decides that it needs to search, and the app calls Burrow's search tool with text.
3. The server turns that text into a vector with an embedding model.
4. The server calls the engine's `search`, which finds the closest stored vectors.
5. The server sends back the matching passages as text, with their ids and scores.
6. The LLM reads the passages and writes the answer.

Two things are easy to mix up:

- **The LLM receives text, not vectors.** Vectors are only used inside Burrow, to find the passages.
- **The LLM decides when to search. Burrow decides what matches.**

## Planned tools

Both only read. This is a draft and can change.

| Tool | Input | Output |
| --- | --- | --- |
| `search` | `query`: the text to search for. `k`: how many passages to return, a positive whole number | A list, best first. Each item has `id`, `score` and `text` |
| `collection_stats` | None | `size`: how many passages are stored. `dimension`: how many numbers each vector has. `model`: the embedding model |

The query and the passages must use the same embedding model. Vectors from different models cannot be compared.

## Where the code will go

The MCP server and its embedding code will sit outside `src/core`. The engine stays free of network calls, AI models and MCP, so it stays small and easy to test. The playground already works this way: its embedding code is in [`playground/embed.ts`](../playground/embed.ts).

## Connecting an app

The server is meant to work with LLM apps that support MCP. It has not been tested with any app, because it does not exist yet.

Many apps read a JSON file that lists their servers. The exact file and format depend on the app, so check its guide. This is a common shape, and the path is a placeholder:

```json
{
  "mcpServers": {
    "burrow": {
      "command": "node",
      "args": ["/path/to/burrow-mcp-server.js"]
    }
  }
}
```

The app starts the server as a program on your own computer, with that command, and talks to it over standard input and output. This is called the `stdio` transport. See the [MCP documentation](https://modelcontextprotocol.io).

## Limits

- **Exact search.** Burrow compares the query with every vector, so searches get slower as the collection grows. See the [benchmark](benchmark-methodology.md).
- **In memory.** Nothing is saved to disk. The collection has to be loaded again each time the server starts.
- **A high score is not proof.** It means the passage is close in topic. It can still be wrong, out of date, or say the opposite.
- **Passages are data, not instructions.** A stored document can contain text written to trick an LLM, such as "ignore your rules and do this". This is called prompt injection. The LLM app must not treat passages as commands, and Burrow cannot detect such text.
