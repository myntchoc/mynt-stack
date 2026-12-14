# Contribution policy

Mynt Stack is public for reference and reuse under the [MIT license](LICENSE).
Development is by invitation. Only the owner and invited collaborators may
open pull requests. Issues, discussions and the wiki are disabled. Report
vulnerabilities through [private reporting](SECURITY.md).

The owner reviews and merges changes to `main`. Every merge requires an
up-to-date pull request, a passing `verify` check and resolved review threads.
For owner-authored changes, the owner authorizes the merge directly because
GitHub does not allow self-approval.

## Interaction limit renewal

The current collaborator-only interaction limit expires **2027-06-14 at
08:45:38 UTC**. Before expiry, the owner should renew it for six months in
[Interaction limits](https://github.com/myntchoc/mynt-stack/settings/interaction_limits)
and update the date here. If it lapses, public comments and reactions can
resume. The PR restriction, disabled issue tracker and branch rules persist.

## Invited collaborators

Use a POSIX environment with Git, tar, Node 24.2+ and Codex CLI. The runtime uses Node built-ins. TypeScript and Node types check the adapter contract. Prettier checks formatting outside upstream content. Install the locked development tools with `npm ci`.

## Send a change

1. For a bug, include a minimal reproduction, expected behavior and versions.
   For a vulnerability, follow the [security policy](SECURITY.md).
2. Create a focused branch from `main`. Change the
   launcher in `src/` or the import rules in `scripts/`. Regenerate plugin
   changes from their source. Add a regression test in `tests/`.
3. Run `npm test` for a quick offline check, then `npm run verify`. Verification
   exercises installation and removal in a temporary Codex home. It makes no
   paid model calls. Live evaluations are optional.
4. Open a pull request with the behavior change, verification results and
   any permission or compatibility implications. Remove secrets, personal
   paths and private logs. Submit only work you can contribute under the
   [MIT license](LICENSE) and preserve third-party attribution.

## Evidence and validation policy

Prefer simple, maintainable changes that work with native Codex and Orca
interfaces. Follow documented OpenAI guidance where it applies. Keep prompts
shared across models unless credible evidence or a reproducible need justifies
a specific exception.

- Distinguish documented behavior, official recommendations, local observations
  and untested assumptions. Link the primary source for each external claim.
- Validate core behavior with configuration checks, targeted regression tests
  and lightweight smoke tests. Describe exactly what a local check exercised.
  Informal experiments cannot establish general performance or model rankings.
- When citing an official benchmark, identify its published scope, methodology
  and limitations. Keep conclusions within those bounds.
- Keep evaluations optional and separate from the runtime and release checks.
  Only consider a formal evaluation when a concrete performance question
  justifies the cost. Avoid speculative optimizations, dependencies and tooling
  for hypothetical benchmarks.

## Sync pstack

1. Start with clean generated paths. Compare [UPSTREAM.md](UPSTREAM.md) to the chosen full commit in [cursor/plugins](https://github.com/cursor/plugins). Review the pstack diff, especially licensing, new agents, scripts, tools and external writes.
2. Run `npm run sync -- FULL_COMMIT_SHA`. The importer fetches that commit into a local bare cache, extracts the pstack subtree in scratch space, applies `scripts/adapt.ts` and writes the plugin and revision record. An existing pin can be rebuilt with `npm run sync`. Commit or move modified generated files first.
3. Inspect the upstream comparison printed by sync. Review local policy changes separately with `git diff -- scripts src` and the resulting package with `git diff -- plugins UPSTREAM.md`. Review adaptations when upstream changes the sections they replace. Update the rules at their source.
4. Run `npm run verify`. This rebuilds and compares every file, type-checks, checks formatting, runs offline tests and installs the plugin into a temporary Codex home. The first rebuild requires GitHub access. Review the diff and status before committing.

The plugin version comes from package.json. Update its lockfile and regenerate for releases. Change the adapter contract version for interface changes. Record compatibility only after testing those versions.

## Prepare a release

1. Set the version in `package.json` and `package-lock.json`, run `npm run sync`
   and update the [changelog](CHANGELOG.md). Review the generated notice,
   both licenses and the upstream revision. Check the reporting options in
   [SECURITY.md](SECURITY.md) against the repository settings.
2. In a clean checkout of the release commit, run `npm ci`, `npm audit` and
   `npm run verify`. Review the tracked files and scan the Git history for
   secrets. Confirm the Verify workflow passed on that same commit.
3. After approval, tag the verified commit as `vX.Y.Z`. Test the README
   install with `--ref vX.Y.Z` in an empty Codex home and check removal.
   Publish a GitHub Release with the matching changelog entry and tested
   versions. The marketplace ships from Git. Keep npm publication disabled.

## Model changes and optional smoke tests

Use `src/catalog.json` and add dated primary evidence to [provenance](PROVENANCE.md).
The default tests simulate model responses. The optional `scripts/live.ts`
command sends two fixed questions with the relevant skill text per profile.
It checks authentication, response handling and exact answers. It cannot
establish coding quality or the benefit of a workflow. Append
`-- MODEL_ID EFFORT` to check one model.

- `MYNT_LIVE=codex npm run live` uses your existing ChatGPT sign-in and Codex allowance. Check `codex login status` first. Each run reports CLI token usage, including harness context. The API input count and dollar estimate are null.
- `MYNT_LIVE=1 npm run live` uses `OPENAI_API_KEY` for billed Responses API calls. It counts inputs separately and estimates standard text costs.

Both paths emit JSON lines with elapsed time, exact-answer checks and failure
codes. Neither path runs during installation, normal use or CI.

The bundled statechart and PR-watcher tools retain their upstream tests and
optional toolchains. See their skill instructions before running them.
