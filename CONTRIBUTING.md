# Contributing

Use a POSIX environment with Git, tar, Node 24.2+ and Codex CLI. The runtime uses Node built-ins. TypeScript and Node types check the adapter contract. Prettier checks formatting outside upstream content. Install the locked development tools with `npm ci`.

## Sync pstack

1. Start with clean generated paths. Compare [UPSTREAM.md](UPSTREAM.md) to the chosen full commit in [cursor/plugins](https://github.com/cursor/plugins). Review the pstack diff, especially licensing, new agents, scripts, tools and external writes.
2. Run `npm run sync -- FULL_COMMIT_SHA`. The importer fetches that commit into a local bare cache, extracts the pstack subtree in scratch space, applies `scripts/adapt.ts` and writes the plugin and revision record. An existing pin can be rebuilt with `npm run sync`. Commit or move modified generated files first.
3. Inspect the upstream comparison printed by sync. Review local policy changes separately with `git diff -- scripts src` and the resulting package with `git diff -- plugins UPSTREAM.md`. Review adaptations when upstream changes the sections they replace. Update the rules at their source.
4. Run `npm run verify`. This rebuilds and compares every file, type-checks, checks formatting, runs offline tests and installs the plugin into a temporary Codex home. The first rebuild requires GitHub access. Review the diff and status before committing.

The plugin version comes from package.json. Update its lockfile and regenerate for releases. Change the adapter contract version for interface changes. Record compatibility only after testing those versions.

## Model changes

Use `src/catalog.json` and add dated primary evidence to [provenance](PROVENANCE.md).
Compare each profile with the same fixtures. The default test suite uses
simulated responses. With an authorized `OPENAI_API_KEY` in the environment,
`MYNT_LIVE=1 npm run live` runs two billed tasks per profile. Use
`MYNT_LIVE=1 npm run live -- MODEL_ID EFFORT` for a new model.
The JSON lines include token counts, API latency including counting, standard
text cost estimate, exact-answer checks and failure codes. These are small
workflow comprehension checks. Evaluate repository-level quality separately.

The bundled statechart and PR-watcher tools retain their upstream tests and
optional toolchains. See their skill instructions before running them.
