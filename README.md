# mynt-stack

[![Verify](https://github.com/myntchoc/mynt-stack/actions/workflows/verify.yml/badge.svg)](https://github.com/myntchoc/mynt-stack/actions/workflows/verify.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

mynt-stack brings 60 engineering skills and 22 playbooks from Lauren Tan’s
[pstack](UPSTREAM.md) to Codex, including Codex sessions in Orca. Choose a
workflow to reproduce a bug, review a change, or plan a larger task. Each skill
runs when you select it and uses your session's model and permissions.

**Public reference, invitation-only development.** You can use and adapt the
code under the MIT license. Only invited collaborators can submit changes.
See [contribution policy](CONTRIBUTING.md) and [private security reporting](SECURITY.md).

## Install

Use a signed-in Codex CLI with plugin support. The commands below install from
the [v0.1.0 release](https://github.com/myntchoc/mynt-stack/releases/tag/v0.1.0)
into your active Codex home.

```sh
codex plugin marketplace add myntchoc/mynt-stack --ref v0.1.0
codex plugin add mynt-stack@mynt
```

Open a **new session** in the repository you want to work on. Select
`mynt-stack:poteto-help` in the skill picker or try one of these prompts.

| Goal | Prompt |
| --- | --- |
| Explore workflows | `$mynt-stack:poteto-help Which workflow fits a slow test suite?` |
| Investigate a bug | `$mynt-stack:poteto-mode Reproduce the failing test, make a minimal fix and rerun it.` |
| Review a design | `$mynt-stack:architect Review the proposed cache boundary before we implement it.` |

In Orca, open the target worktree with Manual permissions and choose Codex with
the same account home. Use the model picker to change the active model.
Review [security boundaries](SECURITY.md) before using workflows with
external tools. The basic plugin needs no separate API key or npm install.

<details>
<summary>Install from a local checkout, troubleshoot or uninstall</summary>

From a clone or an extracted source archive, register the checkout instead of
the Git marketplace. Keep that directory available.

```sh
codex plugin marketplace add "$PWD"
codex plugin add mynt-stack@mynt
```

If the skill is missing, check `codex plugin marketplace list` and
`codex plugin list` in the same environment. Check the `mynt-stack:` prefix
if another pstack version is installed. See [migration](MIGRATION.md).

To uninstall, remove the plugin and, if unused, its marketplace. Restart Codex.
This repository also enables the plugin in its own trusted project settings.

```sh
codex plugin remove mynt-stack@mynt
codex plugin marketplace remove mynt
```
</details>

## Optional launcher

The launcher previews a model choice or starts a new Codex session with
`poteto-mode`. Use Node 24.2+, Git and a source checkout. Run these examples
from the checkout, or use an absolute path to `src/cli.ts` from another Git
repository to work there.

```sh
node src/cli.ts doctor
node src/cli.ts plan --profile complex 'Trace the cross-service failure'
node src/cli.ts run 'Review the latest diff'
node src/cli.ts run --write 'Fix the failing test and verify it'
node src/cli.ts handoff 'Verified parser tests. Next check the import path.'
```

- `doctor` lists available models. `plan` previews the route without a model turn.
- `run` starts at the Git root with on-request approvals and read-only access.
  Use `--write` to select workspace-write.
- Choose `--profile routine` (default) or `--profile complex`. The launcher can
  substitute a compatible model for `--model ID` and reports the change.
  Use `--effort LEVEL` to require a specific reasoning level.
- `handoff` prints JSON containing the repository path and your summary.
  Review it before sharing.

## Development and license

Run `npm ci` and `npm run verify` from a Git checkout. Verification checks
the generated plugin, configuration, regression tests and Codex installation.
Live model checks are optional. See the
[evidence and validation policy](CONTRIBUTING.md#evidence-and-validation-policy),
[architecture](ARCHITECTURE.md),
[model policy and tested versions](PROVENANCE.md) and the [changelog](CHANGELOG.md).

Released under the [MIT license](LICENSE). The bundled pstack adaptation
retains Lauren Tan’s [license](plugins/mynt-stack/LICENSE) and a
[notice of modifications](plugins/mynt-stack/NOTICE). This is an independent
community project.
