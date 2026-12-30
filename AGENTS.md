# Agent rules

Burrow is an interactive laboratory for AI retrieval engineering. It exists for transparency, education and experimentation, not to compete with vector databases. Understanding the code is part of done.

- A human writes the first version of core algorithms in `src/core`. Explain, review and test them, but do not fill in a stub unless asked.
- `src/core` stays pure: no I/O, no network, no imports from the playground, CLI or MCP server (the last two are planned).
- The playground calls the core and never repeats its math.
- Put correctness before speed, and simple code before abstractions.
- Give a reason for every new dependency.
- Write tests first, from `docs/requirements.md`. Never weaken, skip or delete a test to make it pass.
- Make every experiment reproducible. Never invent or estimate a benchmark number, and label synthetic vectors as synthetic.
- Before proposing a commit, run `npm run typecheck`, `npm run build`, `npm run playground:build` and `npm test`, and report any failure.
- Make small commits with Conventional Commit messages and no AI co-author lines. The README says how AI was used.
- Ask before pushing.
- Never commit secrets or employer data.
