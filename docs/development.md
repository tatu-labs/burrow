# Development

Requires Node 26 or later. Run `npm ci` first.

## Commands

| Command | Purpose |
| --- | --- |
| `npm test` | Run the tests once |
| `npm run test:watch` | Rerun tests on change |
| `npm run typecheck` | Check types, including the playground |
| `npm run build` | Compile `src` to `dist` |
| `npm run playground:build` | Build the playground to `playground/dist` |
| `npm run bench` | Run the benchmark once, about a minute |

## Project structure

```text
src/core/     engine code
tests/unit/   engine tests
playground/   the website: home page and the seven steps
benchmarks/   the benchmark and its raw results
docs/         experiments, development, requirements, architecture, benchmark method, background, LLM plan and images
```

Edge cases such as tied scores and zero vectors are covered in [docs/requirements.md](requirements.md).
