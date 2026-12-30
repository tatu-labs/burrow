# Burrow

Burrow will be an interactive laboratory for AI retrieval engineering: a place to experiment with how vector search works, inspect its behavior and measure its trade-offs. A Tatu Labs project.

**Status:** early development. The similarity functions are not written, so their tests fail for now.

## Development

Requires Node 26 or later.

```sh
npm ci             # install dependencies
npm run typecheck  # check types, including the playground
npm run build      # compile src to dist
npm test           # run the tests once
npm run test:watch # rerun tests on change

npm run playground       # start the playground at http://localhost:5173
npm run playground:build # build the playground to playground/dist
```

The playground has one experiment so far, on cosine similarity. It calls the functions in `src/core/similarity.ts`, so each card waits until its function is written.

Planned behavior is in [docs/requirements.md](docs/requirements.md).

## AI assistance

Built with AI coding agents.
