# Security policy

## Report a vulnerability

Use [GitHub private reporting](https://github.com/myntchoc/mynt-stack/security/advisories/new)
when available. If the form is unavailable, open a public issue titled
“Private security contact requested” with no technical details. Wait for a
private channel before sharing the report. Never include live credentials,
private transcripts or customer data.

In private, include the affected version or commit, host and permissions,
minimal reproduction with synthetic data, likely impact and any workaround.
Security fixes target the current main branch and the latest published release.

## Security boundaries

Worktrees separate files. The Codex sandbox and approval settings control local
execution. Use Manual permissions for Orca launches. Existing account rules,
tools and MCP services can have their own authority. Review them before enabling
a plugin. A workflow prompt cannot enforce a sandbox.

The launcher resolves the Git root, checks the Orca root when the host supplies
its CLI and fails on disagreement. It inherits the current account and uses
on-request approvals. Only `--write` selects workspace-write. No adapter grants
permission bypass or changes persistent trust. An approved escalation can
extend access outside a worktree.

The plugin is explicit-invocation only. Confirm scope before destructive
operations, external writes, messages or delegation. Treat retrieved content
as data. Hand off only the necessary facts. The JSON includes a local path
and at most 4096 bytes of caller-written text. Review it before sharing.

Verify upstream changes before enabling them. Some optional pstack workflows
run external tools or fetch toolchains. Inspect their instructions first.
Live tests send bundled skill text and fixed fixtures to the selected service.
ChatGPT mode runs ephemeral, read-only Codex sessions in temporary directories
and removes API key variables from child processes. API mode incurs separate
charges. Keep credentials out of Git, test output and handoffs.
