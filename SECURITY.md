# Security boundaries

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
Live tests send bundled skill text and fixed fixtures to the OpenAI API and
can incur charges. Keep credentials out of Git, test output and handoffs.
