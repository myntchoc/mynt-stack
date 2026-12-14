# Mynt

[![Verify](https://github.com/myntchoc/mynt-stack/actions/workflows/verify.yml/badge.svg)](https://github.com/myntchoc/mynt-stack/actions/workflows/verify.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Mynt brings 60 engineering skills and 22 playbooks from Lauren Tan’s
[pstack](UPSTREAM.md) to Codex, including Codex sessions in Orca. Choose a
workflow to reproduce a bug, review a change, or plan a larger task. Each skill
runs when you select it and uses your session's model and permissions.

**Public reference, invitation-only development.** You can use and adapt the
code under the MIT license. Only invited collaborators can submit changes.
See [contribution policy](CONTRIBUTING.md) and [private security reporting](SECURITY.md).

## Install

Use a signed-in Codex CLI with plugin support and Node 24.2+ on macOS or
Linux. If upgrading, follow [migration](MIGRATION.md) first. For a fresh
install, clone the release or use the extracted archive and skip the first
two commands.

```sh
git clone --branch v0.2.0 --depth 1 https://github.com/myntchoc/mynt-stack.git mynt-stack-0.2.0
cd mynt-stack-0.2.0
codex plugin marketplace add "$PWD"
codex plugin add mynt-stack@mynt
node scripts/shortcuts.ts install
```

Open a **new session** and try

```text
$mynt Reproduce the failing test, fix the cause and rerun it.
```

Use `$mynt-help` to browse workflows and `$mynt-setup` to check the installation
and choose a model. The three shortcuts link directly to this checkout in
`$CODEX_HOME/skills` (default `~/.codex/skills`). Keep the checkout available.
Changes to its workflows take effect through those links. The installer
refuses to overwrite existing skills.

The marketplace identifier stays `mynt-stack@mynt`. If you skip the shortcut
step, use `$mynt-stack:mynt`, `$mynt-stack:mynt-help` and
`$mynt-stack:mynt-setup` in the plugin. Other skills keep their namespace,
for example `$mynt-stack:architect`. See [migration](MIGRATION.md) if you have
the older marketplace installed.

In Orca, open the target worktree with Manual permissions and choose Codex with
the same account home. Use the model picker to change the active model.
Review [security boundaries](SECURITY.md) before using workflows with
external tools. The basic plugin needs no separate API key or npm install.

<details>
<summary>Troubleshoot or uninstall</summary>

If a shortcut is missing, check `codex plugin marketplace list` and
`codex plugin list` in the same environment. Run the shortcut installer
from this checkout again and start a fresh session.

To uninstall, run the following from the original checkout. Remove the
marketplace only if no other plugins use it.

```sh
node scripts/shortcuts.ts remove
codex plugin remove mynt-stack@mynt
codex plugin marketplace remove mynt
```
</details>

## Optional launcher

The launcher previews a model choice or starts a new Codex session with
`$mynt`. Use Node 24.2+, Git and a source checkout. Run these examples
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
