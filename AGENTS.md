# Agent rules

Burrow is an interactive laboratory for AI retrieval engineering. It exists for transparency, education and experimentation, not to compete with vector databases. Understanding the code is part of done.

- Agents may write core code in `src/core` when asked. A human must be able to explain it before it is released, so keep it readable and say why, not what, in comments.
- `src/core` stays pure: no I/O, no network, no imports from the playground, CLI or MCP server (the last two are planned).
- The playground calls the core and never repeats its math.
- Put correctness before speed, and simple code before abstractions.
- Give a reason for every new dependency.
- Write tests first, from `docs/requirements.md`. Never weaken, skip or delete a test to make it pass.
- Make every experiment reproducible. Never invent or estimate a benchmark number, and label synthetic vectors as synthetic.
- Before proposing a commit, run `npm run typecheck`, `npm run build`, `npm run playground:build` and `npm test`, and report any failure.
- Make small commits with Conventional Commit messages and no AI co-author lines. The README says that AI coding agents are used.
- Ask before pushing.
- Never commit secrets or employer data.
