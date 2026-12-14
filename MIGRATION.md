# Migrating to Mynt

## From mynt-stack 0.1.0

The 0.1.0 tag keeps its original commands. To switch from that pinned
marketplace, remove `mynt-stack@mynt` with `codex plugin remove mynt-stack@mynt`.
If no other plugin uses the marketplace, run `codex plugin marketplace remove mynt`.
Follow the [checkout installation](README.md#install) and start a new session.

| Previous command | New shortcut |
| --- | --- |
| `$mynt-stack:poteto-mode` | `$mynt` |
| `$mynt-stack:poteto-help` | `$mynt-help` |
| `$mynt-stack:setup-pstack` | `$mynt-setup` |

## From upstream pstack

1. Preserve existing project and personal skills. Install from the [local marketplace](README.md#install) into the account home used by Codex or Orca.
2. Select `$mynt` in the picker. Use `$mynt-setup` for model selection and `$mynt-help` to browse workflows. Existing Cursor model-rule files belong to Cursor. Use the Codex picker or the launcher's profile and pin flags here.
3. Keep project verification skills in `.agents/skills/`. Review host-specific scripts and paths before copying a personal skill. The plugin supplies role instructions for supported delegation, with local execution when delegation is unavailable.
4. Supply approved transcripts for history-dependent tasks. Cloud worker pools, Grok provisioning, cross-vendor judges and persistent wakeups require separate host support. Report missing checks. Worktree cleanup requires review of the exact paths.
5. Check `node src/cli.ts doctor`, preview a plan, then try a scoped read-only task. To roll back, run `node scripts/shortcuts.ts remove`, remove `mynt-stack@mynt` with `codex plugin remove` and disable the matching project entry if enabled.
