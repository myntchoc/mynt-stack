# Contributing

Use a POSIX environment with Git, tar, Node 24.2+ and Codex CLI. The runtime uses Node built-ins. TypeScript and Node types check the adapter contract. Prettier checks formatting outside upstream content. Install the locked development tools with `npm ci`.

## Send a change

1. For a bug, include a minimal reproduction, expected behavior and versions.
   For a vulnerability, follow the [security policy](SECURITY.md).
2. Fork the repository and create a focused branch from `main`. Change the
   launcher in `src/` or the import rules in `scripts/`. Regenerate plugin
   changes from their source. Add a regression test in `tests/`.
3. Run `npm test` for a quick offline check, then `npm run verify`. Verification
   exercises installation and removal in a temporary Codex home. It makes no
   paid model calls. Live evaluations are optional.
4. Open a pull request with the behavior change, verification results and
   any permission or compatibility implications. Remove secrets, personal
   paths and private logs. Submit only work you can contribute under the
   [MIT license](LICENSE) and preserve third-party attribution.

## Sync pstack

1. Start with clean generated paths. Compare [UPSTREAM.md](UPSTREAM.md) to the chosen full commit in [cursor/plugins](https://github.com/cursor/plugins). Review the pstack diff, especially licensing, new agents, scripts, tools and external writes.
2. Run `npm run sync -- FULL_COMMIT_SHA`. The importer fetches that commit into a local bare cache, extracts the pstack subtree in scratch space, applies `scripts/adapt.ts` and writes the plugin and revision record. An existing pin can be rebuilt with `npm run sync`. Commit or move modified generated files first.
3. Inspect the upstream comparison printed by sync. Review local policy changes separately with `git diff -- scripts src` and the resulting package with `git diff -- plugins UPSTREAM.md`. Review adaptations when upstream changes the sections they replace. Update the rules at their source.
4. Run `npm run verify`. This rebuilds and compares every file, type-checks, checks formatting, runs offline tests and installs the plugin into a temporary Codex home. The first rebuild requires GitHub access. Review the diff and status before committing.

The plugin version comes from package.json. Update its lockfile and regenerate for releases. Change the adapter contract version for interface changes. Record compatibility only after testing those versions.

## Prepare a release

1. Set the version in `package.json` and `package-lock.json`, run `npm run sync`
   and update the [changelog](CHANGELOG.md). Review the generated notice,
   both licenses and the upstream revision. Confirm that private vulnerability
   reporting is available on GitHub.
2. In a clean checkout of the release commit, run `npm ci`, `npm audit` and
   `npm run verify`. Review the tracked files and scan the Git history for
   secrets. Confirm the Verify workflow passed on that same commit.
3. After approval, tag the verified commit as `vX.Y.Z`. Test the README
   install with `--ref vX.Y.Z` in an empty Codex home and check removal.
   Publish a GitHub Release with the matching changelog entry and tested
   versions. The marketplace ships from Git. Keep npm publication disabled.

## Model changes

Use `src/catalog.json` and add dated primary evidence to [provenance](PROVENANCE.md).
The default tests simulate model responses. Each live command runs the same two
workflow comprehension checks per profile. Append `-- MODEL_ID EFFORT` to test
one model.

- `MYNT_LIVE=codex npm run live` uses your existing ChatGPT sign-in and Codex allowance. Check `codex login status` first. Each run reports CLI token usage, including harness context. The API input count and dollar estimate are null.
- `MYNT_LIVE=1 npm run live` uses `OPENAI_API_KEY` for billed Responses API calls. It counts inputs separately and estimates standard text costs.

Both paths emit JSON lines with elapsed time, exact-answer checks and failure
codes. Evaluate repository-level quality separately.

The bundled statechart and PR-watcher tools retain their upstream tests and
optional toolchains. See their skill instructions before running them.
