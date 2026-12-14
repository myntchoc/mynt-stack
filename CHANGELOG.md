# Changelog

## 0.2.0 (unreleased)

- Renamed the primary workflow to Mynt and added `$mynt`, `$mynt-help` and
  `$mynt-setup`. See [migration](MIGRATION.md) for the new entry points.
- Updated the launcher, agent brief, playbooks and examples. The repository
  and marketplace identifiers remain stable.

## 0.1.0 — 2026-12-14

The first public release packages 60 explicitly invoked skills and
22 playbooks for Codex and Orca. Start with `$mynt-stack:poteto-help` or follow
the [installation guide](README.md#install).

- Adapted [pstack 0.15.51](UPSTREAM.md) with namespaced workflows, scoped
  delegation and explicit approval for destructive actions and external writes.
- Added an optional launcher with read-only defaults, compatible model selection,
  worktree checks and a manual JSON handoff.
- Added deterministic upstream imports, isolated install and uninstall checks,
  and optional smoke tests through ChatGPT sign-in or the Responses API.
- Fixed repeated model pagination and stale answers in multi-turn checks.

The adapter contract is 1.0.0. Model availability depends on the account.
Some optional playbooks need additional tools. See [compatibility](PROVENANCE.md)
and [migration from pstack](MIGRATION.md).
