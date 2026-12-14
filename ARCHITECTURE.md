# Architecture review and implementation plan

On 2026-12-14 the local main branch and GitHub origin had no commits, source,
lineage, licensing, automation or installation policy. This is a new adaptation.
The reviewed [Cursor source](https://github.com/cursor/plugins/tree/0a7e681e52d45436846fd182ca728e7d5b5f7435/pstack)
is pstack 0.15.51. Its portable manifest is usable, but the workflows assume
Cursor model rules, agent tools, transcript storage and external-write permissions.

## Decisions

1. Keep a single distributable workflow tree. Pin the upstream commit, import
   its skills and supporting files, and apply reviewed transformations. Regenerate
   into a scratch directory and compare the whole plugin in CI. This avoids a
   second checked-in copy and exposes sync conflicts at the adaptation boundary.
2. Let Codex load the plugin for interactive use. A skill cannot change the
   running model. For routed runs, ask the active Codex provider for its catalog
   before starting a session. Filter on actual requirements, then rank by policy.
   API specifications describe a different surface from the CLI tool inventory.
3. Orca supplies the worktree and account context. Check its public CLI against
   Git and reuse Codex's session configuration. A worktree separates changes
   but offers no process isolation. Keep handoffs bounded and caller-controlled.
4. Preserve review and verification workflows while limiting delegation, external
   writes and cleanup to the operator's authority. Use explicit skill invocation.
   Unsupported host features get a visible gap or a local equivalent.

## Implementation order

1. Import with `scripts/sync.ts` and `scripts/adapt.ts`. Check the marketplace,
   plugin, license and skill discovery in isolation.
2. Add `src/` for routing, Codex invocation, Orca detection and handoff.
   Exercise the adapter with fixtures and the installed CLIs.
3. Verify the generated plugin, installation and targeted regressions in CI.
   Keep optional live smoke tests in `scripts/live.ts` outside the launcher
   and plugin. See the [validation policy](CONTRIBUTING.md#evidence-and-validation-policy).
