# Changelog

## 0.1.0 (unreleased)

The first public release candidate packages 60 explicitly invoked skills and
22 playbooks for Codex and Orca. Start with `$mynt-stack:poteto-help` or follow
the [installation guide](README.md#install).

- Adapted [pstack 0.15.51](UPSTREAM.md) with namespaced workflows, scoped
  delegation and explicit approval for destructive actions and external writes.
- Added an optional read-only launcher with compatible model selection,
  worktree checks and a manual JSON handoff.
- Added deterministic upstream imports, isolated install and uninstall checks,
  and opt-in evaluation through ChatGPT sign-in or the Responses API.
- Fixed repeated model pagination and stale answers in multi-turn evaluations.

The adapter contract is 1.0.0. Model availability depends on the account.
Some optional playbooks need additional tools. See [compatibility](PROVENANCE.md)
and [migration from pstack](MIGRATION.md).
