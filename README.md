# mynt-stack

60 engineering skills and 22 playbooks adapted from Lauren Tan’s [pstack](UPSTREAM.md)
for Codex, including Codex sessions in Orca.

## Install

Use Codex CLI from this checkout. These commands register the local marketplace
and install the plugin in your active Codex home.

```sh
codex plugin marketplace add "$PWD"
codex plugin add mynt-stack@mynt
```

Open a new Codex session, select `mynt-stack:poteto-help` in the skill picker,
or try `$mynt-stack:poteto-mode Reproduce the failing test and verify a minimal fix.`
This checkout also enables the local plugin in trusted projects. Check for the
namespaced skill when other pstack versions are installed.

In Orca choose Manual permissions, open the target worktree and use Codex with
the same account home. Use the model picker to change the current session.

## Optional launcher

Use Node 24.2+ and Git. From the target repository, run these commands with
the path to this checkout's `src/cli.ts`. These examples assume this repository
is the target.

```sh
node src/cli.ts doctor
node src/cli.ts plan --profile complex 'Trace the cross-service failure'
node src/cli.ts run 'Review the latest diff'
node src/cli.ts run --write 'Fix the failing test and verify it'
node src/cli.ts handoff 'Verified parser tests. Next check the import path.'
```

`doctor` queries the active Codex picker. `plan` previews routing without starting
a turn. `run` opens interactive Codex at the Git root with on-request approvals,
read-only by default. `--write` selects workspace-write. Use `--profile routine`
(default) or `--profile complex`, or supply `--model ID` and `--effort LEVEL`.
The launcher reports substitutions. `handoff` prints a summary for manual transfer.

For development run `npm ci` then `npm run verify`. See [contributing](CONTRIBUTING.md),
[architecture](ARCHITECTURE.md), [model policy and compatibility](PROVENANCE.md),
[migration](MIGRATION.md) and [security](SECURITY.md).
